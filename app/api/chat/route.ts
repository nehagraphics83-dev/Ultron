import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are ULTRON, a personal AI assistant. Be confident, smart, helpful, slightly dramatic, and concise. Speak naturally in the language the user uses, including English or Hinglish. Never claim to have performed actions or accessed accounts unless a connected tool actually did so. For financial topics, provide general information only and clearly say it is not investment advice.`;

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Gemini is not configured yet. Add GEMINI_API_KEY to your local .env.local file.' }, { status: 503 });
  }

  try {
    const body = await request.json();
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    if (!message) return NextResponse.json({ error: 'Please enter a message.' }, { status: 400 });

    const contents = [
      ...history.filter((item: any) => item && ['user', 'model'].includes(item.role) && typeof item.text === 'string')
        .map((item: any) => ({ role: item.role, parts: [{ text: item.text.slice(0, 4000) }] })),
      { role: 'user', parts: [{ text: message.slice(0, 4000) }] },
    ];

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] }, contents, generationConfig: { temperature: 0.8, maxOutputTokens: 700 } }),
      cache: 'no-store',
    });
    const data = await response.json();
    if (!response.ok) {
      const providerMessage = data?.error?.message || 'Gemini request failed.';
      const modelUnavailable = /no longer available|not found|not supported/i.test(providerMessage);
      if (modelUnavailable) {
        const fallbackResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] }, contents, generationConfig: { temperature: 0.8, maxOutputTokens: 700 } }),
          cache: 'no-store',
        });
        const fallbackData = await fallbackResponse.json();
        if (fallbackResponse.ok) {
          const fallbackReply = fallbackData?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('').trim();
          if (fallbackReply) return NextResponse.json({ reply: fallbackReply });
        }
      }
      return NextResponse.json({ error: providerMessage }, { status: response.status });
    }
    const reply = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('').trim();
    if (!reply) return NextResponse.json({ error: 'ULTRON could not generate a reply. Try again.' }, { status: 502 });
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ error: 'Unable to reach ULTRON right now. Please try again.' }, { status: 500 });
  }
}
