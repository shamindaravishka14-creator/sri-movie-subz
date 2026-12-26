import type { Media } from "@/lib/types";

export const TMDB_IMAGE = "https://image.tmdb.org/t/p/";

export function imageUrl(path: string | null | undefined, size: "w185" | "w342" | "w500" | "w780" | "original" = "w500") {
  return path ? `${TMDB_IMAGE}${size}${path}` : "/placeholder-poster.svg";
}

export function slugify(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "title";
}

export function yearOf(media: Pick<Media, "release_date">) {
  return media.release_date ? new Date(media.release_date).getFullYear() : "—";
}

export function ratingOf(media: Pick<Media, "vote_average">) {
  const score = Number(media.vote_average || 0);
  return score > 0 ? score.toFixed(1) : "NR";
}

export function mediaPath(media: Pick<Media, "type" | "slug">) {
  const base = media.type === "movie" ? "movies" : media.type === "tv" ? "tvshows" : media.type === "season" ? "seasons" : "episodes";
  return `/${base}/${media.slug}`;
}

export function safeExternalUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}
