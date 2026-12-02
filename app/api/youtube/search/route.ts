import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'YouTube research needs a YOUTUBE_API_KEY. Enable YouTube Data API v3 in Google Cloud, then add the key in Vercel Environment Variables.' }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const query = (searchParams.get('q') || '').trim().slice(0, 100);
  if (query.length < 2) return NextResponse.json({ error: 'Enter a topic or niche (at least 2 characters).' }, { status: 400 });

  try {
    const endpoint = new URL('https://www.googleapis.com/youtube/v3/search');
    endpoint.search = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      maxResults: '8',
      order: 'relevance',
      safeSearch: 'moderate',
      q: query,
      key: apiKey,
    }).toString();
    const response = await fetch(endpoint, { cache: 'no-store' });
    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || 'YouTube search failed.';
      return NextResponse.json({ error: message }, { status: response.status });
    }
    const videos = (data.items || []).map((item: any) => ({
      id: item.id?.videoId,
      title: item.snippet?.title || 'Untitled video',
      channel: item.snippet?.channelTitle || 'YouTube channel',
      publishedAt: item.snippet?.publishedAt || '',
      description: item.snippet?.description || '',
      thumbnail: item.snippet?.thumbnails?.medium?.url || item.snippet?.thumbnails?.default?.url || '',
    })).filter((video: { id?: string }) => video.id);
    return NextResponse.json({ videos });
  } catch {
    return NextResponse.json({ error: 'Could not reach YouTube. Please try again.' }, { status: 500 });
  }
}
