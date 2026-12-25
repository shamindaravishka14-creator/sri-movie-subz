import pg from 'pg';

const { Pool } = pg;

let pool;

export function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error('Database is not configured. Add DATABASE_URL in your environment variables.');
  }

  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_URL.includes('localhost') ? undefined : { rejectUnauthorized: true },
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000
    });
  }

  return pool;
}

export async function getPublishedMovies() {
  try {
    const { rows } = await getDb().query(
      `select id, tmdb_id, title, original_title, overview, poster_path, backdrop_path,
              release_date, vote_average, runtime, genres, original_language, tagline,
              subtitle_links, download_links, tmdb_data, created_at
       from public.movies where is_published = true order by created_at desc`
    );
    return rows;
  } catch (error) {
    console.error('[database] Could not load published movies:', error.message);
    return [];
  }
}

export async function getPublishedMovie(tmdbId) {
  try {
    const { rows } = await getDb().query(
      'select * from public.movies where tmdb_id = $1 and is_published = true limit 1',
      [Number(tmdbId)]
    );
    return rows[0] || null;
  } catch (error) {
    console.error('[database] Could not load movie:', error.message);
    return null;
  }
}
