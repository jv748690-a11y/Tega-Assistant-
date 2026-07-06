# Tega — Your Collaborative Assistant

An AI-powered personal assistant with persistent memory. Built with React, TypeScript, and Tailwind CSS on the frontend, a Vercel serverless function calling Google's Gemini AI model, and Supabase for authentication and conversation storage.

## Architecture
- **Frontend** (`src/`): chat interface + auth (sign in/sign up)
- **Backend** (`api/chat.ts`): Vercel serverless function that securely calls Gemini using a server-only secret key
- **Database** (Supabase): stores users (via Supabase Auth) and their conversation history, protected by Row Level Security so each user only ever sees their own messages

## Setup

### 1. Gemini API key (free)
1. Go to [aistudio.google.com](https://aistudio.google.com), sign in with Google
2. **Get API Key → Create API Key**

### 2. Supabase project (free)
1. Go to [supabase.com](https://supabase.com), create a new project
2. In the SQL Editor, run the contents of `supabase/schema.sql` — this creates the `messages` table and its security policies
3. Go to **Settings → API** and copy your **Project URL** and **anon public** key

### 3. Environment variables
Create a `.env` file (copy `.env.example`):
```
GEMINI_API_KEY=your-gemini-key
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 4. Run locally
```
npm install
npm run dev
```
Note: `/api/chat` (the Gemini call) only works when deployed to Vercel or run via `vercel dev`, not plain `vite dev`.

## Deploying
1. Push to GitHub
2. Import into Vercel
3. Add all three variables above under **Settings → Environments → Production**
4. Deploy

## Roadmap
- Real reminders with notifications
- Streaming responses
- Markdown rendering in messages
