import { NextRequest, NextResponse } from 'next/server'
import { randomBytes } from 'crypto'
import { createAdminClient, createServerClient } from '@/lib/supabase-server'
import { sendInviteEmail } from '@/lib/email'
import { rateLimit } from '@/lib/rate-limit'

const INVITE_LIMITS: Record<string, number> = { famille: 5, famille_plus: 10 }

// ── POST /api/invite — créer une invitation ───────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const supabase = createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    if (!await rateLimit('invite', user.id, { limit: 10, windowMs: 60 * 60 * 1000 })) {
      return NextResponse.json({ error: 'Trop d\'invitations envoyées. Réessayez plus tard.' }, { status: 429 })
    }

    const admin = createAdminClient()

    // Vérifier le plan
    const { data: profile } = await admin
      .from('profiles')
      .select('plan, full_name, email')
      .eq('id', user.id)
      .single()

    const maxInvites = INVITE_LIMITS[profile?.plan ?? '']
    if (!maxInvites) {
      return NextResponse.json(
        { error: 'Le plan Famille ou Famille+ est requis pour inviter des proches.' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const inviteeEmail = (body.email as string)?.trim().toLowerCase()
    if (!inviteeEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteeEmail)) {
      return NextResponse.json({ error: 'Email invalide.' }, { status: 400 })
    }

    // Un owner ne peut pas s'inviter lui-même
    if (inviteeEmail === user.email) {
      return NextResponse.json({ error: 'Vous ne pouvez pas vous inviter vous-même.' }, { status: 400 })
    }

    // Vérifier la limite : compter les membres liés + invitations en attente
    const [{ count: linkedCount }, { count: pendingCount }] = await Promise.all([
      admin.from('profiles').select('*', { count: 'exact', head: true }).eq('family_owner_id', user.id),
      admin.from('family_invitations').select('*', { count: 'exact', head: true })
        .eq('owner_id', user.id).eq('status', 'pending').gt('expires_at', new Date().toISOString()),
    ])

    if ((linkedCount ?? 0) + (pendingCount ?? 0) >= maxInvites) {
      return NextResponse.json(
        { error: `Limite atteinte : votre plan permet ${maxInvites} membres liés maximum.` },
        { status: 400 }
      )
    }

    // Vérifier si une invitation en attente existe déjà pour cet email
    const { data: existing } = await admin
      .from('family_invitations')
      .select('id')
      .eq('owner_id', user.id)
      .eq('email', inviteeEmail)
      .eq('status', 'pending')
      .gt('expires_at', new Date().toISOString())
      .single()

    if (existing) {
      return NextResponse.json({ error: 'Une invitation est déjà en attente pour cet email.' }, { status: 409 })
    }

    // Vérifier si l'email est déjà lié à ce compte
    const { data: alreadyLinked } = await admin
      .from('profiles')
      .select('id')
      .eq('email', inviteeEmail)
      .eq('family_owner_id', user.id)
      .single()

    if (alreadyLinked) {
      return NextResponse.json({ error: 'Ce proche a déjà rejoint votre famille Surevia.' }, { status: 409 })
    }

    // Générer le token et créer l'invitation
    const token = randomBytes(32).toString('hex')
    const { error: insertError } = await admin.from('family_invitations').insert({
      owner_id: user.id,
      email: inviteeEmail,
      token,
      status: 'pending',
    })

    if (insertError) {
      console.error('[Invite POST]', insertError.message)
      return NextResponse.json({ error: 'Erreur lors de la création de l\'invitation.' }, { status: 500 })
    }

    // Envoyer l'email d'invitation
    await sendInviteEmail({
      to: inviteeEmail,
      ownerName: profile?.full_name ?? profile?.email ?? 'Un proche',
      token,
    })

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[Invite POST]', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}

// ── GET /api/invite — liste des membres liés + invitations (owner) ────────────
// ── GET /api/invite?token=XXX — valider un token ─────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const token = new URL(req.url).searchParams.get('token')

    // Sans token → liste pour l'owner connecté
    if (!token) {
      const supabase = createServerClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

      const admin = createAdminClient()
      const [{ data: linked }, { data: pending }] = await Promise.all([
        admin.from('profiles').select('id, email, full_name, created_at').eq('family_owner_id', user.id),
        admin.from('family_invitations').select('id, email, created_at, expires_at, status')
          .eq('owner_id', user.id).eq('status', 'pending').gt('expires_at', new Date().toISOString()),
      ])

      return NextResponse.json({ linked: linked ?? [], pending: pending ?? [] })
    }

    const admin = createAdminClient()
    const { data: invitation } = await admin
      .from('family_invitations')
      .select('email, status, expires_at, owner_id')
      .eq('token', token)
      .single()

    if (!invitation) return NextResponse.json({ valid: false, error: 'Invitation introuvable.' }, { status: 404 })
    if (invitation.status !== 'pending') return NextResponse.json({ valid: false, error: 'Invitation déjà utilisée.' }, { status: 410 })
    if (new Date(invitation.expires_at) < new Date()) return NextResponse.json({ valid: false, error: 'Invitation expirée.' }, { status: 410 })

    const { data: owner } = await admin
      .from('profiles')
      .select('full_name, email')
      .eq('id', invitation.owner_id)
      .single()

    return NextResponse.json({
      valid: true,
      email: invitation.email,
      ownerName: owner?.full_name || owner?.email || 'Un proche',
    })
  } catch (err) {
    console.error('[Invite GET]', err instanceof Error ? err.message : err)
    return NextResponse.json({ valid: false, error: 'Erreur serveur.' }, { status: 500 })
  }
}
