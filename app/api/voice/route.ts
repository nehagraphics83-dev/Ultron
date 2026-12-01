import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) return NextResponse.json({ error: 'ElevenLabs is not configured.' }, { status: 503 });

  try {
    const { text } = await request.json();
    if (typeof text !== 'string' || !text.trim()) return NextResponse.json({ error: 'Text is required.' }, { status: 400 });
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/stream`, {
      method: 'POST',
      headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text: text.slice(0, 2500), model_id: 'eleven_turbo_v2_5', voice_settings: { stability: 0.45, similarity_boost: 0.75 } }),
      cache: 'no-store',
    });
    if (!response.ok) return NextResponse.json({ error: 'ElevenLabs could not create audio.' }, { status: response.status });
    return new Response(response.body, { headers: { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Unable to create voice audio.' }, { status: 500 });
  }
}
