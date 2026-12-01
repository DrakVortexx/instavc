'use client'

import { useStore } from '@/lib/store'
import { useAuth } from '@/components/providers'
import { useEffect, useRef, useState } from 'react'
import { Send, Plus, Gift, Sticker, Smile, Hash, Users, Pin, Search, Bell, BellOff, MessageSquare } from 'lucide-react'
import { messages } from '@/lib/api'

export default function Chat() {
  const { currentChannel, messages: msgs, addMessage } = useStore()
  const { user } = useAuth()
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [msgs])

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 200) + 'px'
    }
  }, [newMessage])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !currentChannel) return

    try {
      const response = await messages.create(currentChannel.id.toString(), newMessage)
      addMessage(response.message)
      setNewMessage('')
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(e)
    }
  }

  if (!currentChannel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-700">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gray-600/50 mb-6">
            <MessageSquare className="text-gray-500" size={48} />
          </div>
          <h2 className="text-2xl font-bold text-gray-300 mb-2">Welcome to InstaVC</h2>
          <p className="text-gray-400 max-w-md">
            Select a server and channel from the sidebar to start chatting with your community
          </p>
        </div>
      </div>
    )
  }

  if (currentChannel.type === 'voice') {
    return (
      <div className="flex-1 flex flex-col bg-gray-700">
        {/* Channel Header */}
        <div className="h-12 border-b border-gray-900/50 flex items-center justify-between px-4 shadow-sm backdrop-blur-sm bg-gray-700/80">
          <div className="flex items-center gap-2">
            <Hash className="text-gray-400" size={24} />
            <span className="text-white font-semibold">{currentChannel.name}</span>
          </div>
        </div>
        
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gray-600/50 mb-6">
              <svg className="text-gray-500 w-12 h-12" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-300 mb-2">Voice Channel</h3>
            <p className="text-gray-400 mb-6">Voice chat functionality coming soon</p>
            <button className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-md transition-colors">
              Join Voice
            </button>
          </div>
        </div>
      </div>
    )
  }

  const formatTime = (date: string) => {
    const d = new Date(date)
    const now = new Date()
    const isToday = d.toDateString() === now.toDateString()
    
    if (isToday) {
      return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    } else {
      return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
    }
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-700">
      {/* Channel Header */}
      <div className="h-12 border-b border-gray-900/50 flex items-center justify-between px-4 shadow-sm backdrop-blur-sm bg-gray-700/80">
        <div className="flex items-center gap-2">
          <Hash className="text-gray-400" size={24} />
          <span className="text-white font-semibold">{currentChannel.name}</span>
          <div className="h-6 w-px bg-gray-600 mx-2" />
          <p className="text-sm text-gray-400">Channel topic goes here</p>
        </div>
        
        <div className="flex items-center gap-4">
          <button className="text-gray-400 hover:text-white transition-colors" title="Notifications">
            <Bell size={20} />
          </button>
          <button className="text-gray-400 hover:text-white transition-colors" title="Pinned Messages">
            <Pin size={20} />
          </button>
          <button className="text-gray-400 hover:text-white transition-colors" title="Members">
            <Users size={20} />
          </button>
          <div className="relative">
            <input
              type="text"
              placeholder="Search"
              className="w-36 bg-gray-900 text-sm text-white placeholder-gray-400 rounded px-2 py-1 focus:outline-none focus:w-60 transition-all"
            />
            <Search className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-900 scrollbar-track-transparent">
        <div className="p-4 space-y-4">
          {/* Welcome Message */}
          {msgs.length === 0 && (
            <div className="flex flex-col items-start pt-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-600 mb-4">
                <Hash className="text-white" size={32} />
              </div>
              <h2 className="text-3xl font-bold text-white mb-2">Welcome to #{currentChannel.name}!</h2>
              <p className="text-gray-400">This is the start of the #{currentChannel.name} channel.</p>
            </div>
          )}

          {msgs.map((message, index) => {
            const prevMessage = index > 0 ? msgs[index - 1] : null
            const showAvatar = !prevMessage || prevMessage.user_id !== message.user_id || 
              (new Date(message.created_at).getTime() - new Date(prevMessage.created_at).getTime() > 300000)

            if (showAvatar) {
              return (
                <div key={message.id} className="flex gap-3 hover:bg-gray-900/20 -mx-4 px-4 py-0.5 group">
                  {message.user?.avatar_url ? (
                    <img
                      src={message.user.avatar_url}
                      alt={message.user.username}
                      className="w-10 h-10 rounded-full mt-0.5 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-semibold flex-shrink-0 mt-0.5">
                      {message.user?.username[0].toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2">
                      <span className="font-semibold text-white hover:underline cursor-pointer">
                        {message.user?.display_name || message.user?.username}
                      </span>
                      <span className="text-xs text-gray-500">
                        {formatTime(message.created_at)}
                      </span>
                    </div>
                    <p className="text-gray-200 break-words">{message.content}</p>
                  </div>
                </div>
              )
            } else {
              return (
                <div key={message.id} className="flex gap-3 hover:bg-gray-900/20 -mx-4 px-4 py-0.5 group">
                  <div className="w-10 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      {new Date(message.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-gray-200 break-words">{message.content}</p>
                  </div>
                </div>
              )
            }
          })}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="p-4">
        <form onSubmit={handleSendMessage} className="relative">
          <div className="flex items-end gap-3 bg-gray-600 rounded-lg px-4 py-3 focus-within:ring-1 focus-within:ring-indigo-500">
            <button
              type="button"
              className="text-gray-400 hover:text-white transition-colors flex-shrink-0 pb-1"
              title="Add attachment"
            >
              <Plus size={22} />
            </button>
            
            <textarea
              ref={inputRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Message #${currentChannel.name}`}
              rows={1}
              className="flex-1 bg-transparent text-white placeholder-gray-400 resize-none focus:outline-none max-h-[200px] scrollbar-thin scrollbar-thumb-gray-500"
            />

            <div className="flex items-center gap-2 flex-shrink-0 pb-1">
              <button
                type="button"
                className="text-gray-400 hover:text-white transition-colors"
                title="Gift Nitro"
              >
                <Gift size={22} />
              </button>
              <button
                type="button"
                className="text-gray-400 hover:text-white transition-colors"
                title="Stickers"
              >
                <Sticker size={22} />
              </button>
              <button
                type="button"
                className="text-gray-400 hover:text-white transition-colors"
                title="Emoji"
              >
                <Smile size={22} />
              </button>
            </div>
          </div>
        </form>
        <div className="mt-2 px-1">
          <p className="text-xs text-gray-500">
            Use <span className="font-semibold">Shift + Enter</span> for a new line
          </p>
        </div>
      </div>
    </div>
  )
}
