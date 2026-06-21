// app/api/subscribe/route.ts
// Crée une session de paiement Stripe Checkout

import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createServerClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

const PLANS: Record<string, string> = {
  solo: process.env.STRIPE_PRICE_SOLO!,
  famille: process.env.STRIPE_PRICE_FAMILLE!,
  famille_plus: process.env.STRIPE_PRICE_FAMILLE_PLUS!,
}

const SubscribeSchema = z.object({
  plan: z.enum(['solo', 'famille', 'famille_plus']),
})

export async function POST(req: NextRequest) {
  try {
    // 1. Vérifier que l'utilisateur est connecté
    const supabase = createServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
    }

    if (!await rateLimit('subscribe', user.id, { limit: 10, windowMs: 60 * 60 * 1000 })) {
      return NextResponse.json({ error: 'Trop de tentatives. Réessayez plus tard.' }, { status: 429 })
    }

    // 2. Valider le plan demandé
    const body = await req.json()
    const parsed = SubscribeSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: 'Plan invalide' }, { status: 400 })
    }

    const { plan } = parsed.data
    const priceId = PLANS[plan]

    if (!priceId) {
      console.error(`[Subscribe] Price ID manquant pour le plan: ${plan}`)
      return NextResponse.json({ error: 'Configuration tarifaire manquante' }, { status: 500 })
    }

    // 3. Récupérer le profil pour vérifier si déjà client Stripe
    const { data: profile } = await supabase
      .from('profiles')
      .select('stripe_customer_id, stripe_subscription_id, email')
      .eq('id', user.id)
      .single()

    // Si abonnement actif → rediriger vers le portail Stripe pour changer de plan
    if (profile?.stripe_subscription_id) {
      const portalSession = await stripe.billingPortal.sessions.create({
        customer: profile.stripe_customer_id!,
        return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`,
      })
      return NextResponse.json({ url: portalSession.url })
    }

    // 4. Créer la session Checkout Stripe
    const sessionParams: Stripe.Checkout.SessionCreateParams = {
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/pricing?canceled=true`,
      metadata: { user_id: user.id },
      subscription_data: {
        metadata: { user_id: user.id },
      },
      // Pré-remplir l'email si connu
      customer_email: profile?.stripe_customer_id ? undefined : user.email,
      // Ou utiliser le customer Stripe existant
      customer: profile?.stripe_customer_id || undefined,
      // Paramètres pour la conformité fiscale
      automatic_tax: { enabled: true },
      // Permettre les codes promo
      allow_promotion_codes: true,
    }

    const session = await stripe.checkout.sessions.create(sessionParams)

    return NextResponse.json({ url: session.url })

  } catch (error) {
    console.error('[Subscribe] Erreur:', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ error: 'Erreur création session' }, { status: 500 })
  }
}
