import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createAdminClient } from '@/lib/supabase-server'
import { createHmac } from 'crypto'
import { sendWelcomeEmail, sendInviteAcceptedEmail } from '@/lib/email'

// ── In-memory rate limiter (resets on cold start, suffisant pour MVP) ─────────
const signupAttempts = new Map<string, { count: number; resetAt: number }>()
const RATE_LIMIT  = 5
const RATE_WINDOW = 10 * 60 * 1000  // 10 minutes
const MIN_ELAPSED = 2500             // ms minimum pour remplir un formulaire humainement

function ipHash(req: NextRequest): string {
  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    req.headers.get('x-real-ip') ??
    'unknown'
  return createHmac('sha256', process.env.HASH_SECRET ?? 'fallback')
    .update(ip)
    .digest('hex')
    .slice(0, 16)
}

function allowedByRateLimit(hash: string): boolean {
  const now  = Date.now()
  const entry = signupAttempts.get(hash)
  if (!entry || now > entry.resetAt) {
    signupAttempts.set(hash, { count: 1, resetAt: now + RATE_WINDOW })
    return true
  }
  if (entry.count >= RATE_LIMIT) return false
  entry.count++
  return true
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { email, password, fullName, invite_token, _hp, _t } = body as Record<string, unknown>

    // ── 1. Honeypot ───────────────────────────────────────────────────────────
    // Si le champ piège est rempli, on fait semblant de réussir (ne pas alerter le bot)
    if (typeof _hp === 'string' && _hp.length > 0) {
      return NextResponse.json({ ok: true })
    }

    // ── 2. Timing check (désactivé si flow invitation — le proche arrive via lien) ─
    const elapsed = typeof _t === 'number' ? Date.now() - _t : 0
    if (!invite_token && elapsed < MIN_ELAPSED) {
      return NextResponse.json(
        { error: 'Formulaire soumis trop rapidement. Veuillez réessayer.' },
        { status: 400 }
      )
    }

    // ── 3. Rate limiting IP ───────────────────────────────────────────────────
    if (!allowedByRateLimit(ipHash(req))) {
      return NextResponse.json(
        { error: 'Trop de tentatives. Réessayez dans quelques minutes.' },
        { status: 429 }
      )
    }

    // ── 4. Validation basique ─────────────────────────────────────────────────
    if (
      typeof email    !== 'string' || !email.trim() ||
      typeof password !== 'string' || !password ||
      typeof fullName !== 'string' || !fullName.trim()
    ) {
      return NextResponse.json({ error: 'Champs manquants.' }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Le mot de passe doit contenir au moins 8 caractères.' },
        { status: 400 }
      )
    }

    // Validation email minimale côté serveur
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ error: 'Adresse email invalide.' }, { status: 400 })
    }

    // ── 5. Création du compte Supabase ────────────────────────────────────────
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    )

    const { error: authError } = await supabase.auth.signUp({
      email: email.trim().toLowerCase(),
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/dashboard`,
      },
    })

    if (authError) {
      const msg = authError.message.toLowerCase()
      if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
        return NextResponse.json(
          { error: 'Un compte existe déjà avec cet email. Connectez-vous.' },
          { status: 409 }
        )
      }
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    const normalizedEmail = (email as string).trim().toLowerCase()
    const safeName = (fullName as string).trim()

    // ── 6. Email de bienvenue (non-bloquant) ─────────────────────────────────
    sendWelcomeEmail({ to: normalizedEmail, name: safeName }).catch(() => {})

    // ── 7. Lier le compte à l'invitation famille (si présent) ────────────────
    if (typeof invite_token === 'string' && invite_token) {
      try {
        const admin = createAdminClient()
        const { data: invitation } = await admin
          .from('family_invitations')
          .select('id, owner_id, email, status, expires_at')
          .eq('token', invite_token)
          .single()

        if (
          invitation &&
          invitation.status === 'pending' &&
          new Date(invitation.expires_at) > new Date() &&
          invitation.email === normalizedEmail
        ) {
          // Récupérer le nouveau profil (créé par le trigger Supabase au signup)
          const { data: newProfile } = await admin
            .from('profiles')
            .select('id')
            .eq('email', normalizedEmail)
            .single()

          if (newProfile) {
            await admin.from('profiles').update({ family_owner_id: invitation.owner_id }).eq('id', newProfile.id)
            await admin.from('family_invitations').update({ status: 'accepted' }).eq('id', invitation.id)

            // Notifier l'owner
            const { data: ownerProfile } = await admin
              .from('profiles')
              .select('email, full_name')
              .eq('id', invitation.owner_id)
              .single()

            if (ownerProfile?.email) {
              sendInviteAcceptedEmail({
                to: ownerProfile.email,
                ownerName: ownerProfile.full_name,
                memberName: safeName,
                memberEmail: normalizedEmail,
              }).catch(() => {})
            }
          }
        }
      } catch (linkErr) {
        // Non bloquant : le compte est créé, la liaison se fera via /api/invite/accept
        console.error('[Signup invite link]', linkErr instanceof Error ? linkErr.message : linkErr)
      }
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Erreur serveur inattendue.' }, { status: 500 })
  }
}
