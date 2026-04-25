// app/api/analyze/route.ts
// Route principale d'analyse anti-arnaque
// Sécurité : rate limiting par IP, validation des entrées, hash du contenu

import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { createHash } from 'crypto'
import { createAdminClient, createServerClient } from '@/lib/supabase-server'
import { sendFamilyAlertEmail } from '@/lib/email'
import { z } from 'zod'

// ============================================================
// Validation des entrées avec Zod
// ============================================================
const AnalyzeSchema = z.object({
  content: z
    .string()
    .min(5, 'Contenu trop court')
    .max(5000, 'Contenu trop long (max 5000 caractères)')
    .trim(),
  content_type: z.enum(['text', 'url', 'sms', 'email']).default('text'),
  member_id: z.string().uuid().optional(),
})

// ============================================================
// Prompt système Claude
// ============================================================
const SYSTEM_PROMPT = `Tu es le moteur d'analyse anti-arnaque de Surevia. Analyse le contenu fourni et détermine s'il s'agit d'une arnaque.

DÉTECTE : urgence artificielle, demandes d'argent/données personnelles, fautes d'orthographe suspectes, expéditeurs inconnus, liens raccourcis/suspects, promesses irréalistes, usurpation d'identité (banques, services publics, livreurs, proches).

RÉPONDS UNIQUEMENT EN JSON valide, sans backticks :
{
  "score": <0-100>,
  "verdict": "<ARNAQUE|SUSPECT|LÉGITIME>",
  "titre": "<6 mots max>",
  "résumé": "<2-3 phrases simples pour senior>",
  "signaux": [{"type": "danger|warning|safe", "texte": "<10 mots max>"}],
  "conseil": "<1 phrase d'action concrète>"
}

Score : 0-30=LÉGITIME, 31-69=SUSPECT, 70-100=ARNAQUE. Fournis 2 à 4 signaux.`

// ============================================================
// Rate limiting par IP (anonymisée via hash)
// ============================================================
async function checkRateLimit(ipHash: string, userId: string | null): Promise<{
  allowed: boolean
  remaining: number
}> {
  // Les utilisateurs connectés ont des limites basées sur leur plan
  if (userId) return { allowed: true, remaining: 999 }

  const admin = createAdminClient()
  const FREE_LIMIT = parseInt(process.env.FREE_ANALYSES_LIMIT || '2')

  const { data: rateLimit } = await admin
    .from('rate_limits')
    .select('*')
    .eq('ip_hash', ipHash)
    .single()

  if (!rateLimit) {
    // Première analyse — créer l'entrée
    await admin.from('rate_limits').insert({ ip_hash: ipHash, count: 1 })
    return { allowed: true, remaining: FREE_LIMIT - 1 }
  }

  // Reset si la période est expirée ou reset_at manquant
  if (!rateLimit.reset_at || new Date(rateLimit.reset_at) < new Date()) {
    await admin
      .from('rate_limits')
      .update({ count: 1, reset_at: new Date(Date.now() + 24 * 3600 * 1000).toISOString() })
      .eq('ip_hash', ipHash)
    return { allowed: true, remaining: FREE_LIMIT - 1 }
  }

  if (rateLimit.count >= FREE_LIMIT) {
    return { allowed: false, remaining: 0 }
  }

  await admin
    .from('rate_limits')
    .update({ count: rateLimit.count + 1 })
    .eq('ip_hash', ipHash)

  return { allowed: true, remaining: FREE_LIMIT - rateLimit.count - 1 }
}

// ============================================================
// Handler principal
// ============================================================
export async function POST(req: NextRequest) {
  try {
    // 1. Récupérer l'IP et la hasher (jamais stocker l'IP brute = RGPD)
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0] || 
               req.headers.get('x-real-ip') || 
               '0.0.0.0'
    const ipHash = createHash('sha256').update(ip + (process.env.HASH_SECRET || 'surevia')).digest('hex')

    // 2. Vérifier l'authentification (cookies web ou Bearer token Android)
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

    // 3. Vérifier le rate limiting
    const { allowed, remaining } = await checkRateLimit(ipHash, user?.id || null)
    if (!allowed) {
      return NextResponse.json(
        { error: 'LIMIT_REACHED', message: 'Limite d\'analyses gratuites atteinte. Créez un compte pour continuer.' },
        { status: 429, headers: { 'X-RateLimit-Remaining': '0' } }
      )
    }

    // 4. Valider et parser le body
    const body = await req.json()
    const parsed = AnalyzeSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'VALIDATION_ERROR', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { content, content_type, member_id } = parsed.data

    // 5a. Vérifier que le member_id appartient bien à l'utilisateur (anti-IDOR)
    if (member_id) {
      if (!user) {
        return NextResponse.json({ error: 'Authentification requise pour cibler un membre.' }, { status: 401 })
      }
      const { data: ownedMember } = await admin
        .from('protected_members')
        .select('id')
        .eq('id', member_id)
        .eq('owner_id', user.id)
        .single()
      if (!ownedMember) {
        return NextResponse.json({ error: 'Membre introuvable ou non autorisé.' }, { status: 403 })
      }
    }

    // 5b. Hasher le contenu (jamais stocker le texte brut = vie privée)
    const contentHash = createHash('sha256').update(content).digest('hex')

    // 6. Appeler Claude pour l'analyse
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

    const message = await anthropic.messages.create({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: `Analyse ce contenu (type: ${content_type}) : "${content}"` }],
    })

    // 7. Parser la réponse JSON de Claude
    const rawText = message.content[0].type === 'text' ? message.content[0].text : '{}'
    let analysis
    try {
      analysis = JSON.parse(rawText.replace(/```json|```/g, '').trim())
    } catch {
      return NextResponse.json({ error: 'PARSE_ERROR' }, { status: 500 })
    }

    // 8. Sauvegarder l'analyse en base (sans le contenu brut)
    const admin = createAdminClient()
    const { data: savedAnalysis } = await admin
      .from('analyses')
      .insert({
        user_id: user?.id || null,
        member_id: member_id || null,
        ip_hash: user ? null : ipHash, // Pas d'IP si connecté
        content_hash: contentHash,
        content_type,
        score: analysis.score,
        verdict: analysis.verdict,
        signals: analysis.signaux,
        advice: analysis.conseil,
        summary: analysis.résumé,
      })
      .select('id')
      .single()

    // 9. Si membre protégé et score élevé → envoyer alerte
    if (member_id && analysis.score >= 50 && savedAnalysis) {
      await triggerFamilyAlert(savedAnalysis.id, member_id, analysis)
    }

    // 10. Retourner le résultat
    return NextResponse.json(
      {
        id: savedAnalysis?.id,
        score: analysis.score,
        verdict: analysis.verdict,
        titre: analysis.titre,
        résumé: analysis.résumé,
        signaux: analysis.signaux,
        conseil: analysis.conseil,
        remaining_free: remaining,
      },
      {
        headers: {
          'X-RateLimit-Remaining': remaining.toString(),
          // Headers de sécurité
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
        }
      }
    )

  } catch (error) {
    console.error('[Analyze API Error]', error instanceof Error ? error.message : 'Unknown error')
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: 'Erreur interne. Veuillez réessayer.' },
      { status: 500 }
    )
  }
}

// ============================================================
// Alerte famille (asynchrone, non bloquante)
// ============================================================
async function triggerFamilyAlert(analysisId: string, memberId: string, analysis: any) {
  try {
    const admin = createAdminClient()

    // Récupérer le membre et son référent
    const { data: member } = await admin
      .from('protected_members')
      .select('*, profiles!owner_id(email, full_name, plan)')
      .eq('id', memberId)
      .single()

    if (!member) return

    // Créer l'alerte en base
    const { data: alert } = await admin.from('alerts').insert({
      analysis_id: analysisId,
      owner_id: member.owner_id,
      member_id: memberId,
      channel: 'email',
      status: 'pending',
    }).select('id').single()

    // Envoyer l'email d'alerte via Resend
    const ownerProfile = (member as any).profiles
    if (ownerProfile?.email) {
      await sendFamilyAlertEmail({
        to: ownerProfile.email,
        ownerName: ownerProfile.full_name,
        memberName: member.name,
        verdict: analysis.verdict,
        score: analysis.score,
        titre: analysis.titre,
        résumé: analysis.résumé,
        conseil: analysis.conseil,
      })

      if (alert) {
        await admin.from('alerts').update({ status: 'sent', sent_at: new Date().toISOString() }).eq('id', alert.id)
      }
    }

  } catch (error) {
    console.error('[Alert Error]', error instanceof Error ? error.message : 'Unknown error')
    // Ne pas faire planter l'analyse principale si l'alerte échoue
  }
}

// Méthode GET non autorisée
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
}
