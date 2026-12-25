import { NextResponse } from 'next/server';
import { isAdmin } from '../../../../lib/auth';
import { getDb } from '../../../../lib/db';
import { makeMovieRecord, validateLinks } from '../../../../lib/movies';

export const runtime = 'nodejs';

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  try {
    const { rows } = await getDb().query('select * from public.movies order by updated_at desc');
    return NextResponse.json({ movies: rows }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[admin] Movie list failed:', error.message);
    return NextResponse.json({ error: 'Could not load movies. Check your Neon DATABASE_URL and database schema.' }, { status: 500 });
  }
}

export async function POST(request) {
  if (!(await isAdmin())) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  try {
    const body = await request.json();
    const tmdbData = body?.tmdbData;
    if (!tmdbData || !Number.isInteger(Number(tmdbData.id)) || Number(tmdbData.id) <= 0 || !tmdbData.title) {
      return NextResponse.json({ error: 'Load a valid movie from TMDB before saving.' }, { status: 400 });
    }
    if (typeof body.isPublished !== 'boolean') {
      return NextResponse.json({ error: 'Choose whether this movie should be published.' }, { status: 400 });
    }

    const subtitleResult = validateLinks(body.subtitleLinks || [], 'Subtitle links');
    const downloadResult = validateLinks(body.downloadLinks || [], 'Movie download links');
    if (subtitleResult.error) return NextResponse.json({ error: subtitleResult.error }, { status: 400 });
    if (downloadResult.error) return NextResponse.json({ error: downloadResult.error }, { status: 400 });

    const record = makeMovieRecord(tmdbData, subtitleResult.data, downloadResult.data, body.isPublished);
    const { rows } = await getDb().query(
      `insert into public.movies (
        tmdb_id, title, original_title, overview, poster_path, backdrop_path, release_date,
        vote_average, runtime, genres, original_language, tagline, subtitle_links,
        download_links, tmdb_data, is_published, updated_at
      ) values (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, $11, $12,
        $13::jsonb, $14::jsonb, $15::jsonb, $16, now()
      )
      on conflict (tmdb_id) do update set
        title = excluded.title, original_title = excluded.original_title,
        overview = excluded.overview, poster_path = excluded.poster_path,
        backdrop_path = excluded.backdrop_path, release_date = excluded.release_date,
        vote_average = excluded.vote_average, runtime = excluded.runtime,
        genres = excluded.genres, original_language = excluded.original_language,
        tagline = excluded.tagline, subtitle_links = excluded.subtitle_links,
        download_links = excluded.download_links, tmdb_data = excluded.tmdb_data,
        is_published = excluded.is_published, updated_at = now()
      returning *`,
      [record.tmdb_id, record.title, record.original_title, record.overview,
       record.poster_path, record.backdrop_path, record.release_date || null,
       record.vote_average, record.runtime, JSON.stringify(record.genres),
       record.original_language, record.tagline, JSON.stringify(record.subtitle_links),
       JSON.stringify(record.download_links), JSON.stringify(record.tmdb_data), record.is_published]
    );
    return NextResponse.json({ ok: true, movie: rows[0] });
  } catch (error) {
    console.error('[admin] Movie save failed:', error.message);
    return NextResponse.json({ error: 'Could not save movie. Check the Neon database setup.' }, { status: 500 });
  }
}
