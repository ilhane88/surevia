import { redirect } from 'next/navigation'
import { createAdminClient, createServerClient } from '@/lib/supabase-server'
import AdminClient from './AdminClient'

export default async function AdminPage() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean)
  if (!user?.email || !adminEmails.includes(user.email.toLowerCase())) redirect('/dashboard')

  const admin = createAdminClient()

  // Stats globales
  const [
    { count: totalUsers },
    { count: totalAnalyses },
    { count: totalAlerts },
    { data: profiles },
    { data: recentAnalyses },
    { data: planStats },
  ] = await Promise.all([
    admin.from('profiles').select('*', { count: 'exact', head: true }),
    admin.from('analyses').select('*', { count: 'exact', head: true }),
    admin.from('alerts').select('*', { count: 'exact', head: true }),
    admin.from('profiles')
      .select('id, email, full_name, plan, subscription_status, analyses_count, created_at, stripe_customer_id')
      .order('created_at', { ascending: false })
      .limit(100),
    admin.from('analyses')
      .select('id, user_id, content_type, score, verdict, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
    admin.from('profiles')
      .select('plan'),
  ])

  // Calcul distribution des plans
  const plans = { free: 0, solo: 0, famille: 0, famille_plus: 0 }
  ;(planStats || []).forEach((p: any) => {
    const k = p.plan as keyof typeof plans
    if (k in plans) plans[k]++
  })

  // Calcul MRR estimé
  const prices = { solo: 4.99, famille: 9.99, famille_plus: 14.99 }
  const mrr = plans.solo * prices.solo + plans.famille * prices.famille + plans.famille_plus * prices.famille_plus

  // Stats analyses par verdict
  const verdictStats = { ARNAQUE: 0, SUSPECT: 0, LÉGITIME: 0 }
  ;(recentAnalyses || []).forEach((a: any) => {
    const v = a.verdict as keyof typeof verdictStats
    if (v in verdictStats) verdictStats[v]++
  })

  return (
    <AdminClient
      stats={{
        totalUsers: totalUsers || 0,
        totalAnalyses: totalAnalyses || 0,
        totalAlerts: totalAlerts || 0,
        mrr,
        plans,
        verdictStats,
      }}
      users={profiles || []}
      analyses={recentAnalyses || []}
    />
  )
}
