import "server-only";
import { databaseReady, query } from "@/lib/db";
import type { Media, MediaLink, MediaType } from "@/lib/types";

export async function getMediaList(type: MediaType, limit = 24, order: "latest" | "popular" | "rating" = "latest"): Promise<Media[]> {
  if (!databaseReady()) return [];
  const orderBy = order === "popular" ? "popularity DESC NULLS LAST" : order === "rating" ? "vote_average DESC NULLS LAST" : "release_date DESC NULLS LAST, created_at DESC";
  try { return await query<Media>(`SELECT * FROM media WHERE type=$1 AND status='published' ORDER BY ${orderBy} LIMIT $2`, [type, limit]); } catch { return []; }
}

export async function getHomeData() {
  if (!databaseReady()) return { featured: [] as Media[], movies: [] as Media[], tv: [] as Media[], trending: [] as Media[] };
  try {
    const [featured, movies, tv, trending] = await Promise.all([
      query<Media>("SELECT * FROM media WHERE status='published' AND featured=true ORDER BY updated_at DESC LIMIT 5"),
      getMediaList("movie", 12, "latest"), getMediaList("tv", 12, "latest"),
      getMediaList("movie", 12, "popular"),
    ]);
    return { featured, movies, tv, trending };
  } catch { return { featured: [] as Media[], movies: [] as Media[], tv: [] as Media[], trending: [] as Media[] }; }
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
  if (!databaseReady()) return { site_name: "SRI MOVIE CAFE", site_tagline: "Your world of movies and series", announcement: "" };
  try { const rows = await query<{ key: string; value: string }>("SELECT key,value FROM site_settings"); return Object.fromEntries(rows.map((row) => [row.key, row.value])) as { site_name: string; site_tagline: string; announcement: string }; } catch { return { site_name: "SRI MOVIE CAFE", site_tagline: "Your world of movies and series", announcement: "" }; }
}
