# InstaVC - Discord Clone

A full-featured Discord clone built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Features

- **Authentication**: User registration and login with Supabase Auth
- **Servers**: Create and join servers
- **Text Channels**: Real-time messaging with Supabase Realtime
- **Voice Channels**: WebRTC-based voice chat
- **Screen Sharing**: Browser-based screen streaming
- **User Profiles**: Customizable display names, avatars, and status
- **Real-time Updates**: Live message updates using Supabase subscriptions

## Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS
- **Backend**: Supabase (Database, Auth, Realtime, Storage)
- **State Management**: Zustand
- **Voice/Video**: WebRTC via simple-peer
- **Deployment**: Render (Free Tier)

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- A Supabase account (free tier)

### 2. Install Dependencies

```bash
cd instavc
npm install
```

### 3. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to the SQL Editor in your Supabase dashboard
3. Run the schema from `supabase/schema.sql`
4. Create a storage bucket named `avatars` (optional, for custom avatars)
5. Get your project URL and anon key from Settings > API

### 4. Configure Environment Variables

Create a `.env.local` file in the root:

```bash
SUPABASE_CONNECTION_STRING=your_supabase_pooler_connection_string
SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

You can find the pooler connection string in your Supabase project settings under:
- Settings > Database > Connection String > Transaction Pooling (Connection String)
- The anon key is in Settings > API > anon/public key

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Render (Free Tier)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/instavc.git
git push -u origin main
```

### 2. Deploy to Render

1. Go to [render.com](https://render.com) and sign up
2. Click "New +" > "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: instavc
   - **Branch**: main
   - **Runtime**: Node
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
5. Add environment variables:
   - `SUPABASE_CONNECTION_STRING`: Your Supabase pooler connection string
   - `SUPABASE_ANON_KEY`: Your Supabase anon key
   - `NEXT_PUBLIC_APP_URL`: https://instavc.onrender.com
6. Click "Create Web Service"

Render will automatically deploy your app. The free tier includes:
- 512 MB RAM
- 0.1 CPU
- Shared CPU
- 750 hours/month

### 3. Update Supabase Settings

In your Supabase dashboard:
1. Go to Authentication > URL Configuration
2. Add your Render URL to Site URL and Redirect URLs
3. Example: `https://instavc.onrender.com`

## Free Tier Optimization

### Supabase Free Tier Limits
- 500 MB database storage
- 1 GB file storage
- 2 GB bandwidth/month
- 50,000 monthly active users

### Optimization Tips

1. **Database**: Use indexes (already included in schema)
2. **Storage**: Compress images before upload
3. **Realtime**: Limit subscriptions to active channels only
4. **Caching**: Use Zustand persist for client-side state
5. **Messages**: Consider implementing message pagination for large channels

### Render Free Tier Optimization

1. **Build Time**: Keep dependencies minimal
2. **Cold Starts**: Render spins down after 15 minutes of inactivity
3. **Memory**: The app is optimized for 512 MB RAM
4. **CPU**: Async operations prevent blocking

## Architecture

### Database Schema

- `profiles`: User profiles
- `servers`: Server information
- `server_members`: Server membership
- `channels`: Text and voice channels
- `messages`: Chat messages
- `message_attachments`: File attachments
- `voice_rooms`: Active voice sessions
- `dm_conversations`: Direct message conversations
- `dm_messages`: Direct messages
- `friends`: Friend relationships

### Real-time Features

- **Messages**: Postgres changes subscription on channels
- **Voice Rooms**: Postgres changes subscription for participant updates
- **Presence**: Supabase Auth session management

### Voice Chat

Uses WebRTC with simple-peer for peer-to-peer audio. For production:
- Add a signaling server (WebSocket)
- Implement STUN/TURN servers for NAT traversal
- Add SFU (Selective Forwarding Unit) for group calls

## Future Enhancements

- [ ] WebSocket signaling server for voice chat
- [ ] Video calling (camera)
- [ ] Message reactions
- [ ] Threaded replies
- [ ] File uploads
- [ ] Rich text editing
- [ ] Emoji picker
- [ ] Server invites
- [ ] Role-based permissions
- [ ] Message search
- [ ] Typing indicators
- [ ] Read receipts

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
