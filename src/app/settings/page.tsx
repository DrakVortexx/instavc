'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { useAuth } from '@/components/providers'
import { Camera, Save } from 'lucide-react'

export default function SettingsPage() {
  const { user: storeUser, setUser } = useStore()
  const { token } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [customStatus, setCustomStatus] = useState('')
  const [status, setStatus] = useState('online')
  const [loading, setLoading] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState('')

  useEffect(() => {
    if (storeUser) {
      setDisplayName(storeUser.display_name || '')
      setCustomStatus(storeUser.custom_status || '')
      setStatus(storeUser.status || 'online')
      setAvatarUrl(storeUser.avatar_url || '')
    }
  }, [storeUser])

  const handleSave = async () => {
    if (!storeUser || !token) return

    setLoading(true)

    try {
      const response = await fetch(`/api/users/${storeUser.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          display_name: displayName,
          custom_status: customStatus,
          status,
          avatar_url: avatarUrl,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update profile')
      }

      const updatedUser = await response.json()

      setUser({
        ...storeUser,
        display_name: displayName,
        custom_status: customStatus,
        status,
        avatar_url: avatarUrl,
      })

      alert('Profile updated successfully!')
    } catch (err) {
      console.error('Error updating profile:', err)
      alert('Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !storeUser) return

    try {
      // For now, use a placeholder avatar service
      // You can implement actual file upload to your backend later
      setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${storeUser.username}`)
    } catch (err) {
      console.error('Error uploading avatar:', err)
      setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${storeUser?.username}`)
    }
  }

  if (!storeUser) return null

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">User Settings</h1>

        <div className="bg-gray-800 rounded-lg p-6 space-y-6">
          {/* Avatar */}
          <div className="flex items-center gap-6">
            <div className="relative">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-indigo-500 flex items-center justify-center text-white text-3xl font-semibold">
                  {storeUser.username[0].toUpperCase()}
                </div>
              )}
              <label className="absolute bottom-0 right-0 bg-indigo-600 p-2 rounded-full cursor-pointer hover:bg-indigo-700 transition">
                <Camera size={16} className="text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">{storeUser.username}</h2>
              <p className="text-gray-400">#{storeUser.username}</p>
            </div>
          </div>

          {/* Display Name */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Display Name"
            />
          </div>

          {/* Custom Status */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Custom Status
            </label>
            <input
              type="text"
              value={customStatus}
              onChange={(e) => setCustomStatus(e.target.value)}
              className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="What's on your mind?"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full bg-gray-700 text-white rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="online">Online</option>
              <option value="idle">Idle</option>
              <option value="dnd">Do Not Disturb</option>
              <option value="offline">Invisible</option>
            </select>
          </div>

          {/* Save Button */}
          <div className="flex justify-end">
            <button
              onClick={handleSave}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition disabled:opacity-50"
            >
              <Save size={18} />
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
