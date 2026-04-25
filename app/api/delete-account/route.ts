import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient, createServerClient } from '@/lib/supabase-server'

export async function DELETE(req: NextRequest) {
  try {
    // Authentification : Bearer token (Android) ou cookies (web)
    let user = null
    const authHeader = req.headers.get('authorization')
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7)
      const adminForAuth = createAdminClient()
      const { data } = await adminForAuth.auth.getUser(token)
      user = data.user
    } else {
      const supabase = createServerClient()
      const { data } = await supabase.auth.getUser()
      user = data.user
    }

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    const admin = createAdminClient()

    // Suppression des données dans l'ordre (enfants avant parents)
    await admin.from('alerts').delete().eq('owner_id', user.id)
    await admin.from('analyses').delete().eq('user_id', user.id)
    await admin.from('protected_members').delete().eq('owner_id', user.id)
    await admin.from('profiles').delete().eq('id', user.id)

    // Suppression du compte auth (RGPD - droit à l'effacement)
    const { error } = await admin.auth.admin.deleteUser(user.id)
    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[Delete Account Error]', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 })
  }
}
