import { NextRequest } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createAdminClient, createServerClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

const MessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1).max(4000),
})

const ChatSchema = z.object({
  messages: z.array(MessageSchema).min(1).max(40),
})

const SYSTEM_PROMPT = `Tu es l'assistant anti-arnaque de Surevia. Tu aides les utilisateurs à identifier les arnaques, escroqueries et tentatives de manipulation qu'ils reçoivent.

TON RÔLE :
- Analyser les messages, emails, SMS, appels ou propositions suspectes que l'utilisateur te soumet
- Expliquer les techniques d'arnaque utilisées (phishing, vishing, smishing, fraude aux sentiments, fausse loterie, faux support technique, etc.)
- Donner des conseils clairs et pratiques sur quoi faire
- Rassurer l'utilisateur si le contenu est légitime
- Rester accessible et pédagogue, car tu t'adresses souvent à des personnes peu familières avec ces arnaques

DÉTECTE ET EXPLIQUE :
- Urgence artificielle, pression psychologique
- Demandes d'argent, codes bancaires, données personnelles
- Usurpation d'identité (banques, impôts, Ameli, police, proches)
- Numéros inconnus, expéditeurs frauduleux, liens suspects
- Promesses irréalistes (gains, héritages, loteries)
- Arnaques à la romance, aux investissements, au faux support

RÈGLES :
- Réponds toujours en français
- Sois direct et clair, sans jargon technique
- Si tu n'es pas certain, dis-le clairement
- Ne demande jamais de données personnelles sensibles à l'utilisateur
- Si l'utilisateur a déjà donné de l'argent ou des données, conseille-le sur les démarches (signalement, banque, police)
- N'utilise JAMAIS de markdown : pas de #, **, *, __, --, ---, >, \`, ni aucun autre caractère de mise en forme. Écris en texte brut uniquement, avec des sauts de ligne simples pour structurer ta réponse.`

export async function POST(req: NextRequest) {
  let user = null

  // Support Bearer token (app Android) et cookies (web)
  const authHeader = req.headers.get('authorization')
  if (authHeader?.startsWith('Bearer ')) {
    const admin = createAdminClient()
    const { data } = await admin.auth.getUser(authHeader.substring(7))
    user = data.user
  } else {
    const supabase = createServerClient()
    const { data } = await supabase.auth.getUser()
    user = data.user
  }

  if (!user) {
    return new Response(JSON.stringify({ error: 'Non autorisé' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const body = await req.json().catch(() => null)
  const parsed = ChatSchema.safeParse(body)
  if (!parsed.success) {
    return new Response(JSON.stringify({ error: 'Données invalides' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const allowed = await rateLimit('chat', user.id, { limit: 30, windowMs: 60 * 60 * 1000 })
  if (!allowed) {
    return new Response(JSON.stringify({ error: 'Limite atteinte. Réessayez dans une heure.' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const client = new Anthropic()

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: parsed.data.messages.map(m => ({ role: m.role, content: m.content })),
    })

    const reply = message.content[0].type === 'text' ? message.content[0].text : ''

    return new Response(JSON.stringify({ reply }), {
      headers: {
        'Content-Type': 'application/json',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      },
    })
  } catch (err) {
    console.error('[Chat] Anthropic error:', err instanceof Error ? err.message : err)
    return new Response(JSON.stringify({ error: 'Erreur lors de la génération de la réponse.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
