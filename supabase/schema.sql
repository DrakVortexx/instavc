-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  status TEXT DEFAULT 'offline', -- online, idle, dnd, offline
  custom_status TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Servers
CREATE TABLE public.servers (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  icon_url TEXT,
  owner_id UUID REFERENCES public.profiles(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Server members
CREATE TABLE public.server_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  server_id UUID REFERENCES public.servers(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  role TEXT DEFAULT 'member', -- owner, admin, moderator, member
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(server_id, user_id)
);

-- Channels
CREATE TABLE public.channels (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  server_id UUID REFERENCES public.servers(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- text, voice
  category TEXT,
  position INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Messages
CREATE TABLE public.messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Message attachments (images, files)
CREATE TABLE public.message_attachments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  message_id UUID REFERENCES public.messages(id) ON DELETE CASCADE NOT NULL,
  url TEXT NOT NULL,
  name TEXT,
  type TEXT, -- image, video, file
  size INTEGER
);

-- Voice rooms (active voice sessions)
CREATE TABLE public.voice_rooms (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  channel_id UUID REFERENCES public.channels(id) ON DELETE CASCADE NOT NULL,
  participants JSONB DEFAULT '[]', -- Array of user IDs
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Direct messages (DMs)
CREATE TABLE public.dm_conversations (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user1_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  user2_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user1_id, user2_id)
);

-- DM messages
CREATE TABLE public.dm_messages (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  conversation_id UUID REFERENCES public.dm_conversations(id) ON DELETE CASCADE NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Friends
CREATE TABLE public.friends (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  friend_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending', -- pending, accepted, blocked
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, friend_id)
);

-- Create indexes for performance
CREATE INDEX idx_servers_owner ON public.servers(owner_id);
CREATE INDEX idx_server_members_server ON public.server_members(server_id);
CREATE INDEX idx_server_members_user ON public.server_members(user_id);
CREATE INDEX idx_channels_server ON public.channels(server_id);
CREATE INDEX idx_messages_channel ON public.messages(channel_id);
CREATE INDEX idx_messages_created ON public.messages(created_at DESC);
CREATE INDEX idx_voice_rooms_channel ON public.voice_rooms(channel_id);
CREATE INDEX idx_dm_conversations_users ON public.dm_conversations(user1_id, user2_id);
CREATE INDEX idx_friends_user ON public.friends(user_id);
CREATE INDEX idx_friends_friend ON public.friends(friend_id);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.servers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.server_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voice_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dm_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dm_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friends ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Profiles: Users can read all profiles, update only their own
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Servers: Members can view their servers
CREATE POLICY "Users can view servers they are members of"
  ON public.servers FOR SELECT USING (
    id IN (SELECT server_id FROM public.server_members WHERE user_id = auth.uid())
  );
CREATE POLICY "Users can insert servers they own"
  ON public.servers FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owners can update their servers"
  ON public.servers FOR UPDATE USING (owner_id = auth.uid());
CREATE POLICY "Owners can delete their servers"
  ON public.servers FOR DELETE USING (owner_id = auth.uid());

-- Server members: Users can view members of servers they're in
CREATE POLICY "Users can view server members"
  ON public.server_members FOR SELECT USING (
    server_id IN (SELECT server_id FROM public.server_members WHERE user_id = auth.uid())
  );
CREATE POLICY "Users can insert themselves as members"
  ON public.server_members FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can delete themselves as members"
  ON public.server_members FOR DELETE USING (user_id = auth.uid());

-- Channels: Members can view channels in their servers
CREATE POLICY "Users can view channels in their servers"
  ON public.channels FOR SELECT USING (
    server_id IN (SELECT server_id FROM public.server_members WHERE user_id = auth.uid())
  );
CREATE POLICY "Server owners can create channels"
  ON public.channels FOR INSERT WITH CHECK (
    owner_id IN (SELECT owner_id FROM public.servers WHERE id = server_id)
  );

-- Messages: Members can view messages in channels they have access to
CREATE POLICY "Users can view messages in their channels"
  ON public.messages FOR SELECT USING (
    channel_id IN (
      SELECT id FROM public.channels 
      WHERE server_id IN (SELECT server_id FROM public.server_members WHERE user_id = auth.uid())
    )
  );
CREATE POLICY "Members can insert messages"
  ON public.messages FOR INSERT WITH CHECK (
    channel_id IN (
      SELECT id FROM public.channels 
      WHERE server_id IN (SELECT server_id FROM public.server_members WHERE user_id = auth.uid())
    ) AND user_id = auth.uid()
  );
CREATE POLICY "Users can update their own messages"
  ON public.messages FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete their own messages"
  ON public.messages FOR DELETE USING (user_id = auth.uid());

-- Message attachments: Same as messages
CREATE POLICY "Users can view attachments in their messages"
  ON public.message_attachments FOR SELECT USING (
    message_id IN (
      SELECT id FROM public.messages WHERE user_id = auth.uid()
    )
  );
CREATE POLICY "Users can insert attachments to their messages"
  ON public.message_attachments FOR INSERT WITH CHECK (
    message_id IN (
      SELECT id FROM public.messages WHERE user_id = auth.uid()
    )
  );

-- Voice rooms: Members can view voice rooms in their servers
CREATE POLICY "Users can view voice rooms in their servers"
  ON public.voice_rooms FOR SELECT USING (
    channel_id IN (
      SELECT id FROM public.channels 
      WHERE server_id IN (SELECT server_id FROM public.server_members WHERE user_id = auth.uid())
    )
  );
CREATE POLICY "Members can insert voice rooms"
  ON public.voice_rooms FOR INSERT WITH CHECK (
    channel_id IN (
      SELECT id FROM public.channels 
      WHERE server_id IN (SELECT server_id FROM public.server_members WHERE user_id = auth.uid())
    )
  );
CREATE POLICY "Members can update voice rooms"
  ON public.voice_rooms FOR UPDATE USING (
    channel_id IN (
      SELECT id FROM public.channels 
      WHERE server_id IN (SELECT server_id FROM public.server_members WHERE user_id = auth.uid())
    )
  );

-- DM conversations: Users can view their own conversations
CREATE POLICY "Users can view their DM conversations"
  ON public.dm_conversations FOR SELECT USING (
    user1_id = auth.uid() OR user2_id = auth.uid()
  );
CREATE POLICY "Users can create DM conversations"
  ON public.dm_conversations FOR INSERT WITH CHECK (
    user1_id = auth.uid() OR user2_id = auth.uid()
  );

-- DM messages: Users can view messages in their conversations
CREATE POLICY "Users can view their DM messages"
  ON public.dm_messages FOR SELECT USING (
    conversation_id IN (
      SELECT id FROM public.dm_conversations 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    )
  );
CREATE POLICY "Users can send DM messages"
  ON public.dm_messages FOR INSERT WITH CHECK (
    conversation_id IN (
      SELECT id FROM public.dm_conversations 
      WHERE user1_id = auth.uid() OR user2_id = auth.uid()
    ) AND sender_id = auth.uid()
  );

-- Friends: Users can view their friends
CREATE POLICY "Users can view their friends"
  ON public.friends FOR SELECT USING (
    user_id = auth.uid() OR friend_id = auth.uid()
  );
CREATE POLICY "Users can create friend requests"
  ON public.friends FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update their friend relationships"
  ON public.friends FOR UPDATE USING (
    user_id = auth.uid() OR friend_id = auth.uid()
  );
CREATE POLICY "Users can delete their friend relationships"
  ON public.friends FOR DELETE USING (
    user_id = auth.uid() OR friend_id = auth.uid()
  );

-- Function to handle new user registration
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1))
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_servers_updated_at BEFORE UPDATE ON public.servers
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
