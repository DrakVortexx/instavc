import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  username: string
  display_name: string
  avatar_url: string | null
  status: string
  custom_status?: string
}

interface Server {
  id: string
  name: string
  icon_url: string | null
}

interface Channel {
  id: string
  name: string
  type: 'text' | 'voice'
  category: string | null
}

interface Message {
  id: string
  user_id: string
  content: string
  created_at: string
  user?: User
}

interface AppState {
  user: User | null
  setUser: (user: User | null) => void
  currentServer: Server | null
  setCurrentServer: (server: Server | null) => void
  currentChannel: Channel | null
  setCurrentChannel: (channel: Channel | null) => void
  servers: Server[]
  setServers: (servers: Server[]) => void
  channels: Channel[]
  setChannels: (channels: Channel[]) => void
  messages: Message[]
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  isVoiceConnected: boolean
  setIsVoiceConnected: (connected: boolean) => void
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      currentServer: null,
      setCurrentServer: (server) => set({ currentServer: server }),
      currentChannel: null,
      setCurrentChannel: (channel) => set({ currentChannel: channel }),
      servers: [],
      setServers: (servers) => set({ servers }),
      channels: [],
      setChannels: (channels) => set({ channels }),
      messages: [],
      setMessages: (messages) => set({ messages }),
      addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
      isVoiceConnected: false,
      setIsVoiceConnected: (connected) => set({ isVoiceConnected: connected }),
    }),
    {
      name: 'instavc-storage',
      partialize: (state) => ({
        user: state.user,
        currentServer: state.currentServer,
        currentChannel: state.currentChannel,
      }),
    }
  )
)
