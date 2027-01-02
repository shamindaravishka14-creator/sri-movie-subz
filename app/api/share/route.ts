import { NextRequest } from "next/server";
import { databaseReady, query } from "@/lib/db";
import { imageUrl, mediaPath } from "@/lib/format";
import type { Media, MediaType } from "@/lib/types";

const SITE_URL = "https://srimoviesubz.vercel.app";

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const id = params.get("id");
  const rawType = params.get("type");
  const allowed: MediaType[] = ["movie", "tv", "season", "episode"];
  if (!id || !/^\d+$/.test(id) || !rawType || !allowed.includes(rawType as MediaType) || !databaseReady()) {
    return new Response("Share link not found", { status: 404 });
  }
  const rows = await query<Media>("SELECT * FROM media WHERE tmdb_id=$1 AND type=$2 AND status='published' LIMIT 1", [Number(id), rawType]);
  const media = rows[0];
  if (!media) return new Response("Share link not found", { status: 404 });

  const destination = \`${SITE_URL}${mediaPath(media)}\`;
  const title = \`${media.title} Sinhala Subtitles | SRI MOVIE CAFE\`;
  const description = (media.overview || \`Download Sinhala subtitles for ${media.title} at SRI MOVIE CAFE.\`).replace(/\s+/g, " ").slice(0, 280);
  const poster = imageUrl(media.poster_path, "w780");
  const image = poster.startsWith("http") ? poster : \`${SITE_URL}${poster}\`;
  const html = \`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><meta property="og:type" content="website"><meta property="og:site_name" content="SRI MOVIE CAFE"><meta property="og:url" content="${escapeHtml(request.url)}"><meta property="og:title" content="${escapeHtml(media.title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:image" content="${escapeHtml(image)}"><meta property="og:image:secure_url" content="${escapeHtml(image)}"><meta property="og:image:width" content="780"><meta property="og:image:height" content="1170"><meta property="og:image:alt" content="${escapeHtml(media.title)} poster"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(media.title)}"><meta name="twitter:description" content="${escapeHtml(description)}"><meta name="twitter:image" content="${escapeHtml(image)}"><meta http-equiv="refresh" content="0;url=${escapeHtml(destination)}"></head><body><p>Opening <a href="${escapeHtml(destination)}">${escapeHtml(media.title)}</a> — SRI MOVIE CAFE</p><script>window.location.replace(${JSON.stringify(destination)});</script></body></html>\`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400", "X-Content-Type-Options": "nosniff" } });
}