"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Media } from "@/lib/types";
import { imageUrl, mediaPath } from "@/lib/format";

export function HomeHeroSlider({ movies }: { movies: Media[] }) {
  const slides = movies.slice(0, 10).filter((movie) => movie.poster_path || movie.backdrop_path);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) return null;

  return (
    <section className="hero-slider hero-slider-simple" aria-label="Featured movies and TV shows">
      <div className="hero-simple-viewport">
        <div className="hero-simple-track" style={{ transform: `translateX(-${active * 100}%)` }}>
          {slides.map((movie) => {
            const isTv = movie.type === "tv";
            const overview = movie.overview?.trim();
            const rawGenres = movie.metadata?.genres ?? movie.metadata?.genre_names ?? movie.metadata?.genres_names;
            const genres = Array.isArray(rawGenres)
              ? rawGenres.map((genre) => typeof genre === "string" ? genre : genre && typeof genre === "object" && "name" in genre ? String(genre.name) : "").filter(Boolean).slice(0, 3)
              : [];
            return (
              <Link className="hero-simple-slide" href={mediaPath(movie)} key={movie.id} aria-label={`Find subtitles for ${movie.title}`}>
                <img
                  src={imageUrl(movie.backdrop_path || movie.poster_path, "original")}
                  alt={movie.title}
                  fetchPriority="high"
                />
                <span className="hero-simple-shade" aria-hidden="true" />
                <span className={`hero-simple-type ${isTv ? "tv" : "movie"}`}>{isTv ? "TV SHOW" : "MOVIE"}</span>
                <span className="hero-simple-copy">
                  <span className="hero-simple-title">{movie.title}</span>
                  {genres.length > 0 ? (
                    <span className="hero-simple-genres">
                      {genres.map((genre) => <span key={genre}>{genre}</span>)}
                    </span>
                  ) : null}
                  {overview ? <span className="hero-simple-overview">{overview}</span> : null}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
      {slides.length > 1 ? (
        <div className="hero-simple-dots" aria-label="Choose slide">
          {slides.map((movie, index) => (
            <button
              key={movie.id}
              type="button"
              aria-label={`Show slide ${index + 1}: ${movie.title}`}
              aria-current={index === active ? "true" : undefined}
              className={index === active ? "is-active" : ""}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
