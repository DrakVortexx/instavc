'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { useAuth } from '@/components/providers'
import { Camera, Save, X, User, Mail, MessageSquare, Palette, Bell, Shield, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function SettingsPage() {
  const { user: storeUser, setUser } = useStore()
  const { token } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [customStatus, setCustomStatus] = useState('')
  const [status, setStatus] = useState('online')
  const [loading, setLoading] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState('')
  const [activeTab, setActiveTab] = useState('account')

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

      setUser({
        ...storeUser,
        display_name: displayName,
        custom_status: customStatus,
        status,
        avatar_url: avatarUrl,
      })

      // Show success message
      const successDiv = document.createElement('div')
      successDiv.className = 'fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg animate-in slide-in-from-top z-50'
      successDiv.textContent = 'Profile updated successfully!'
      document.body.appendChild(successDiv)
      setTimeout(() => successDiv.remove(), 3000)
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
      setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${storeUser.username}`)
    } catch (err) {
      console.error('Error uploading avatar:', err)
      setAvatarUrl(`https://api.dicebear.com/7.x/avataaars/svg?seed=${storeUser?.username}`)
    }
  }

  const getStatusColor = (s: string) => {
    switch (s) {
      case 'online': return 'bg-green-500'
      case 'idle': return 'bg-yellow-500'
      case 'dnd': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  if (!storeUser) return null

  const tabs = [
    { id: 'account', label: 'My Account', icon: User },
    { id: 'profile', label: 'User Profile', icon: MessageSquare },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy & Safety', icon: Shield },
  ]

  return (
    <div className="min-h-screen bg-gray-900 flex">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 p-4 space-y-1">
        <Link 
          href="/"
          className="flex items-center gap-2 text-gray-400 hover:text-white hover:bg-gray-700 px-3 py-2 rounded-lg transition-colors mb-4"
        >
          <ArrowLeft size={18} />
          <span className="font-medium">Back to App</span>
        </Link>

        <div className="pt-2">
          <h3 className="text-xs font-semibold text-gray-500 uppercase px-3 mb-2">User Settings</h3>
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all ${
                  activeTab === tab.id
                    ? 'bg-gray-700 text-white'
                    : 'text-gray-400 hover:bg-gray-700/50 hover:text-gray-200'
                }`}
              >
                <Icon size={18} />
                <span className="font-medium text-sm">{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div className="pt-4 border-t border-gray-700">
          <button className="w-full text-left px-3 py-2 text-red-400 hover:bg-red-900/20 rounded-lg transition-colors font-medium text-sm">
            Log Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-8">
          {activeTab === 'account' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-white mb-2">My Account</h1>
                <p className="text-gray-400">Manage your account settings and preferences</p>
              </div>

              {/* Profile Section */}
              <div className="bg-gray-800 rounded-xl p-6 space-y-6">
                {/* Avatar */}
                <div className="flex items-start gap-6">
                  <div className="relative group">
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt="Avatar"
                        className="w-24 h-24 rounded-full ring-4 ring-gray-700"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold ring-4 ring-gray-700">
                        {storeUser.username[0].toUpperCase()}
                      </div>
                    )}
                    <div className={`absolute bottom-1 right-1 w-6 h-6 ${getStatusColor(status)} rounded-full border-4 border-gray-800`} />
                    <label className="absolute inset-0 rounded-full bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer flex items-center justify-center">
                      <Camera size={24} className="text-white" />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <div className="flex-1">
                    <div className="bg-gray-700/50 rounded-lg p-4 border border-gray-700">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="text-white font-semibold">{storeUser.username}</h3>
                        <span className="text-xs text-gray-400">#{storeUser.id}</span>
                      </div>
                      <p className="text-sm text-gray-400">{storeUser.email}</p>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-gray-700" />

                {/* Display Name */}
                <div>
                  <label className="block text-sm font-bold text-gray-300 uppercase mb-2">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    placeholder="Display Name"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    This is how others will see you. You can use special characters and emoji.
                  </p>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-bold text-gray-300 uppercase mb-2">
                    Email
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="email"
                      value={storeUser.email}
                      disabled
                      className="flex-1 bg-gray-900/50 text-gray-500 rounded-lg px-4 py-3 cursor-not-allowed"
                    />
                    <button className="px-4 py-3 bg-gray-700 hover:bg-gray-600 text-white rounded-lg font-medium transition-colors">
                      Change
                    </button>
                  </div>
                </div>
              </div>

              {/* Status Section */}
              <div className="bg-gray-800 rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold text-white">Status & Presence</h2>
                
                {/* Custom Status */}
                <div>
                  <label className="block text-sm font-bold text-gray-300 uppercase mb-2">
                    Custom Status
                  </label>
                  <input
                    type="text"
                    value={customStatus}
                    onChange={(e) => setCustomStatus(e.target.value)}
                    className="w-full bg-gray-900 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    placeholder="What's on your mind?"
                    maxLength={128}
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-sm font-bold text-gray-300 uppercase mb-2">
                    Status
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'online', label: 'Online', color: 'bg-green-500' },
                      { value: 'idle', label: 'Idle', color: 'bg-yellow-500' },
                      { value: 'dnd', label: 'Do Not Disturb', color: 'bg-red-500' },
                      { value: 'offline', label: 'Invisible', color: 'bg-gray-500' },
                    ].map((s) => (
                      <button
                        key={s.value}
                        onClick={() => setStatus(s.value)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all ${
                          status === s.value
                            ? 'border-indigo-500 bg-indigo-500/10'
                            : 'border-gray-700 bg-gray-900 hover:border-gray-600'
                        }`}
                      >
                        <div className={`w-3 h-3 ${s.color} rounded-full`} />
                        <span className="text-white font-medium">{s.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => {
                    setDisplayName(storeUser.display_name || '')
                    setCustomStatus(storeUser.custom_status || '')
                    setStatus(storeUser.status || 'online')
                  }}
                  className="px-6 py-3 text-white hover:bg-gray-700 rounded-lg font-medium transition-colors"
                >
                  Reset
                </button>
                <button
                  onClick={handleSave}
                  disabled={loading}
                  className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <Save size={18} />
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {activeTab !== 'account' && (
            <div className="text-center py-16">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-800 mb-4">
                <span className="text-3xl">🚧</span>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Coming Soon</h2>
              <p className="text-gray-400">This section is under construction</p>
            </div>
          )}
        </div>
      </div>

      {/* Close Button (Mobile) */}
      <Link
        href="/"
        className="fixed top-4 right-4 p-2 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-lg transition-colors lg:hidden"
      >
        <X size={24} />
      </Link>
    </div>
  )
}
