# InstaVC - Discord Clone

A full-featured Discord clone built with Next.js, TypeScript, Tailwind CSS, and PostgreSQL.

## Features

- **Authentication**: User registration and login with JWT
- **Servers**: Create and join servers
- **Text Channels**: Messaging with REST API
- **User Profiles**: Customizable display names, avatars, and status
- **Simple Setup**: Only requires a DATABASE_URL

## Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS
- **Backend**: PostgreSQL with Node.js (pg)
- **Authentication**: JWT with bcryptjs
- **State Management**: Zustand
- **Deployment**: Render (Free Tier)

## Setup Instructions

### 1. Prerequisites

- Node.js 18+ installed
- A PostgreSQL database (can use Supabase, Neon, Railway, etc.)

### 2. Install Dependencies

```bash
cd instavc
npm install
```

### 3. Set Up Database

1. Get your PostgreSQL database connection string (DATABASE_URL)
2. Run the schema from `schema.sql` in your database
3. Generate a random JWT_SECRET for authentication

### 4. Configure Environment Variables

Create a `.env.local` file in the root:

```bash
DATABASE_URL=your_database_url
JWT_SECRET=your_random_secret_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Example DATABASE_URL format:
```
postgresql://username:password@host:port/database
```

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
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `JWT_SECRET`: A random secret key for JWT signing
   - `NEXT_PUBLIC_APP_URL`: https://instavc.onrender.com
6. Click "Create Web Service"

Render will automatically deploy your app. The free tier includes:
- 512 MB RAM
- 0.1 CPU
- Shared CPU
- 750 hours/month

### 3. Set Up Database on Render

You can use Render's PostgreSQL (free tier) or an external database like Supabase:

**Option 1: Render PostgreSQL**
1. Create a PostgreSQL database on Render
2. Copy the Internal Database URL
3. Use it as DATABASE_URL
4. Run the schema.sql in the database

**Option 2: External Database (Supabase, Neon, etc.)**
1. Create a database on your preferred service
2. Get the connection string
3. Use it as DATABASE_URL
4. Run the schema.sql in the database

## Free Tier Optimization

### Render Free Tier Optimization

1. **Build Time**: Keep dependencies minimal
2. **Cold Starts**: Render spins down after 15 minutes of inactivity
3. **Memory**: The app is optimized for 512 MB RAM
4. **CPU**: Async operations prevent blocking

### Database Optimization

1. **Indexes**: Included in schema for performance
2. **Connection Pooling**: pg library handles pooling
3. **Queries**: Optimized with proper indexes

## Architecture

### Database Schema

- `users`: User accounts with passwords
- `servers`: Server information
- `server_members`: Server membership
- `channels`: Text and voice channels
- `messages`: Chat messages
- `voice_rooms`: Active voice sessions
- `dm_conversations`: Direct message conversations
- `dm_messages`: Direct messages
- `friends`: Friend relationships

### API Routes

- `POST /api/auth/register`: User registration
- `POST /api/auth/login`: User login
- `GET /api/servers`: Get user's servers
- `POST /api/servers`: Create a server
- `GET /api/servers/[id]/channels`: Get server channels
- `GET /api/channels/[id]/messages`: Get channel messages
- `POST /api/channels/[id]/messages`: Send a message

### Authentication

Uses JWT (JSON Web Tokens) for authentication:
- Passwords are hashed with bcryptjs
- Tokens are signed with JWT_SECRET
- Tokens are stored in localStorage and cookies
- Middleware validates tokens on protected routes

## Future Enhancements

- [ ] Real-time messaging with WebSockets
- [ ] Voice chat with WebRTC
- [ ] Screen sharing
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
