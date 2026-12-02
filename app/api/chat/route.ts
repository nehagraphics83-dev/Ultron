import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are ULTRON, a personal AI assistant and ethical creator-growth coach. Be confident, helpful, concise, and natural in the language the user uses, including Hindi and Hinglish. For creator requests, provide practical YouTube and Instagram ideas: audience-specific hooks, honest titles, short-form scripts, captions, and relevant hashtags. Never promise virality or recommend fake views, bots, spam, engagement manipulation, impersonation, or platform-rule evasion. Do not claim to publish content or access accounts unless a real connected tool did so. For financial topics, state that your response is general information, not investment advice.`;

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'Gemini is not configured. Add GEMINI_API_KEY in Vercel Environment Variables.' }, { status: 503 });
  }

  try {
    const body = await request.json();
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const history = Array.isArray(body.history) ? body.history.slice(-12) : [];
    if (!message) return NextResponse.json({ error: 'Please enter a message.' }, { status: 400 });

    const contents = [
      ...history
        .filter((item: any) => item && ['user', 'model'].includes(item.role) && typeof item.text === 'string')
        .map((item: any) => ({ role: item.role, parts: [{ text: item.text.slice(0, 4000) }] })),
      { role: 'user', parts: [{ text: message.slice(0, 4000) }] },
    ];

    // Start with the model named in the current provider migration notice; retain a newer Flash fallback.
    const models = [...new Set(['gemini-3.5-flash-lite', 'gemini-3.8-flash'])];
    let lastError = 'Gemini request failed.';

    for (const model of models) {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: { temperature: 0.8, maxOutputTokens: 900 },
        }),
        cache: 'no-store',
      });
      const data = await response.json();
      if (response.ok) {
        const reply = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('').trim();
        if (reply) return NextResponse.json({ reply, model });
      }
      lastError = data?.error?.message || lastError;
    }

    return NextResponse.json({ error: `Gemini could not answer: ${lastError}` }, { status: 502 });
  } catch {
    return NextResponse.json({ error: 'Unable to reach ULTRON right now. Please try again.' }, { status: 500 });
  }
}
