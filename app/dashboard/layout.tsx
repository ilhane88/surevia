import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase-server'
import DashboardShell from './DashboardShell'

export const dynamic = 'force-dynamic'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, plan')
    .eq('id', user.id)
    .single()

  const displayName = profile?.full_name || user.email?.split('@')[0] || 'Utilisateur'
  const plan = (profile?.plan as string) || 'free'

  return (
    <DashboardShell displayName={displayName} plan={plan} email={user.email || ''}>
      {children}
    </DashboardShell>
  )
}
