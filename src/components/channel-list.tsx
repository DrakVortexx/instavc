'use client'

import { useStore } from '@/lib/store'
import { Hash, Volume2, Plus } from 'lucide-react'

export default function ChannelList() {
  const { channels, currentChannel, setCurrentChannel } = useStore()

  const textChannels = channels.filter((c) => c.type === 'text')
  const voiceChannels = channels.filter((c) => c.type === 'voice')

  return (
    <div className="w-60 bg-gray-900 flex flex-col">
      <div className="p-4 border-b border-gray-800">
        <h2 className="text-white font-semibold">{currentChannel?.name || 'Select a channel'}</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {/* Text Channels */}
        {textChannels.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between px-2 mb-1">
              <h3 className="text-xs font-semibold text-gray-400 uppercase">Text Channels</h3>
              <button className="text-gray-400 hover:text-white transition">
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-0.5">
              {textChannels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setCurrentChannel(channel)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition ${
                    currentChannel?.id === channel.id
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                  }`}
                >
                  <Hash size={18} />
                  <span className="truncate">{channel.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Voice Channels */}
        {voiceChannels.length > 0 && (
          <div>
            <div className="flex items-center justify-between px-2 mb-1">
              <h3 className="text-xs font-semibold text-gray-400 uppercase">Voice Channels</h3>
              <button className="text-gray-400 hover:text-white transition">
                <Plus size={14} />
              </button>
            </div>
            <div className="space-y-0.5">
              {voiceChannels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setCurrentChannel(channel)}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded transition ${
                    currentChannel?.id === channel.id
                      ? 'bg-gray-700 text-white'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
                  }`}
                >
                  <Volume2 size={18} />
                  <span className="truncate">{channel.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
