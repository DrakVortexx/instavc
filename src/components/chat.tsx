'use client'

import { useStore } from '@/lib/store'
import { useSupabase } from '@/components/providers'
import { useEffect, useRef, useState } from 'react'
import { Send, Video, Phone, Monitor, MonitorOff } from 'lucide-react'
import VoiceChat from './voice-chat'
import { ScreenShare } from '@/lib/screen-share'

export default function Chat() {
  const { currentChannel, messages, addMessage, user, isVoiceConnected, setIsVoiceConnected } = useStore()
  const supabase = useSupabase()
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const screenShareRef = useRef<ScreenShare | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (!currentChannel) return

    // Fetch initial messages
    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*, profiles(username, display_name, avatar_url)')
        .eq('channel_id', currentChannel.id)
        .order('created_at', { ascending: true })

      if (data) {
        const formattedMessages = data.map((msg: any) => ({
          id: msg.id,
          user_id: msg.user_id,
          content: msg.content,
          created_at: msg.created_at,
          user: msg.profiles,
        }))
        useStore.getState().setMessages(formattedMessages)
      }
    }

    fetchMessages()

    // Subscribe to new messages
    const subscription = supabase
      .channel(`messages:${currentChannel.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `channel_id=eq.${currentChannel.id}`,
        },
        async (payload: any) => {
          const { data } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', payload.new.user_id)
            .single()

          addMessage({
            id: payload.new.id,
            user_id: payload.new.user_id,
            content: payload.new.content,
            created_at: payload.new.created_at,
            user: data,
          })
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [currentChannel, supabase, addMessage])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !currentChannel || !user) return

    const { error } = await supabase.from('messages').insert({
      channel_id: currentChannel.id,
      user_id: user.id,
      content: newMessage,
    })

    if (!error) {
      setNewMessage('')
    }
  }

  const handleVoiceConnect = async () => {
    if (!currentChannel || currentChannel.type !== 'voice') return

    if (isVoiceConnected) {
      setIsVoiceConnected(false)
    } else {
      // In a real app, this would initialize WebRTC
      setIsVoiceConnected(true)
    }
  }

  const handleScreenShare = async () => {
    if (isScreenSharing) {
      screenShareRef.current?.stop()
      setIsScreenSharing(false)
    } else {
      try {
        const screenShare = new ScreenShare()
        const stream = await screenShare.start()
        screenShareRef.current = screenShare

        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play()
        }

        setIsScreenSharing(true)

        // Handle when user stops sharing via browser UI
        stream.getVideoTracks()[0].onended = () => {
          screenShare.stop()
          setIsScreenSharing(false)
        }
      } catch (err) {
        console.error('Error starting screen share:', err)
      }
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
          <button
            onClick={handleScreenShare}
            className={`p-2 rounded transition ${
              isScreenSharing ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-300 hover:bg-gray-500'
            }`}
          >
            {isScreenSharing ? <MonitorOff size={20} /> : <Monitor size={20} />}
          </button>
        </div>
        {isScreenSharing && (
          <div className="flex-1 bg-black flex items-center justify-center">
            <video ref={videoRef} className="max-w-full max-h-full" muted />
          </div>
        )}
        <VoiceChat />
      </div>
    )
  }

  // Text channel UI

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
        {messages.map((message) => (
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
      {currentChannel.type === 'text' && (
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
      )}
    </div>
  )
}
