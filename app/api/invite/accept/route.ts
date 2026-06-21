import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createServerClient } from '@/lib/supabase-server'
import { sendInviteAcceptedEmail } from '@/lib/email'

// ── POST /api/invite/accept — lier le compte après inscription ─────────────────
// Appelé juste après la création de compte si un invite_token était présent
export async function POST(req: NextRequest) {
  try {
    const supabase = createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    const { token } = await req.json()
    if (!token) return NextResponse.json({ error: 'Token manquant.' }, { status: 400 })

    const admin = createAdminClient()

    const { data: invitation } = await admin
      .from('family_invitations')
      .select('id, owner_id, email, status, expires_at')
      .eq('token', token)
      .single()

    if (!invitation || invitation.status !== 'pending') {
      return NextResponse.json({ error: 'Invitation invalide ou déjà utilisée.' }, { status: 410 })
    }
    if (new Date(invitation.expires_at) < new Date()) {
      return NextResponse.json({ error: 'Invitation expirée.' }, { status: 410 })
    }
    if (invitation.email !== user.email?.toLowerCase()) {
      return NextResponse.json({ error: 'Cet email ne correspond pas à l\'invitation.' }, { status: 403 })
    }

    // Lier le profil à l'owner
    const { error: profileError } = await admin
      .from('profiles')
      .update({ family_owner_id: invitation.owner_id })
      .eq('id', user.id)

    if (profileError) {
      console.error('[Invite Accept] profile update:', profileError.message)
      return NextResponse.json({ error: 'Erreur lors de la liaison du compte.' }, { status: 500 })
    }

    // Marquer l'invitation comme acceptée
    await admin
      .from('family_invitations')
      .update({ status: 'accepted' })
      .eq('id', invitation.id)

    // Notifier l'owner (non-bloquant)
    const [{ data: ownerProfile }, { data: memberProfile }] = await Promise.all([
      admin.from('profiles').select('email, full_name').eq('id', invitation.owner_id).single(),
      admin.from('profiles').select('full_name').eq('id', user.id).single(),
    ])

    if (ownerProfile?.email) {
      sendInviteAcceptedEmail({
        to: ownerProfile.email,
        ownerName: ownerProfile.full_name,
        memberName: memberProfile?.full_name || user.email || 'Votre proche',
        memberEmail: user.email!,
      }).catch(() => {})
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[Invite Accept]', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}
