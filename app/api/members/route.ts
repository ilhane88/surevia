import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createServerClient, createAdminClient } from '@/lib/supabase-server'
import { sendInviteEmail } from '@/lib/email'
import { rateLimit } from '@/lib/rate-limit'
import type { User } from '@supabase/supabase-js'

const FAMILLE_MAX_MEMBERS      = 5
const FAMILLE_PLUS_MAX_MEMBERS = 10
const GET_DEFAULT_LIMIT = 50          // R2 : pagination par défaut

const MemberSchema = z.object({
  name: z.string().min(1, 'Nom requis').max(100).trim(),
  relation: z.string().max(50).trim().optional().or(z.literal('')),
  phone: z.string().min(1, 'Téléphone requis').max(20).trim(),
  email: z.string().email('Email invalide'),
})

async function resolveUser(req: NextRequest): Promise<User | null> {
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7)
    const admin = createAdminClient()
    const { data } = await admin.auth.getUser(token)
    return data.user ?? null
  }
  const supabase = createServerClient()
  const { data } = await supabase.auth.getUser()
  return data.user ?? null
}

// ── GET /api/members?limit=50&offset=0 ────────────────────────────────────────
export async function GET(req: NextRequest) {
  const user = await resolveUser(req)
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const limit  = Math.min(parseInt(searchParams.get('limit')  || String(GET_DEFAULT_LIMIT), 10), 100)
  const offset = Math.max(parseInt(searchParams.get('offset') || '0', 10), 0)

  const admin = createAdminClient()

  const { data, error, count } = await admin
    .from('protected_members')
    .select('*', { count: 'exact' })
    .eq('owner_id', user.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('[Members GET]', error.message)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }

  return NextResponse.json(data, {
    headers: { 'X-Total-Count': String(count ?? 0) },
  })
}

// ── POST /api/members ─────────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const user = await resolveUser(req)
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  if (!await rateLimit('members-post', user.id, { limit: 20, windowMs: 60 * 60 * 1000 })) {
    return NextResponse.json({ error: 'Trop de tentatives. Réessayez plus tard.' }, { status: 429 })
  }

  const admin = createAdminClient()

  const { data: profile } = await admin
    .from('profiles')
    .select('plan')
    .eq('id', user.id)
    .single()

  if (!profile || (profile.plan !== 'famille' && profile.plan !== 'famille_plus')) {
    return NextResponse.json(
      { error: 'Plan insuffisant. Passez au plan Famille pour protéger vos proches.' },
      { status: 403 }
    )
  }

  // Limite max membres (plan famille)
  if (profile.plan === 'famille') {
    const { count } = await admin
      .from('protected_members')
      .select('*', { count: 'exact', head: true })
      .eq('owner_id', user.id)
      .eq('is_active', true)
    if ((count ?? 0) >= FAMILLE_MAX_MEMBERS) {
      return NextResponse.json(
        { error: `Limite atteinte : le plan Famille permet ${FAMILLE_MAX_MEMBERS} proches maximum.` },
        { status: 400 }
      )
    }
  }

  // Limite max membres (plan famille_plus)
  if (profile.plan === 'famille_plus') {
    const { count } = await admin
      .from('protected_members')
      .select('*', { count: 'exact', head: true })
      .eq('owner_id', user.id)
      .eq('is_active', true)
    if ((count ?? 0) >= FAMILLE_PLUS_MAX_MEMBERS) {
      return NextResponse.json(
        { error: `Limite atteinte : le plan Famille+ permet ${FAMILLE_PLUS_MAX_MEMBERS} proches maximum.` },
        { status: 400 }
      )
    }
  }

  const body = await req.json()
  const parsed = MemberSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Données invalides', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { name, relation, phone, email } = parsed.data
  const { data, error } = await admin
    .from('protected_members')
    .insert({
      owner_id: user.id,
      name,
      relation: relation || null,
      phone: phone || null,
      email: email || null,
    })
    .select()
    .single()

  if (error) {
    console.error('[Members POST]', error.message)
    return NextResponse.json({ error: 'Erreur lors de la création du proche.' }, { status: 500 })
  }

  // Send invite email (non-blocking — member is already created)
  try {
    const { data: ownerProfile } = await admin
      .from('profiles')
      .select('full_name, email')
      .eq('id', user.id)
      .single()

    const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://surevia.fr'
    const redirectTo = `${APP_URL}/auth/callback?next=${encodeURIComponent('/update-password?from=invite')}`
    const { data: linkData } = await admin.auth.admin.generateLink({
      type: 'magiclink',
      email,
      options: { redirectTo },
    })

    if (linkData?.properties?.action_link) {
      try {
        await sendInviteEmail({
          to: email,
          ownerName: ownerProfile?.full_name ?? ownerProfile?.email ?? 'Votre proche',
          memberName: name,
          setPasswordUrl: linkData.properties.action_link,
        })
      } catch (emailErr) {
        console.error('[Members sendEmail]', emailErr instanceof Error ? emailErr.message : emailErr)
      }
    }
  } catch (e) {
    console.error('[Members POST] invite error:', e instanceof Error ? e.message : e)
  }

  return NextResponse.json(data, { status: 201 })
}

// ── DELETE /api/members?id=<uuid> ─────────────────────────────────────────────
export async function DELETE(req: NextRequest) {
  const user = await resolveUser(req)
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  if (!await rateLimit('members-delete', user.id, { limit: 20, windowMs: 60 * 60 * 1000 })) {
    return NextResponse.json({ error: 'Trop de tentatives. Réessayez plus tard.' }, { status: 429 })
  }

  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')

  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!id || !UUID_RE.test(id)) {
    return NextResponse.json({ error: 'ID du proche invalide.' }, { status: 400 })
  }

  const admin = createAdminClient()
  const { error } = await admin
    .from('protected_members')
    .delete()
    .eq('id', id)
    .eq('owner_id', user.id)

  if (error) {
    console.error('[Members DELETE]', error.message)
    return NextResponse.json({ error: 'Erreur lors de la suppression.' }, { status: 500 })
  }
  return NextResponse.json({ success: true })
}
