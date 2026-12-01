'use client'

import { useStore } from '@/lib/store'
import { useAuth } from '@/components/providers'
import { useEffect, useRef, useState } from 'react'
import { Send } from 'lucide-react'
import { messages } from '@/lib/api'

export default function Chat() {
  const { currentChannel, messages: msgs, addMessage } = useStore()
  const { user } = useAuth()
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [msgs])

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

  if (!currentChannel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-700">
        <div className="text-center text-gray-400">
          <h2 className="text-2xl font-semibold mb-2">Welcome to InstaVC</h2>
          <p>Select a channel to start chatting</p>
        </div>
      </div>
    )
  }

  if (currentChannel.type === 'voice') {
    return (
      <div className="flex-1 flex flex-col bg-gray-700">
        <div className="h-12 border-b border-gray-600 flex items-center justify-between px-4">
          <span className="text-white font-semibold">{currentChannel.name}</span>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-400">
          <p>Voice chat coming soon</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-700">
      {/* Channel Header */}
      <div className="h-12 border-b border-gray-600 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <span className="text-white font-semibold">{currentChannel.name}</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {msgs.map((message) => (
          <div key={message.id} className="flex gap-3">
            {message.user?.avatar_url ? (
              <img
                src={message.user.avatar_url}
                alt={message.user.username}
                className="w-10 h-10 rounded-full"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold">
                {message.user?.username[0].toUpperCase()}
              </div>
            )}
            <div className="flex-1">
              <div className="flex items-baseline gap-2">
                <span className="font-medium text-white">{message.user?.display_name}</span>
                <span className="text-xs text-gray-400">
                  {new Date(message.created_at).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-gray-200">{message.content}</p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="p-4 border-t border-gray-600">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Message #general"
            className="flex-1 bg-gray-600 text-white placeholder-gray-400 rounded px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  )
}
