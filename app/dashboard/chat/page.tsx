import { redirect } from 'next/navigation'
import { createServerClient } from '@/lib/supabase-server'
import ChatClient from '@/components/ChatClient'

export const dynamic = 'force-dynamic'

export default async function ChatPage() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return <ChatClient />
}
