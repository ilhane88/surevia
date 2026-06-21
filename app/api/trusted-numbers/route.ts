import { NextRequest, NextResponse } from 'next/server'
import { createServerClient, createAdminClient } from '@/lib/supabase-server'
import { rateLimit } from '@/lib/rate-limit'
import { z } from 'zod'

const TrustedSchema = z.object({
  phone: z.string().min(4).max(30).trim(),
  label: z.string().max(50).trim().optional(),
})

// Normalise un numéro pour la comparaison (retire espaces, tirets, points, +, parenthèses)
function normalizePhone(phone: string): string {
  return phone.replace(/[\s\-\.\+\(\)]/g, '').toLowerCase()
}

// ── GET /api/trusted-numbers — liste + lookup ──────────────────────────────────
export async function GET(req: NextRequest) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const phone = searchParams.get('phone')

  const admin = createAdminClient()

  // Lookup rapide : est-ce que ce numéro est vérifié ?
  if (phone) {
    const normalized = normalizePhone(phone)
    const { data } = await admin
      .from('trusted_numbers')
      .select('id, phone, label')
      .eq('user_id', user.id)
      .eq('phone', normalized)
      .single()
    return NextResponse.json({ trusted: !!data, entry: data ?? null })
  }

  // Liste complète
  const { data, error } = await admin
    .from('trusted_numbers')
    .select('id, phone, label, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  return NextResponse.json(data)
}

// ── POST /api/trusted-numbers — ajouter un numéro vérifié ─────────────────────
export async function POST(req: NextRequest) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  if (!await rateLimit('trusted-numbers', user.id, { limit: 50, windowMs: 60 * 60 * 1000 })) {
    return NextResponse.json({ error: 'Trop de requêtes.' }, { status: 429 })
  }

  const body = await req.json()
  const parsed = TrustedSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Données invalides.' }, { status: 400 })

  const admin = createAdminClient()
  const { error } = await admin.from('trusted_numbers').insert({
    user_id: user.id,
    phone: normalizePhone(parsed.data.phone),
    label: parsed.data.label || null,
  })

  if (error) {
    if (error.code === '23505') return NextResponse.json({ error: 'Ce numéro est déjà vérifié.' }, { status: 409 })
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}

// ── DELETE /api/trusted-numbers?id=XXX — supprimer ───────────────────────────
export async function DELETE(req: NextRequest) {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })

  const id = new URL(req.url).searchParams.get('id')
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  if (!id || !UUID_RE.test(id)) return NextResponse.json({ error: 'ID invalide.' }, { status: 400 })

  const admin = createAdminClient()
  await admin.from('trusted_numbers').delete().eq('id', id).eq('user_id', user.id)

  return NextResponse.json({ ok: true })
}
