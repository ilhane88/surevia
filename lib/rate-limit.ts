import { createAdminClient } from '@/lib/supabase-server'

export async function rateLimit(
  namespace: string,
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number }
): Promise<boolean> {
  const admin = createAdminClient()
  const now = new Date()
  const resetAt = new Date(Date.now() + windowMs).toISOString()

  const { data: existing } = await admin
    .from('api_rate_limits')
    .select('count, reset_at')
    .eq('namespace', namespace)
    .eq('key', key)
    .single()

  if (!existing || new Date(existing.reset_at) < now) {
    await admin.from('api_rate_limits').upsert(
      { namespace, key, count: 1, reset_at: resetAt },
      { onConflict: 'namespace,key' }
    )
    return true
  }

  if (existing.count >= limit) return false

  const { data: updated } = await admin
    .from('api_rate_limits')
    .update({ count: existing.count + 1 })
    .eq('namespace', namespace)
    .eq('key', key)
    .lt('count', limit)
    .select('count')
    .single()

  return !!updated
}
