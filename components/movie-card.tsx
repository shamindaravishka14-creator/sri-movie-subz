import Link from "next/link";
import { Star, Captions } from "lucide-react";
import { imageUrl, mediaPath, ratingOf, yearOf } from "@/lib/format";
import type { Media } from "@/lib/types";

export function MovieCard({ media, fullPageNavigation = false }: { media: Media; fullPageNavigation?: boolean }) {
  const language = String(media.metadata?.original_language || media.metadata?.language || "").trim().toUpperCase();
  const content = (
    <>
      <div className="poster-wrap">
        <img src={imageUrl(media.poster_path, "w342")} alt={`${media.title} poster`} loading="lazy"/>
        <span className="poster-rating"><Star size={12} fill="currentColor"/> {ratingOf(media)}</span>
        {language ? <span className="poster-language" title="Original language">{language}</span> : null}
        <span className="poster-hover-brand" aria-hidden="true"><img src="/api/site-assets/logo" alt=""/></span>
        {media.has_subtitles ? <span className="poster-subtitle-icon" title="Subtitles available"><Captions size={17}/></span> : null}
        {media.featured ? <span className="featured-tag">FEATURED</span> : null}
      </div>
      <div className="movie-card-info"><strong>{media.title}</strong><span>{yearOf(media)} <i>•</i> {media.type === "tv" ? "TV Series" : media.type === "movie" ? "Movie" : media.type}</span></div>
    </>
  );
  return fullPageNavigation ? <a href={mediaPath(media)} className="movie-card">{content}</a> : <Link href={mediaPath(media)} className="movie-card">{content}</Link>;
  );
}
