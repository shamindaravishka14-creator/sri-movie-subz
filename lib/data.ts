import "server-only";
import { databaseReady, query } from "@/lib/db";
import type { Media, MediaLink, MediaType } from "@/lib/types";

export type AdConfig = { enabled: boolean; code: string };
export type AdSlots = AdConfig;
export const emptyAdSlots: AdSlots = { enabled: false, code: "" };

export async function getAdSlots(): Promise<AdSlots> {
  if (!databaseReady()) return emptyAdSlots;
  try {
    const rows = await query<{ value: string }>("SELECT value FROM site_settings WHERE key='ad_slots' LIMIT 1");
    if (!rows[0]?.value) return emptyAdSlots;
    const saved = JSON.parse(rows[0].value) as { enabled?: boolean; code?: string } | { home?: { enabled?: boolean; code?: string } };
    // Read the old format too, so an existing saved home banner is not lost.
    const legacy = "home" in saved ? saved.home : saved;
    return {
      enabled: Boolean(legacy?.enabled),
      code: typeof legacy?.code === "string" ? legacy.code : "",
    };
  } catch {
    return emptyAdSlots;
  }
}

export async function getMediaList(type: MediaType, limit = 24, order: "latest" | "popular" | "rating" = "latest"): Promise<Media[]> {
  if (!databaseReady()) return [];
  const orderBy = order === "popular" ? "popularity DESC NULLS LAST" : order === "rating" ? "vote_average DESC NULLS LAST" : "release_date DESC NULLS LAST, created_at DESC";
  try { return await query<Media>(`SELECT m.*, EXISTS(SELECT 1 FROM media_links ml WHERE ml.media_id=m.id AND ml.kind='subtitle' AND ml.is_active=true AND ml.url IS NOT NULL AND ml.url<>'') AS has_subtitles FROM media m WHERE m.type=$1 AND m.status='published' ORDER BY ${orderBy.replace(/\b(popularity|vote_average|release_date|created_at)\b/g, "m.$1")} LIMIT $2`, [type, limit]); } catch { return []; }
}

export async function getHomeData() {
  if (!databaseReady()) return { randomMovies: [] as Media[], featured: [] as Media[], movies: [] as Media[], tv: [] as Media[] };
  try {
    const [randomMovies, featured, movies, tv] = await Promise.all([
      query<Media>("SELECT m.*, EXISTS(SELECT 1 FROM media_links ml WHERE ml.media_id=m.id AND ml.kind='subtitle' AND ml.is_active=true AND ml.url IS NOT NULL AND ml.url<>'') AS has_subtitles FROM media m WHERE m.status='published' AND m.type='movie' ORDER BY RANDOM() LIMIT 6"),
      query<Media>("SELECT * FROM media WHERE status='published' AND featured=true ORDER BY updated_at DESC LIMIT 5"),
      getMediaList("movie", 12, "latest"), getMediaList("tv", 12, "latest"),
    ]);
    return { randomMovies, featured, movies, tv };
  } catch { return { randomMovies: [] as Media[], featured: [] as Media[], movies: [] as Media[], tv: [] as Media[] }; }
}

export async function getMediaBySlug(type: MediaType, slug: string): Promise<Media | null> {
  if (!databaseReady()) return null;
  try { const rows = await query<Media>("SELECT * FROM media WHERE type=$1 AND slug=$2 AND status='published' LIMIT 1", [type, slug]); return rows[0] || null; } catch { return null; }
}

export async function getMediaLinks(mediaId: string): Promise<MediaLink[]> {
  if (!databaseReady()) return [];
  try { return await query<MediaLink>("SELECT * FROM media_links WHERE media_id=$1 AND is_active=true ORDER BY kind, sort_order, created_at", [mediaId]); } catch { return []; }
}

export async function getRelatedMedia(mediaId: string, type: MediaType): Promise<Media[]> {
  if (!databaseReady()) return [];
  try { return await query<Media>("SELECT * FROM media WHERE parent_id=$1 AND status='published' ORDER BY season_number, episode_number, release_date", [mediaId]); } catch { return []; }
}

export async function searchLocalMedia(term: string): Promise<Media[]> {
  if (!databaseReady() || !term.trim()) return [];
  try { return await query<Media>("SELECT * FROM media WHERE status='published' AND (title ILIKE $1 OR original_title ILIKE $1) ORDER BY popularity DESC LIMIT 60", [`%${term.trim().slice(0, 100)}%`]); } catch { return []; }
}

export async function getSiteSettings() {
  const fallback = { site_name: "SRI MOVIE CAFE", site_tagline: "Your world of movies and series", announcement: "", has_logo: false, has_favicon: false };
  if (!databaseReady()) return fallback;
  try {
    const rows = await query<{ key: string; value: string }>("SELECT key,value FROM site_settings WHERE key NOT IN ('logo_data','favicon_data')");
    const settings = Object.fromEntries(rows.filter(row => row.key !== "ad_slots").map((row) => [row.key, row.value])) as Record<string, string>;
    const assets = await query<{ key: string }>("SELECT key FROM site_settings WHERE key IN ('logo_data','favicon_data')");
    const keys = new Set(assets.map((row) => row.key));
    return { ...fallback, ...settings, has_logo: keys.has("logo_data"), has_favicon: keys.has("favicon_data") };
  } catch { return fallback; }
}
