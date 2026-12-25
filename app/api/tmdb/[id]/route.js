import { NextResponse } from 'next/server';
import { isAdmin } from '../../../../lib/auth';

export const runtime = 'nodejs';

export async function GET(_request, { params }) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });

  const { id } = await params;
  if (!/^\d{1,10}$/.test(String(id))) {
    return NextResponse.json({ error: 'Enter a valid TMDB movie ID.' }, { status: 400 });
  }

  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  const apiKey = process.env.TMDB_API_KEY;
  if (!token && !apiKey) {
    return NextResponse.json({ error: 'Add TMDB_API_KEY or TMDB_READ_ACCESS_TOKEN to your environment variables.' }, { status: 503 });
  }

  try {
    const url = new URL(`https://api.themoviedb.org/3/movie/${id}`);
    url.searchParams.set('append_to_response', 'credits,videos,images,release_dates');
    url.searchParams.set('language', 'en-US');
    if (!token) url.searchParams.set('api_key', apiKey);

    const tmdbResponse = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}`, accept: 'application/json' } : { accept: 'application/json' },
      cache: 'no-store'
    });
    const payload = await tmdbResponse.json();
    if (!tmdbResponse.ok) {
      const message = payload?.status_message || (tmdbResponse.status === 404 ? 'Movie ID not found on TMDB.' : 'TMDB request failed.');
      return NextResponse.json({ error: message }, { status: tmdbResponse.status === 404 ? 404 : 502 });
    }
    return NextResponse.json(payload, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[tmdb] Request failed:', error.message);
    return NextResponse.json({ error: 'Could not connect to TMDB. Please try again.' }, { status: 502 });
  }
}
