import { NextRequest } from "next/server";
import { query } from "@/lib/db";
import { imageUrl, mediaPath } from "@/lib/format";
import { tmdbFetch } from "@/lib/tmdb";
import type { Media, MediaType } from "@/lib/types";

const SITE_URL = "https://srimoviesubz.vercel.app";

type TmdbShareDetails = {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
};

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const id = params.get("id");
  const rawType = params.get("type");
  const allowed: MediaType[] = ["movie", "tv"];
  if (!id || !/^\\d+$/.test(id) || !rawType || !allowed.includes(rawType as MediaType)) {
    return new Response("Invalid share link", { status: 400 });
  }

  // TMDB is the source of truth for preview content. Do not make preview
  // generation depend on a successful database lookup.
  let tmdb: TmdbShareDetails;
  try {
    tmdb = await tmdbFetch<TmdbShareDetails>(`/${rawType === "movie" ? "movie" : "tv"}/${id}`);
  } catch (error) {
    console.error("TMDB share metadata fetch failed:", error);
    return new Response("Movie details could not be loaded from TMDB", { status: 502 });
  }

  const tmdbTitle = tmdb.title || tmdb.name || `TMDB ${id}`;
  const title = `${tmdbTitle} Sinhala Subtitles | SRI MOVIE CAFE`;
  const description = (tmdb.overview || `Download Sinhala subtitles for ${tmdbTitle} at SRI MOVIE CAFE.`).replace(/\\s+/g, " ").slice(0, 280);
  const image = tmdb.poster_path
    ? `https://image.tmdb.org/t/p/w780${tmdb.poster_path}`
    : tmdb.backdrop_path
      ? `https://image.tmdb.org/t/p/w1280${tmdb.backdrop_path}`
      : `${SITE_URL}/og-image.png`;

  // Resolve the real detail-page URL when the database is available.
  let destination = rawType === "movie" ? `${SITE_URL}/movies` : `${SITE_URL}/tvshows`;
  try {
    const rows = await query<Media>(
      "SELECT * FROM media WHERE tmdb_id=$1 AND type=$2 AND status='published' LIMIT 1",
      [Number(id), rawType],
    );
    if (rows[0]) destination = `${SITE_URL}${mediaPath(rows[0])}`;
  } catch (error) {
    console.error("Could not resolve movie detail URL for share:", error);
  }

  const shareUrl = request.nextUrl.toString();
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><meta property="og:type" content="website"><meta property="og:site_name" content="SRI MOVIE CAFE"><meta property="og:url" content="${escapeHtml(shareUrl)}"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:image" content="${escapeHtml(image)}"><meta property="og:image:secure_url" content="${escapeHtml(image)}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="780"><meta property="og:image:height" content="1170"><meta property="og:image:alt" content="${escapeHtml(tmdbTitle)} poster"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}"><meta name="twitter:image" content="${escapeHtml(image)}"></head><body><p>Opening <a href="${escapeHtml(destination)}">${escapeHtml(tmdbTitle)}</a> — SRI MOVIE CAFE</p><script>window.location.replace(${JSON.stringify(destination)});</script></body></html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
