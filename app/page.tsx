import Link from "next/link";
import { ArrowRight, ChevronRight, Star } from "lucide-react";
import { getHomeData } from "@/lib/data";
import { imageUrl, mediaPath } from "@/lib/format";
import { MediaSection } from "@/components/media-section";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getHomeData();
  const sliderMovies = (data.featured.length ? data.featured : data.movies).slice(0, 8);

  return (
    <main className="simple-home">
      {sliderMovies.length > 0 ? (
        <section className="home-movie-slider" aria-label="Featured movies">
          <div className="home-slider-heading">
            <div><span>DISCOVER</span><h2>Featured Movies</h2></div>
            <Link href="/movies">View all <ArrowRight size={14} /></Link>
          </div>
          <div className="home-slider-track">
            {sliderMovies.map((movie) => (
              <Link href={mediaPath(movie)} className="home-slider-card" key={movie.id}>
                <img src={imageUrl(movie.poster_path || movie.backdrop_path, "w342")} alt={movie.title} />
                <span className="home-slider-shade" />
                <span className="home-slider-info">
                  <strong>{movie.title}</strong>
                  <small>{typeof movie.release_date === "string" ? movie.release_date.slice(0, 4) : movie.release_date ? String(movie.release_date).slice(0, 4) : " "}{Number(movie.vote_average || 0) > 0 ? <> <i>·</i> <Star size={11} fill="currentColor" /> {Number(movie.vote_average).toFixed(1)}</> : null}</small>
                </span>
                <span className="home-slider-arrow"><ChevronRight size={16} /></span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="simple-welcome">
        <span className="simple-welcome-label">SRI MOVIE CAFE</span>
        <h1>Find Sinhala Subtitles <span>in one place</span></h1>
        <p>Search your favourite movies and TV shows, and download the subtitles you need.</p>
        <div className="simple-home-links">
          <Link href="/movies">Browse Movies <ArrowRight size={15} /></Link>
          <Link href="/tvshows">TV Shows <ArrowRight size={15} /></Link>
        </div>
      </section>

      <div className="simple-home-sections">
        <MediaSection title="Latest Movies" eyebrow="NEWLY ADDED" items={data.movies} href="/movies" />
        <MediaSection title="Popular TV Shows" eyebrow="TV SERIES" items={data.tv} href="/tvshows" />
      </div>
    </main>
  );
}
