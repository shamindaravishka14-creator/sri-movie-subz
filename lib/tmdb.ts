import "server-only";
import { query } from "@/lib/db";
import { slugify } from "@/lib/format";
import type { MediaType, TmdbSearchResult } from "@/lib/types";

type TmdbDetails = {
  id: number;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  original_language?: string;
  overview?: string;
  tagline?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date?: string;
  first_air_date?: string;
  air_date?: string;
  runtime?: number;
  episode_run_time?: number[];
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  imdb_id?: string;
  genres?: { id: number; name: string }[];
  seasons?: { id: number; name: string; season_number: number; episode_count: number; air_date?: string; poster_path: string | null; overview?: string }[];
  credits?: { cast?: unknown[]; crew?: unknown[] };
  external_ids?: { imdb_id?: string };
  videos?: { results?: { key: string; site: string; type: string }[] };
};

function config() {
  const key = process.env.TMDB_API_KEY;
  const token = process.env.TMDB_API_READ_ACCESS_TOKEN;
  if (!key && !token) throw new Error("Set TMDB_API_KEY or TMDB_API_READ_ACCESS_TOKEN in your environment.");
  return { key, token, language: process.env.TMDB_LANGUAGE || "en-US" };
}

export async function tmdbFetch<T>(path: string, extra: Record<string, string | number> = {}): Promise<T> {
  const { key, token, language } = config();
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  url.searchParams.set("language", String(extra.language || language));
  if (key) url.searchParams.set("api_key", key);
  for (const [name, value] of Object.entries(extra)) if (name !== "language") url.searchParams.set(name, String(value));
  const response = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}`, accept: "application/json" } : { accept: "application/json" },
    next: { revalidate: 300 },
  });
  if (!response.ok) throw new Error(`TMDB returned ${response.status}. Check the API key and TMDB ID.`);
  return response.json() as Promise<T>;
}

export async function searchTmdb(type: "movie" | "tv", term: string) {
  const data = await tmdbFetch<{ results: TmdbSearchResult[]; total_results: number }>(`/search/${type}`, { query: term, include_adult: 0 });
  return data;
}

function dateValue(value?: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

async function upsertMedia(input: {
  type: MediaType; tmdbId: number; title: string; originalTitle?: string; overview?: string; tagline?: string;
  posterPath?: string | null; backdropPath?: string | null; releaseDate?: string; runtime?: number;
  voteAverage?: number; voteCount?: number; popularity?: number; imdbId?: string | null;
  parentId?: string | null; seasonNumber?: number | null; episodeNumber?: number | null; metadata?: unknown;
}) {
  const proposedSlug = `${slugify(input.title)}-${input.tmdbId}`;
  const rows = await query<{ id: string }>(
    `INSERT INTO media(type, tmdb_id, imdb_id, parent_id, slug, title, original_title, overview, tagline, poster_path, backdrop_path, release_date, runtime, vote_average, vote_count, popularity, season_number, episode_number, status, metadata, updated_at)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,'published',$19::jsonb,NOW())
     ON CONFLICT(type, tmdb_id) DO UPDATE SET imdb_id=EXCLUDED.imdb_id, parent_id=EXCLUDED.parent_id, title=EXCLUDED.title, original_title=EXCLUDED.original_title, overview=EXCLUDED.overview, tagline=EXCLUDED.tagline, poster_path=EXCLUDED.poster_path, backdrop_path=EXCLUDED.backdrop_path, release_date=EXCLUDED.release_date, runtime=EXCLUDED.runtime, vote_average=EXCLUDED.vote_average, vote_count=EXCLUDED.vote_count, popularity=EXCLUDED.popularity, season_number=EXCLUDED.season_number, episode_number=EXCLUDED.episode_number, metadata=EXCLUDED.metadata, updated_at=NOW()
     RETURNING id`,
    [input.type, input.tmdbId, input.imdbId || null, input.parentId || null, proposedSlug, input.title, input.originalTitle || null, input.overview || null, input.tagline || null, input.posterPath || null, input.backdropPath || null, dateValue(input.releaseDate), input.runtime || null, input.voteAverage || 0, input.voteCount || 0, input.popularity || 0, input.seasonNumber ?? null, input.episodeNumber ?? null, JSON.stringify(input.metadata || {})],
  );
  return rows[0].id;
}

async function translateOverviewToSinhala(overview?: string, localizedOverview?: string) {
  if (localizedOverview?.trim()) return localizedOverview.trim();
  if (!overview?.trim()) return "";
  try {
    const url = new URL("https://translate.googleapis.com/translate_a/single");
    url.searchParams.set("client", "gtx");
    url.searchParams.set("sl", "auto");
    url.searchParams.set("tl", "si");
    url.searchParams.set("dt", "t");
    url.searchParams.set("q", overview);
    const response = await fetch(url, { signal: AbortSignal.timeout(10000), cache: "no-store" });
    if (!response.ok) throw new Error("Translation service unavailable");
    const data = await response.json() as unknown;
    if (Array.isArray(data) && Array.isArray(data[0])) {
      const translated = (data[0] as unknown[]).map((part) =>
        Array.isArray(part) && typeof part[0] === "string" ? part[0] : ""
      ).join("").trim();
      if (translated) return translated;
    }
  } catch (error) {
    console.error("Sinhala overview translation failed:", error);
  }
  return localizedOverview?.trim() || overview;
}

export async function importTmdbContent(type: "movie" | "tv", tmdbId: number) {
  const details = await tmdbFetch<TmdbDetails>(`/${type === "movie" ? "movie" : "tv"}/${tmdbId}`, {
    append_to_response: "credits,external_ids,videos",
  });
  const originalTitle = details.title || details.name || `TMDB ${tmdbId}`;
  const year = (details.release_date || details.first_air_date || "").slice(0, 4);
  const title = type === "movie"
    ? `${originalTitle}${year ? ` (${year})` : ""} සිංහල උපසිරැසි`
    : originalTitle;
  let overview = details.overview || "";
  if (type === "movie") {
    try {
      const localized = await tmdbFetch<TmdbDetails>(`/movie/${tmdbId}`, { language: "si-LK" });
      overview = await translateOverviewToSinhala(overview, localized.overview);
    } catch {
      overview = await translateOverviewToSinhala(overview);
    }
  }
  const trailer = details.videos?.results?.find((video) => video.site === "YouTube" && video.type === "Trailer");
  const mediaId = await upsertMedia({
    type, tmdbId, title, originalTitle: details.original_title || details.original_name,
    overview, tagline: details.tagline, posterPath: details.poster_path,
    backdropPath: details.backdrop_path, releaseDate: details.release_date || details.first_air_date,
    runtime: details.runtime || details.episode_run_time?.[0], voteAverage: details.vote_average,
    voteCount: details.vote_count, popularity: details.popularity,
    imdbId: details.external_ids?.imdb_id || details.imdb_id,
    metadata: { original_language: details.original_language || null, genres: details.genres || [], cast: details.credits?.cast || [], crew: details.credits?.crew || [], seasons: details.seasons || [], trailerKey: trailer?.key || null },
  });
  if (trailer?.key) await query("UPDATE media SET trailer_key=$1 WHERE id=$2", [trailer.key, mediaId]);
  for (const genre of details.genres || []) {
    const slug = slugify(genre.name);
    const rows = await query<{ id: string }>(
      `INSERT INTO genres(tmdb_id,name,slug) VALUES($1,$2,$3) ON CONFLICT(tmdb_id) DO UPDATE SET name=EXCLUDED.name RETURNING id`,
      [genre.id, genre.name, slug],
    );
    await query("INSERT INTO media_genres(media_id,genre_id) VALUES($1,$2) ON CONFLICT DO NOTHING", [mediaId, rows[0].id]);
  }
  if (type === "tv" && details.seasons?.length) {
    for (const season of details.seasons) {
      await upsertMedia({
        type: "season", tmdbId: season.id, title: season.name || `Season ${season.season_number}`,
        overview: season.overview, posterPath: season.poster_path, releaseDate: season.air_date,
        parentId: mediaId, seasonNumber: season.season_number,
        metadata: { episodeCount: season.episode_count },
      });
    }
  }
  return { id: mediaId, title, type, tmdbId };
}

export async function backfillExistingMovies(offset = 0, batchSize = 5) {
  const rows = await query<{
    id: string; tmdb_id: number; title: string; original_title: string | null;
    overview: string | null; release_date: string | null;
  }>(
    `SELECT id, tmdb_id, title, original_title, overview, release_date
     FROM media WHERE type='movie' AND tmdb_id IS NOT NULL
     ORDER BY created_at ASC, id ASC LIMIT $1 OFFSET $2`,
    [batchSize, offset],
  );
  const totalRows = await query<{ count: string }>(
    "SELECT COUNT(*)::text AS count FROM media WHERE type='movie' AND tmdb_id IS NOT NULL",
  );
  let updated = 0;
  let failed = 0;
  for (const movie of rows) {
    try {
      const cleanTitle = movie.title
        .replace(/\s*\(\d{4}\)\s*සිංහල උපසිරැසි\s*$/, "")
        .trim();
      const year = movie.release_date?.slice(0, 4);
      const title = `${cleanTitle}${year ? ` (${year})` : ""} සිංහල උපසිරැසි`;
      let overview = movie.overview || "";
      if (overview && !/[\u0D80-\u0DFF]/.test(overview)) {
        try {
          const localized = await tmdbFetch<TmdbDetails>(`/movie/${movie.tmdb_id}`, { language: "si-LK" });
          overview = await translateOverviewToSinhala(overview, localized.overview);
        } catch {
          overview = await translateOverviewToSinhala(overview);
        }
      }
      await query(
        "UPDATE media SET title=$1, overview=$2, updated_at=NOW() WHERE id=$3",
        [title, overview || null, movie.id],
      );
      updated++;
    } catch (error) {
      console.error("Unable to update existing movie:", movie.tmdb_id, error);
      failed++;
    }
  }
  return {
    updated, failed, nextOffset: offset + rows.length,
    total: Number(totalRows[0]?.count || 0),
    done: rows.length < batchSize || offset + rows.length >= Number(totalRows[0]?.count || 0),
  };
}

export async function importTmdbSeason(tvId: number, seasonNumber: number, parentMediaId: string) {
  const season = await tmdbFetch<TmdbDetails & { episodes?: { id: number; name: string; overview?: string; still_path: string | null; air_date?: string; episode_number: number; vote_average?: number; runtime?: number }[] }>(`/tv/${tvId}/season/${seasonNumber}`);
  const seasonId = await upsertMedia({
    type: "season", tmdbId: season.id, title: season.name || `Season ${seasonNumber}`, parentId: parentMediaId,
    overview: season.overview, posterPath: season.poster_path, releaseDate: season.air_date, seasonNumber,
    metadata: { episodeCount: season.episodes?.length || 0 },
  });
  for (const episode of season.episodes || []) {
    await upsertMedia({
      type: "episode", tmdbId: episode.id, title: episode.name || `Episode ${episode.episode_number}`,
      overview: episode.overview, backdropPath: episode.still_path, releaseDate: episode.air_date,
      voteAverage: episode.vote_average, runtime: episode.runtime, parentId: seasonId,
      seasonNumber, episodeNumber: episode.episode_number, metadata: { tvTmdbId: tvId },
    });
  }
  return { seasonId, episodes: season.episodes?.length || 0 };
}
