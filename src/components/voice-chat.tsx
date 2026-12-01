'use client'

import { useEffect, useRef, useState } from 'react'
import { useStore } from '@/lib/store'
import { useSupabase } from '@/components/providers'
import { VoiceCall } from '@/lib/webrtc'
import { Mic, MicOff, PhoneOff } from 'lucide-react'

export default function VoiceChat() {
  const { currentChannel, user, isVoiceConnected, setIsVoiceConnected } = useStore()
  const supabase = useSupabase()
  const [isMuted, setIsMuted] = useState(false)
  const [participants, setParticipants] = useState<any[]>([])
  const voiceCallRef = useRef<VoiceCall | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    if (!currentChannel || currentChannel.type !== 'voice') return

    // Subscribe to voice room changes
    const subscription = supabase
      .channel(`voice:${currentChannel.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'voice_rooms',
          filter: `channel_id=eq.${currentChannel.id}`,
        },
        (payload: any) => {
          if (payload.new) {
            setParticipants((payload.new as any).participants || [])
          }
        }
      )
      .subscribe()

    return () => {
      subscription.unsubscribe()
    }
  }, [currentChannel, supabase])

  const handleConnect = async () => {
    if (!currentChannel || !user) return

    if (isVoiceConnected) {
      // Disconnect
      voiceCallRef.current?.stop()
      setIsVoiceConnected(false)

      // Remove from voice room
      const { data: room } = await supabase
        .from('voice_rooms')
        .select('*')
        .eq('channel_id', currentChannel.id)
        .single()

      if (room) {
        const updatedParticipants = (room.participants as any[]).filter(
          (p) => p !== user.id
        )

        if (updatedParticipants.length === 0) {
          await supabase.from('voice_rooms').delete().eq('id', room.id)
        } else {
          await supabase
            .from('voice_rooms')
            .update({ participants: updatedParticipants })
            .eq('id', room.id)
        }
      }
    } else {
      // Connect
      const voiceCall = new VoiceCall({
        initiator: true,
        onSignal: async (data) => {
          // In a real app, send this signal via Supabase realtime or WebSocket
          console.log('Signal:', data)
        },
        onStream: (stream) => {
          if (audioRef.current) {
            audioRef.current.srcObject = stream
            audioRef.current.play()
          }
        },
        onError: (err) => {
          console.error('Voice call error:', err)
        },
        onClose: () => {
          setIsVoiceConnected(false)
        },
      })

      voiceCallRef.current = voiceCall
      await voiceCall.start()

      // Add to voice room
      const { data: room } = await supabase
        .from('voice_rooms')
        .select('*')
        .eq('channel_id', currentChannel.id)
        .single()

      if (room) {
        await supabase
          .from('voice_rooms')
          .update({
            participants: [...(room.participants as any[]), user.id],
          })
          .eq('id', room.id)
      } else {
        await supabase.from('voice_rooms').insert({
          channel_id: currentChannel.id,
          participants: [user.id],
        })
      }

      setIsVoiceConnected(true)
    }
  }

  const toggleMute = () => {
    const stream = voiceCallRef.current?.getLocalStream()
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0]
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled
        setIsMuted(!audioTrack.enabled)
      }
    }
  }

  if (!currentChannel || currentChannel.type !== 'voice') return null

  return (
    <div className="flex flex-col items-center justify-center p-4">
      <audio ref={audioRef} autoPlay />

      {/* Participants */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        {participants.map((participantId) => (
          <div
            key={participantId}
            className="w-24 h-24 bg-gray-600 rounded-full flex items-center justify-center"
          >
            <span className="text-white text-sm">User</span>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="flex gap-2">
        <button
          onClick={toggleMute}
          className={`p-4 rounded-full transition ${
            isMuted ? 'bg-red-600' : 'bg-gray-600'
          } hover:opacity-80`}
        >
          {isMuted ? <MicOff size={24} /> : <Mic size={24} />}
        </button>
        <button
          onClick={handleConnect}
          className={`p-4 rounded-full transition ${
            isVoiceConnected ? 'bg-red-600' : 'bg-green-600'
          } hover:opacity-80`}
        >
          <PhoneOff size={24} />
        </button>
      </div>
    </div>
  )
}
