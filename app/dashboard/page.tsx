import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase-server'
import DashboardClient from './DashboardClient'

export const dynamic = 'force-dynamic'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { success?: string }
}) {
  const supabase = createServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Récupérer le profil
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Récupérer les dernières analyses
  const { data: analyses } = await supabase
    .from('analyses')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(10)

  // Récupérer les membres protégés
  const { data: members } = await supabase
    .from('protected_members')
    .select('*')
    .eq('owner_id', user.id)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  const justSubscribed = searchParams.success === 'true'

  return (
    <DashboardClient
      user={user}
      profile={profile}
      analyses={analyses || []}
      members={members || []}
      justSubscribed={justSubscribed}
    />
  )
}
