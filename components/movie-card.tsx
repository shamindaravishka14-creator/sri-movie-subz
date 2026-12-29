import Link from "next/link";
import { Star, Captions } from "lucide-react";
import { imageUrl, mediaPath, ratingOf, yearOf } from "@/lib/format";
import type { Media } from "@/lib/types";

export function MovieCard({ media }: { media: Media }) {
  const language = String(media.metadata?.original_language || media.metadata?.language || "").trim().toUpperCase();
  return (
    <Link href={mediaPath(media)} className="movie-card">
      <div className="poster-wrap">
        <img src={imageUrl(media.poster_path, "w342")} alt={`${media.title} poster`} loading="lazy"/>
        <span className="poster-rating"><Star size={12} fill="currentColor"/> {ratingOf(media)}</span>
        {language ? <span className="poster-language" title="Original language">{language}</span> : null}
        <span className="poster-hover-brand" aria-hidden="true"><img src="/sri-movie-cafe-logo.svg" alt=""/></span>
        {media.has_subtitles ? <span className="poster-subtitle-icon" title="Subtitles available"><Captions size={17}/></span> : null}
        {media.featured ? <span className="featured-tag">FEATURED</span> : null}
      </div>
      <div className="movie-card-info"><strong>{media.title}</strong><span>{yearOf(media)} <i>•</i> {media.type === "tv" ? "TV Series" : media.type === "movie" ? "Movie" : media.type}</span></div>
    </Link>
  );
}
