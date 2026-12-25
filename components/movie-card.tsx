import Link from "next/link";
import { Star } from "lucide-react";
import { imageUrl, mediaPath, ratingOf, yearOf } from "@/lib/format";
import type { Media } from "@/lib/types";

export function MovieCard({ media }: { media: Media }) {
  return (
    <Link href={mediaPath(media)} className="movie-card">
      <div className="poster-wrap"><img src={imageUrl(media.poster_path, "w342")} alt={`${media.title} poster`} loading="lazy"/><span className="poster-rating"><Star size={12} fill="currentColor"/> {ratingOf(media)}</span>{media.featured ? <span className="featured-tag">FEATURED</span> : null}</div>
      <div className="movie-card-info"><strong>{media.title}</strong><span>{yearOf(media)} <i>•</i> {media.type === "tv" ? "TV Series" : media.type === "movie" ? "Movie" : media.type}</span></div>
    </Link>
  );
}
