'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { Plus, LogOut, Settings, Mic, Headphones, MicOff, Video, VideoOff } from 'lucide-react'
import { useAuth } from '@/components/providers'
import { servers as serversApi } from '@/lib/api'
import CreateServerModal from './create-server-modal'
import Link from 'next/link'

interface SidebarProps {
  onLogout: () => void
}

export default function Sidebar({ onLogout }: SidebarProps) {
  const { user } = useAuth()
  const { servers, currentServer, setCurrentServer, setServers } = useStore()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isDeafened, setIsDeafened] = useState(false)

  const handleCreateServer = async (name: string) => {
    try {
      const response = await serversApi.create(name)
      setServers([...servers, response.server])
      setIsModalOpen(false)
    } catch (error) {
      console.error('Error creating server:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500'
      case 'idle': return 'bg-yellow-500'
      case 'dnd': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  return (
    <>
      <div className="w-20 bg-gray-900 flex flex-col items-center py-3 gap-2">
        {/* Home Button */}
        <button
          onClick={() => setCurrentServer(null)}
          className={`w-12 h-12 rounded-2xl bg-indigo-600 hover:rounded-xl transition-all duration-200 flex items-center justify-center group relative ${
            !currentServer ? 'rounded-xl bg-indigo-500' : ''
          }`}
        >
          <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.5 11H19V7c0-1.1-.9-2-2-2h-4V3.5C13 2.12 11.88 1 10.5 1S8 2.12 8 3.5V5H4c-1.1 0-1.99.9-1.99 2v3.8H3.5c1.49 0 2.7 1.21 2.7 2.7s-1.21 2.7-2.7 2.7H2V20c0 1.1.9 2 2 2h3.8v-1.5c0-1.49 1.21-2.7 2.7-2.7 1.49 0 2.7 1.21 2.7 2.7V22H17c1.1 0 2-.9 2-2v-4h1.5c1.38 0 2.5-1.12 2.5-2.5S21.88 11 20.5 11z"/>
          </svg>
          <div className={`absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200 ${!currentServer ? 'h-10' : 'h-0 group-hover:h-5'}`} style={{marginLeft: '-4px'}}/>
        </button>

        <div className="w-8 h-0.5 bg-gray-700 rounded-full my-1"/>

        {/* Server List */}
        <div className="flex-1 overflow-y-auto w-full flex flex-col items-center gap-2 scrollbar-hide">
          {servers.map((server) => (
            <button
              key={server.id}
              onClick={() => setCurrentServer(server)}
              className={`w-12 h-12 rounded-2xl hover:rounded-xl transition-all duration-200 flex items-center justify-center group relative overflow-hidden ${
                currentServer?.id === server.id ? 'rounded-xl' : ''
              }`}
            >
              {server.icon_url ? (
                <img
                  src={server.icon_url}
                  alt={server.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gray-700 group-hover:bg-indigo-600 transition-colors duration-200 flex items-center justify-center text-white font-semibold text-lg">
                  {server.name[0].toUpperCase()}
                </div>
              )}
              <div className={`absolute left-0 w-1 bg-white rounded-r-full transition-all duration-200 ${
                currentServer?.id === server.id ? 'h-10' : 'h-0 group-hover:h-5'
              }`} style={{marginLeft: '-4px'}}/>
              
              {/* Tooltip */}
              <div className="absolute left-16 bg-gray-950 text-white px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-100 z-50">
                {server.name}
                <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-gray-950 rotate-45"/>
              </div>
            </button>
          ))}
        </div>

        {/* Add Server Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="w-12 h-12 rounded-2xl hover:rounded-xl bg-gray-700 hover:bg-green-600 transition-all duration-200 flex items-center justify-center group relative"
        >
          <Plus className="text-green-500 group-hover:text-white transition-colors" size={24} />
          <div className="absolute left-16 bg-gray-950 text-white px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-100 z-50">
            Add a Server
            <div className="absolute left-0 top-1/2 -translate-x-1 -translate-y-1/2 w-2 h-2 bg-gray-950 rotate-45"/>
          </div>
        </button>
      </div>

      {/* User Status Bar */}
      <div className="w-60 bg-gray-800 flex flex-col">
        <div className="flex-1" />
        
        <div className="bg-gray-900/50 backdrop-blur-sm p-2">
          <div className="flex items-center gap-2 px-2 py-1">
            <div className="relative">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.username}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold text-sm">
                  {user?.username[0].toUpperCase()}
                </div>
              )}
              <div className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 ${getStatusColor(user?.status || 'offline')} rounded-full border-2 border-gray-900`}/>
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.display_name || user?.username}</p>
              <p className="text-xs text-gray-400 truncate">
                {user?.custom_status || `#${user?.username}`}
              </p>
            </div>

            <div className="flex gap-1">
              <button 
                onClick={() => setIsMuted(!isMuted)}
                className={`p-1.5 rounded hover:bg-gray-700 transition-colors ${isMuted ? 'text-red-400' : 'text-gray-300 hover:text-white'}`}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
              </button>
              <button 
                onClick={() => setIsDeafened(!isDeafened)}
                className={`p-1.5 rounded hover:bg-gray-700 transition-colors ${isDeafened ? 'text-red-400' : 'text-gray-300 hover:text-white'}`}
                title={isDeafened ? 'Undeafen' : 'Deafen'}
              >
                {isDeafened ? <VideoOff size={18} /> : <Headphones size={18} />}
              </button>
              <Link 
                href="/settings" 
                className="p-1.5 rounded hover:bg-gray-700 text-gray-300 hover:text-white transition-colors"
                title="User Settings"
              >
                <Settings size={18} />
              </Link>
              <button
                onClick={onLogout}
                className="p-1.5 rounded hover:bg-gray-700 text-gray-300 hover:text-red-400 transition-colors"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <CreateServerModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onCreate={handleCreateServer} />
    </>
  )
}
