'use client'

import { useStore } from '@/lib/store'
import { Hash, Volume2, Plus, ChevronDown, Settings, Users, Bell, Pin, Search } from 'lucide-react'

export default function ChannelList() {
  const { channels, currentChannel, setCurrentChannel, currentServer } = useStore()

  const textChannels = channels.filter((c) => c.type === 'text')
  const voiceChannels = channels.filter((c) => c.type === 'voice')

  if (!currentServer) {
    return (
      <div className="w-60 bg-gray-800 flex flex-col">
        <div className="h-12 border-b border-gray-900/50 flex items-center px-4 shadow-md">
          <span className="text-white font-semibold text-sm">Select a Server</span>
        </div>
        <div className="flex-1 flex items-center justify-center p-6 text-center">
          <div className="text-gray-400">
            <svg className="w-16 h-16 mx-auto mb-3 opacity-20" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V5h14v14z"/>
            </svg>
            <p className="text-sm">No server selected</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-60 bg-gray-800 flex flex-col">
      {/* Server Header */}
      <div className="h-12 border-b border-gray-900/50 shadow-md">
        <button className="w-full h-full flex items-center justify-between px-4 hover:bg-gray-750 transition-colors group">
          <span className="text-white font-semibold text-sm truncate">{currentServer.name}</span>
          <ChevronDown className="text-gray-400 group-hover:text-white transition-colors flex-shrink-0" size={18} />
        </button>
      </div>

      {/* Channels */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-900 scrollbar-track-transparent">
        <div className="p-2">
          {/* Text Channels */}
          {textChannels.length > 0 && (
            <div className="mb-2">
              <button className="w-full flex items-center justify-between px-1 py-1 mb-1 group">
                <div className="flex items-center gap-0.5">
                  <ChevronDown className="text-gray-400 transition-transform" size={12} />
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Text Channels</h3>
                </div>
                <Plus className="text-gray-400 opacity-0 group-hover:opacity-100 hover:text-white transition-all" size={16} />
              </button>
              <div className="space-y-0.5">
                {textChannels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => setCurrentChannel(channel)}
                    className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded group transition-all ${
                      currentChannel?.id === channel.id
                        ? 'bg-gray-700/60 text-white'
                        : 'text-gray-400 hover:bg-gray-700/40 hover:text-gray-200'
                    }`}
                  >
                    <Hash size={20} className="flex-shrink-0 text-gray-400" />
                    <span className="truncate text-sm font-medium">{channel.name}</span>
                    {currentChannel?.id === channel.id && (
                      <div className="ml-auto flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-0.5 hover:text-white transition-colors" onClick={(e) => e.stopPropagation()}>
                          <Settings size={16} />
                        </button>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Voice Channels */}
          {voiceChannels.length > 0 && (
            <div className="mb-2">
              <button className="w-full flex items-center justify-between px-1 py-1 mb-1 group">
                <div className="flex items-center gap-0.5">
                  <ChevronDown className="text-gray-400 transition-transform" size={12} />
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Voice Channels</h3>
                </div>
                <Plus className="text-gray-400 opacity-0 group-hover:opacity-100 hover:text-white transition-all" size={16} />
              </button>
              <div className="space-y-0.5">
                {voiceChannels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => setCurrentChannel(channel)}
                    className={`w-full flex items-center gap-1.5 px-2 py-1.5 rounded group transition-all ${
                      currentChannel?.id === channel.id
                        ? 'bg-gray-700/60 text-white'
                        : 'text-gray-400 hover:bg-gray-700/40 hover:text-gray-200'
                    }`}
                  >
                    <Volume2 size={20} className="flex-shrink-0" />
                    <span className="truncate text-sm font-medium">{channel.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
