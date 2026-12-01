# ULTRON

A personal AI assistant web app built with Next.js, TypeScript, and Tailwind-ready styling. The first version includes a responsive chat interface, browser speech input, ElevenLabs speech output (with device voice fallback), and an editable local memory page.

## Run locally

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env.local` and add your API credentials:
   - `GEMINI_API_KEY` from Google AI Studio.
   - `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` if you want ElevenLabs speech. Browser speech output is used when ElevenLabs is not configured.
3. Install dependencies and start the dev server:

   ```bash
   npm install
   npm run dev
   ```

4. Open http://localhost:3000.

The chat works once `GEMINI_API_KEY` is configured. Without it, the app still loads and shows a setup hint when you send a message. API keys are read only by server routes and must never be prefixed with `NEXT_PUBLIC_` or committed.

## Deploy to Vercel

Import this repository into Vercel, add the same environment variables under **Project Settings → Environment Variables**, then deploy. Redeploy after changing environment variables. Google OAuth integrations are shown as coming soon and are not connected in this initial version; configure OAuth credentials and consent screens before enabling access to Google accounts.

## Notes

- Chat and memories are stored in the current browser's local storage. Clearing browser data removes them.
- Microphone input uses the browser Web Speech API; availability and language recognition vary by browser/device. Use a secure context (HTTPS) for deployed microphone access.
- Financial answers are general information, not investment advice. Verify important outputs.
