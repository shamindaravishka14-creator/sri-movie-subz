import { NextRequest } from "next/server";
import { databaseReady, query } from "@/lib/db";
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
  const allowed: MediaType[] = ["movie", "tv", "season", "episode"];
  if (!id || !/^\\d+$/.test(id) || !rawType || !allowed.includes(rawType as MediaType) || !databaseReady()) {
    return new Response("Share link not found", { status: 404 });
  }

  const rows = await query<Media>(
    "SELECT * FROM media WHERE tmdb_id=$1 AND type=$2 AND status='published' LIMIT 1",
    [Number(id), rawType],
  );
  const media = rows[0];
  if (!media) return new Response("Share link not found", { status: 404 });

  // Fetch fresh title, synopsis and artwork from TMDB on the server.
  // WhatsApp reads these Open Graph tags directly; it does not run page JavaScript.
  let tmdb: TmdbShareDetails | null = null;
  if (rawType === "movie" || rawType === "tv") {
    try {
      tmdb = await tmdbFetch<TmdbShareDetails>(`/${rawType === "movie" ? "movie" : "tv"}/${id}`);
    } catch (error) {
      console.error("TMDB share metadata fetch failed:", error);
    }
  }

  const destination = `${SITE_URL}${mediaPath(media)}`;
  const tmdbTitle = tmdb?.title || tmdb?.name || media.title;
  const title = `${tmdbTitle} Sinhala Subtitles | SRI MOVIE CAFE`;
  const overview = tmdb?.overview || media.overview || `Download Sinhala subtitles for ${tmdbTitle} at SRI MOVIE CAFE.`;
  const description = overview.replace(/\\s+/g, " ").slice(0, 280);
  const tmdbPoster = tmdb?.poster_path ? `https://image.tmdb.org/t/p/w780${tmdb.poster_path}` : "";
  const localPoster = imageUrl(media.poster_path, "w780");
  const image = tmdbPoster || (localPoster.startsWith("http") ? localPoster : `${SITE_URL}${localPoster}`);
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
