# Tega — Your Collaborative Assistant

An AI-powered personal assistant chatbot built with React, TypeScript, and Tailwind CSS on the frontend, with a Vercel serverless function powering the backend that talks to Google's Gemini AI model.

## How it works
- The frontend (`src/`) is a simple chat interface.
- Every message you send goes to `/api/chat`, a serverless function (`api/chat.ts`) that securely calls the Gemini API using a secret key stored on the server — never exposed to the browser.
- Tega has a custom personality (see the `SYSTEM_PROMPT` in `api/chat.ts`): collaborative, warm, and direct.

## Getting a free API key
1. Go to [aistudio.google.com](https://aistudio.google.com)
2. Sign in with a Google account (no credit card needed)
3. Click **Get API Key → Create API Key**
4. Copy the key

The free tier is generous enough for a portfolio project/demo — no billing required.

## Running locally
1. `npm install`
2. Create a `.env` file (copy `.env.example`) and add your Gemini API key:
   ```
   GEMINI_API_KEY=your-key-here
   ```
3. `npm run dev` — note: the `/api` serverless function only works when deployed to Vercel or run via `vercel dev` (the Vercel CLI), not plain `vite dev`.

## Deploying
1. Push this repo to GitHub
2. Import it into Vercel
3. In Vercel project settings → **Environment Variables**, add `GEMINI_API_KEY` with your key
4. Deploy

## Roadmap (Phase 2)
- Supabase backend for persistent conversation history
- Real reminders with notifications
- User accounts so it's a personal assistant tied to you specifically
