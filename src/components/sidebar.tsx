'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { Plus, LogOut, Settings, Mic, Headphones } from 'lucide-react'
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

  const handleCreateServer = async (name: string) => {
    try {
      const response = await serversApi.create(name)
      setServers([...servers, response.server])
      setIsModalOpen(false)
    } catch (error) {
      console.error('Error creating server:', error)
    }
  }

  return (
    <>
      <div className="w-72 bg-gray-800 flex flex-col">
        {/* Server List */}
        <div className="p-3">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xs font-semibold text-gray-400 uppercase">Servers</h2>
            <button
              onClick={() => setIsModalOpen(true)}
              className="text-gray-400 hover:text-white transition"
            >
              <Plus size={16} />
            </button>
          </div>
          <div className="space-y-1">
            {servers.map((server) => (
              <button
                key={server.id}
                onClick={() => setCurrentServer(server)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded transition ${
                  currentServer?.id === server.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700'
                }`}
              >
                {server.icon_url ? (
                  <img
                    src={server.icon_url}
                    alt={server.name}
                    className="w-8 h-8 rounded-full"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold">
                    {server.name[0].toUpperCase()}
                  </div>
                )}
                <span className="truncate">{server.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* User Controls */}
        <div className="mt-auto p-3 border-t border-gray-700">
          <div className="flex items-center gap-3">
            {user?.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.username}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold">
                {user?.username[0].toUpperCase()}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.display_name}</p>
              <p className="text-xs text-gray-400 truncate">#{user?.username}</p>
            </div>
            <div className="flex gap-2">
              <button className="text-gray-400 hover:text-white transition">
                <Mic size={20} />
              </button>
              <button className="text-gray-400 hover:text-white transition">
                <Headphones size={20} />
              </button>
              <Link href="/settings" className="text-gray-400 hover:text-white transition">
                <Settings size={20} />
              </Link>
              <button
                onClick={onLogout}
                className="text-gray-400 hover:text-red-400 transition"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
      <CreateServerModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onCreate={handleCreateServer} />
    </>
  )
}
