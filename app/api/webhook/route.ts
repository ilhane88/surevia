// app/api/webhook/route.ts
// Webhook Stripe — gère les événements d'abonnement
// CRITIQUE : vérification de la signature Stripe à chaque requête

import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { createAdminClient } from '@/lib/supabase-server'
import { sendPaymentConfirmationEmail, sendPaymentFailedEmail } from '@/lib/email'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})

// Plans Stripe → Plans Surevia
const STRIPE_PRICE_TO_PLAN: Record<string, string> = {
  [process.env.STRIPE_PRICE_SOLO!]: 'solo',
  [process.env.STRIPE_PRICE_FAMILLE!]: 'famille',
  [process.env.STRIPE_PRICE_FAMILLE_PLUS!]: 'famille_plus',
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const signature = req.headers.get('stripe-signature')

  if (!signature) {
    return NextResponse.json({ error: 'Signature manquante' }, { status: 400 })
  }

  // ============================================================
  // SÉCURITÉ CRITIQUE : vérifier la signature Stripe
  // Sans ça, n'importe qui peut envoyer de faux événements
  // ============================================================
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    console.error('[Webhook] Signature invalide:', err instanceof Error ? err.message : 'Unknown error')
    return NextResponse.json({ error: 'Signature invalide' }, { status: 400 })
  }

  const admin = createAdminClient()

  try {
    switch (event.type) {

      // Abonnement créé ou mis à jour
      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string
        const priceId = subscription.items.data[0]?.price.id
        const plan = STRIPE_PRICE_TO_PLAN[priceId]
        if (!plan) {
          console.error(`[Webhook] priceId inconnu : ${priceId}`)
          return NextResponse.json({ error: 'Prix inconnu' }, { status: 400 })
        }

        await admin
          .from('profiles')
          .update({
            plan,
            stripe_subscription_id: subscription.id,
            subscription_status: subscription.status,
            subscription_end_date: new Date(subscription.current_period_end * 1000).toISOString(),
          })
          .eq('stripe_customer_id', customerId)

        console.log(`[Webhook] Abonnement ${event.type} : customer=${customerId}, plan=${plan}`)
        break
      }

      // Abonnement annulé ou expiré
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription
        const customerId = subscription.customer as string

        await admin
          .from('profiles')
          .update({
            plan: 'free',
            stripe_subscription_id: null,
            subscription_status: 'canceled',
            subscription_end_date: null,
          })
          .eq('stripe_customer_id', customerId)

        console.log(`[Webhook] Abonnement annulé : customer=${customerId}`)
        break
      }

      // Paiement réussi
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string

        const { data: profile } = await admin
          .from('profiles')
          .select('email, full_name, plan')
          .eq('stripe_customer_id', customerId)
          .single()

        if (profile?.email) {
          await sendPaymentConfirmationEmail({
            to: profile.email,
            name: profile.full_name,
            plan: profile.plan,
          })
        }

        console.log(`[Webhook] Paiement réussi : invoice=${invoice.id}`)
        break
      }

      // Paiement échoué
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice
        const customerId = invoice.customer as string

        const { data: profile } = await admin
          .from('profiles')
          .update({ subscription_status: 'past_due' })
          .eq('stripe_customer_id', customerId)
          .select('email, full_name')
          .single()

        if (profile?.email) {
          await sendPaymentFailedEmail({
            to: profile.email,
            name: profile.full_name,
          })
        }

        console.log(`[Webhook] Paiement échoué : customer=${customerId}`)
        break
      }

      // Nouveau client Stripe créé (après checkout)
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.CheckoutSession
        const customerId = session.customer as string
        const userId = session.metadata?.user_id

        if (userId && customerId) {
          await admin
            .from('profiles')
            .update({ stripe_customer_id: customerId })
            .eq('id', userId)
        }
        break
      }

      default:
        console.log(`[Webhook] Événement non géré : ${event.type}`)
    }

    return NextResponse.json({ received: true })

  } catch (error) {
    console.error('[Webhook] Erreur traitement:', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json({ error: 'Erreur traitement' }, { status: 500 })
  }
}
