import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createAdminClient, createServerClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'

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

    if (!await rateLimit('delete-account', user.id, { limit: 3, windowMs: 60 * 60 * 1000 })) {
      return NextResponse.json({ error: 'Trop de tentatives. Réessayez plus tard.' }, { status: 429 })
    }

    // Re-vérifier le mot de passe avant toute suppression irréversible
    const body = await req.json().catch(() => ({}))
    const password = typeof body.password === 'string' ? body.password : ''
    if (!password) {
      return NextResponse.json({ error: 'Mot de passe requis.' }, { status: 400 })
    }
    const supabaseVerify = createServerClient()
    const { error: verifyError } = await supabaseVerify.auth.signInWithPassword({
      email: user.email!,
      password,
    })
    if (verifyError) {
      return NextResponse.json({ error: 'Mot de passe incorrect.' }, { status: 401 })
    }

    const admin = createAdminClient()

    // Annuler l'abonnement Stripe avant suppression (évite facturation post-résiliation)
    const { data: profile } = await admin
      .from('profiles')
      .select('stripe_subscription_id')
      .eq('id', user.id)
      .single()

    if (profile?.stripe_subscription_id && process.env.STRIPE_SECRET_KEY) {
      try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' })
        await stripe.subscriptions.cancel(profile.stripe_subscription_id)
      } catch (stripeErr) {
        console.error('[Delete Account] Stripe cancel failed:', stripeErr instanceof Error ? stripeErr.message : 'Unknown')
        // On continue la suppression même si Stripe échoue
      }
    }

    // Suppression des données dans l'ordre (enfants avant parents)
    const deletions: Array<{ table: string; col: string }> = [
      { table: 'alerts',            col: 'owner_id' },
      { table: 'analyses',          col: 'user_id'  },
      { table: 'protected_members', col: 'owner_id' },
      { table: 'profiles',          col: 'id'       },
    ]
    for (const { table, col } of deletions) {
      const { error: delErr } = await admin.from(table).delete().eq(col, user.id)
      if (delErr) throw new Error(`[Delete ${table}] ${delErr.message}`)
    }

    // Suppression du compte auth (RGPD - droit à l'effacement)
    const { error } = await admin.auth.admin.deleteUser(user.id)
    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[Delete Account Error]', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 })
  }
}
