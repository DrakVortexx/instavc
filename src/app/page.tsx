'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSupabase } from '@/components/providers'
import { useStore } from '@/lib/store'
import Sidebar from '@/components/sidebar'
import ChannelList from '@/components/channel-list'
import Chat from '@/components/chat'

export const dynamic = 'force-dynamic'

export default function Home() {
  const supabase = useSupabase()
  const router = useRouter()
  const { setUser, setServers, setChannels } = useStore()

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
          router.push('/auth/login')
          return
        }

        // Load user profile
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (profile) {
          setUser(profile)
        }

        // Load user's servers
        const { data: serverMembers } = await supabase
          .from('server_members')
          .select('servers(*)')
          .eq('user_id', user.id)

        if (serverMembers) {
          const servers = serverMembers.map((sm: any) => sm.servers).filter(Boolean)
          setServers(servers)
        }
      } catch (error) {
        console.error('Error loading user data:', error)
        router.push('/auth/login')
      }
    }

    loadUserData()
  }, [supabase, router, setUser, setServers])

  useEffect(() => {
    const { currentServer } = useStore.getState()

    if (currentServer) {
      const loadChannels = async () => {
        try {
          const { data } = await supabase
            .from('channels')
            .select('*')
            .eq('server_id', currentServer.id)
            .order('position', { ascending: true })

          if (data) {
            setChannels(data)
          }
        } catch (error) {
          console.error('Error loading channels:', error)
        }
      }

      loadChannels()
    }
  }, [useStore.getState().currentServer, supabase, setChannels])

  return (
    <div className="flex h-screen bg-gray-900">
      <Sidebar />
      <ChannelList />
      <Chat />
    </div>
  )
}
