'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/providers'
import { useStore } from '@/lib/store'
import { servers, messages } from '@/lib/api'
import Sidebar from '@/components/sidebar'
import ChannelList from '@/components/channel-list'
import Chat from '@/components/chat'

export const dynamic = 'force-dynamic'

export default function Home() {
  const { user, clearAuth, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const { setUser, setServers, setChannels, setMessages } = useStore()

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/auth/login')
      } else {
        setUser(user)
        loadServers()
      }
    }
  }, [user, authLoading, router, setUser])

  const loadServers = async () => {
    try {
      const response = await servers.getAll()
      setServers(response.servers)
    } catch (error) {
      console.error('Error loading servers:', error)
    }
  }

  useEffect(() => {
    const { currentServer } = useStore.getState()

    if (currentServer) {
      loadChannels(currentServer.id)
    }
  }, [useStore.getState().currentServer])

  const loadChannels = async (serverId: number) => {
    try {
      const response = await servers.getChannels(serverId.toString())
      setChannels(response.channels)
    } catch (error) {
      console.error('Error loading channels:', error)
    }
  }

  useEffect(() => {
    const { currentChannel } = useStore.getState()

    if (currentChannel) {
      loadMessages(currentChannel.id)
    }
  }, [useStore.getState().currentChannel])

  const loadMessages = async (channelId: number) => {
    try {
      const response = await messages.get(channelId.toString())
      setMessages(response.messages)
    } catch (error) {
      console.error('Error loading messages:', error)
    }
  }

  const handleLogout = () => {
    clearAuth()
    router.push('/auth/login')
  }

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="inline-block w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-gray-400">Loading InstaVC...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect in useEffect
  }

  return (
    <div className="flex h-screen bg-gray-900">
      <Sidebar onLogout={handleLogout} />
      <ChannelList />
      <Chat />
    </div>
  )
}
