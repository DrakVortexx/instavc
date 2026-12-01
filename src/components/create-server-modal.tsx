'use client'

import { useState } from 'react'
import { useSupabase } from '@/components/providers'
import { useStore } from '@/lib/store'
import { X } from 'lucide-react'

interface CreateServerModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function CreateServerModal({ isOpen, onClose }: CreateServerModalProps) {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const supabase = useSupabase()
  const { user, setServers, servers } = useStore()

  if (!isOpen) return null

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !user) return

    setLoading(true)

    try {
      // Create server
      const { data: server, error: serverError } = await supabase
        .from('servers')
        .insert({
          name,
          owner_id: user.id,
        })
        .select()
        .single()

      if (serverError) throw serverError

      // Add owner as member
      const { error: memberError } = await supabase.from('server_members').insert({
        server_id: server.id,
        user_id: user.id,
        role: 'owner',
      })

      if (memberError) throw memberError

      // Create default channels
      await supabase.from('channels').insert([
        {
          server_id: server.id,
          name: 'general',
          type: 'text',
          position: 0,
        },
        {
          server_id: server.id,
          name: 'General',
          type: 'voice',
          position: 1,
        },
      ])

      setServers([...servers, server])
      setName('')
      onClose()
    } catch (error) {
      console.error('Error creating server:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Create a server</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition"
          >
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleCreate}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Server name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="My Awesome Server"
              required
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
