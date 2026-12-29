import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getHomeData } from "@/lib/data";
import { MediaSection } from "@/components/media-section";
import { HomeHeroSlider } from "@/components/home-hero-slider";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getHomeData();

  return (
    <main className="simple-home">
      {data.randomMovies.length > 0 ? <HomeHeroSlider movies={data.randomMovies} /> : null}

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
        <MediaSection title="Latest Movies" eyebrow="NEWLY ADDED" items={data.movies} href="/movies" fullPagePosters />
        <MediaSection title="Popular TV Shows" eyebrow="TV SERIES" items={data.tv} href="/tvshows" fullPagePosters />
      </div>
    </main>
  );
}
