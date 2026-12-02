# ULTRON

A personal AI and ethical creator-growth assistant built with Next.js and TypeScript. It includes a voice-enabled chat, editable browser-local memory, a Creator Studio for original YouTube Shorts/Instagram Reels ideas, and optional public YouTube video research.

## Run locally

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env.local` and add keys as needed:
   - `GEMINI_API_KEY` from Google AI Studio for chat and creator ideas.
   - `YOUTUBE_API_KEY` for YouTube public video research (enable YouTube Data API v3 in Google Cloud).
   - `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` for ElevenLabs speech (optional; browser voice fallback is used).
3. Install dependencies and start the dev server:

   ```bash
   npm install
   npm run dev
   ```

4. Open http://localhost:3000.

## Vercel deployment

Add the environment variables under **Project Settings → Environment Variables**, then redeploy. Never expose API keys with a `NEXT_PUBLIC_` prefix or commit real keys. The YouTube search integration uses the server-side YouTube Data API v3 key and only searches public videos. Restrict the key to YouTube Data API v3 and appropriate server/IP restrictions where available.

## Creator Studio

Open **Creator Studio** in the sidebar. Enter a niche/topic, then use **Research YouTube** for public search results or **Make a YouTube + Reels pack** for original hooks, short scripts, titles, captions, and hashtags. Ideas are suggestions—not promises of reach or virality. Instagram publishing/account analytics are not connected in this version; add official Meta OAuth/Graph API setup before enabling account access. Never share passwords or OTPs.

Chat and memories stay in the current browser's local storage. Microphone input uses the browser Web Speech API; support varies by browser/device. Use HTTPS for deployed microphone access. Verify important AI outputs.
