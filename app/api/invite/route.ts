import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient, createServerClient } from '@/lib/supabase-server'
import { sendInviteEmail } from '@/lib/email'
import { rateLimit } from '@/lib/rate-limit'

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://surevia.fr'

const PLAN_LIMITS: Record<string, number> = { famille: 5, famille_plus: 10 }

const InviteSchema = z.object({
  name:  z.string().min(2, 'Nom trop court').max(100).trim(),
  email: z.string().email('Email invalide').toLowerCase().trim(),
  phone: z.string().min(6, 'Téléphone invalide').max(30).trim(),
})

// ── POST /api/invite — créer un compte pour le proche ────────────────────────
export async function POST(req: NextRequest) {
  try {
    const supabase = createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    if (!await rateLimit('invite', user.id, { limit: 10, windowMs: 60 * 60 * 1000 })) {
      return NextResponse.json({ error: 'Trop d\'invitations envoyées. Réessayez dans une heure.' }, { status: 429 })
    }

    const body = await req.json().catch(() => null)
    const parsed = InviteSchema.safeParse(body)
    if (!parsed.success) {
      const msg = parsed.error.errors[0]?.message || 'Données invalides.'
      return NextResponse.json({ error: msg }, { status: 400 })
    }
    const { name, email, phone } = parsed.data

    // Le parrain ne peut pas s'inviter lui-même
    if (email === user.email) {
      return NextResponse.json({ error: 'Vous ne pouvez pas vous inviter vous-même.' }, { status: 400 })
    }

    const admin = createAdminClient()

    // Vérifier le plan de l'owner
    const { data: profile } = await admin
      .from('profiles')
      .select('plan, full_name, email')
      .eq('id', user.id)
      .single()

    const maxMembers = PLAN_LIMITS[profile?.plan ?? '']
    if (!maxMembers) {
      return NextResponse.json(
        { error: 'Le plan Famille ou Famille+ est requis pour inviter des proches.' },
        { status: 403 }
      )
    }

    // Compter les membres déjà liés
    const { count: memberCount } = await admin
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('family_owner_id', user.id)

    if ((memberCount ?? 0) >= maxMembers) {
      return NextResponse.json(
        { error: `Limite atteinte : votre plan permet ${maxMembers} proche${maxMembers > 1 ? 's' : ''} maximum.` },
        { status: 400 }
      )
    }

    // Vérifier si un profil existe déjà avec cet email
    const { data: existingProfile } = await admin
      .from('profiles')
      .select('id, family_owner_id')
      .eq('email', email)
      .single()

    if (existingProfile) {
      if (existingProfile.family_owner_id === user.id) {
        return NextResponse.json({ error: 'Cette personne est déjà dans votre famille Surevia.' }, { status: 409 })
      }
      return NextResponse.json(
        { error: 'Un compte Surevia existe déjà avec cet email. Cette personne ne peut pas être invitée via ce système.' },
        { status: 409 }
      )
    }

    // Créer le compte Supabase avec email confirmé
    const { data: newUserData, error: createError } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: { full_name: name, phone },
    })

    if (createError || !newUserData.user) {
      const msg = createError?.message?.toLowerCase() ?? ''
      if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
        return NextResponse.json(
          { error: 'Un compte Surevia existe déjà avec cet email.' },
          { status: 409 }
        )
      }
      console.error('[Invite createUser]', createError?.message)
      return NextResponse.json({ error: 'Impossible de créer le compte.' }, { status: 500 })
    }

    const newUserId = newUserData.user.id

    // Générer le lien de définition du mot de passe
    const redirectTo = `${APP_URL}/auth/callback?next=${encodeURIComponent('/update-password?from=invite')}`
    const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
      type: 'recovery',
      email,
      options: { redirectTo },
    })

    if (linkError || !linkData.properties?.action_link) {
      console.error('[Invite generateLink]', linkError?.message)
      // Compte créé mais lien échoué — on supprime le compte pour éviter les comptes zombies
      await admin.auth.admin.deleteUser(newUserId)
      return NextResponse.json({ error: 'Erreur lors de la génération du lien. Réessayez.' }, { status: 500 })
    }

    // Créer/mettre à jour le profil avec toutes les infos famille
    const { error: upsertError } = await admin.from('profiles').upsert(
      {
        id: newUserId,
        email,
        full_name: name,
        phone,
        family_owner_id: user.id,
        plan: 'free',
      },
      { onConflict: 'id' }
    )

    if (upsertError) {
      console.error('[Invite upsertProfile]', upsertError.message)
      await admin.auth.admin.deleteUser(newUserId)
      return NextResponse.json({ error: 'Erreur lors de la création du profil.' }, { status: 500 })
    }

    // Envoyer l'email d'invitation
    try {
      await sendInviteEmail({
        to: email,
        ownerName: profile?.full_name ?? profile?.email ?? 'Un proche',
        memberName: name,
        setPasswordUrl: linkData.properties.action_link,
      })
    } catch (emailErr) {
      console.error('[Invite sendEmail]', emailErr instanceof Error ? emailErr.message : emailErr)
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[Invite POST]', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}

// ── GET /api/invite — liste des membres liés ─────────────────────────────────
export async function GET(_req: NextRequest) {
  try {
    const supabase = createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    const admin = createAdminClient()
    const { data: members } = await admin
      .from('profiles')
      .select('id, email, full_name, phone, created_at')
      .eq('family_owner_id', user.id)
      .order('created_at', { ascending: true })

    return NextResponse.json({ members: members ?? [] })
  } catch (err) {
    console.error('[Invite GET]', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}

// ── DELETE /api/invite?id=UUID — retirer un membre de la famille ─────────────
export async function DELETE(req: NextRequest) {
  try {
    const supabase = createServerClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

    const memberId = new URL(req.url).searchParams.get('id')
    if (!memberId) return NextResponse.json({ error: 'ID manquant.' }, { status: 400 })

    const admin = createAdminClient()

    // Vérifier que ce membre appartient bien à cet owner
    const { data: member } = await admin
      .from('profiles')
      .select('id')
      .eq('id', memberId)
      .eq('family_owner_id', user.id)
      .single()

    if (!member) return NextResponse.json({ error: 'Membre introuvable.' }, { status: 404 })

    // Délier (ne pas supprimer le compte)
    await admin
      .from('profiles')
      .update({ family_owner_id: null })
      .eq('id', memberId)

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[Invite DELETE]', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}
