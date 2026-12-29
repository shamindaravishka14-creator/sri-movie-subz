"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Play, Star, Captions } from "lucide-react";
import type { Media } from "@/lib/types";
import { imageUrl, mediaPath } from "@/lib/format";

export function HomeHeroSlider({ movies }: { movies: Media[] }) {
  const [active, setActive] = useState(0);
  const total = movies.length;
  useEffect(() => {
    if (total < 2) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % total), 5500);
    return () => window.clearInterval(timer);
  }, [total]);
  if (!total) return null;
  const movie = movies[active];
  const year = movie.release_date ? String(movie.release_date).slice(0, 4) : "";
  const rating = Number(movie.vote_average || 0);
  return (
    <section className="hero-slider" aria-label="Random movies">
      {movies.map((item, index) => <div key={item.id} className={"hero-slide-bg" + (index === active ? " is-active" : "")} style={{ backgroundImage: 'url("' + imageUrl(item.backdrop_path || item.poster_path, "original") + '")' }} />)}
      <div className="hero-slider-overlay" />
      <div className="hero-slider-content" key={movie.id}>
        <span className="hero-slider-kicker"><i /> SRI MOVIE CAFE <b>•</b> MOVIE SPOTLIGHT</span>
        <span className="hero-slider-label">DISCOVER YOUR NEXT MOVIE</span>
        <h1>{movie.title}</h1>
        <div className="hero-slider-meta">{year ? <span>{year}</span> : null}{rating > 0 ? <span className="hero-slider-rating"><Star size={13} fill="currentColor" /> {rating.toFixed(1)} / 10</span> : null}<span>{movie.has_subtitles ? <><Captions size={13}/> Subtitles available</> : "Sinhala Subtitles"}</span></div>
        {movie.overview ? <p>{movie.overview}</p> : <p>Find and download Sinhala subtitles for this movie.</p>}
        <div className="hero-slider-actions"><Link href={mediaPath(movie)}><Play size={15} fill="currentColor" /> FIND SUBTITLES</Link><Link className="hero-slider-secondary" href="/movies">BROWSE ALL MOVIES</Link></div>
      </div>
      {total > 1 ? <><div className="hero-slider-controls"><button type="button" aria-label="Previous movie" onClick={() => setActive((active - 1 + total) % total)}><ChevronLeft size={19} /></button><button type="button" aria-label="Next movie" onClick={() => setActive((active + 1) % total)}><ChevronRight size={19} /></button></div><div className="hero-slider-pagination"><span className="hero-slider-count">{String(active + 1).padStart(2, "0")} <i /> {String(total).padStart(2, "0")}</span><div>{movies.map((item, index) => <button key={item.id} type="button" aria-label={"Show " + item.title} aria-current={index === active} className={index === active ? "active" : ""} onClick={() => setActive(index)} />)}</div></div></> : null}
    </section>
  );
}
