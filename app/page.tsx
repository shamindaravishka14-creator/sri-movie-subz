import { getHomeData } from "@/lib/data";
import { MediaSection } from "@/components/media-section";
import { HomeHeroSlider } from "@/components/home-hero-slider";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getHomeData();

  return (
    <main className="simple-home">
      {data.randomMovies.length > 0 ? <HomeHeroSlider movies={data.randomMovies} /> : null}


      <div className="simple-home-sections">
        <MediaSection title="Latest Movies" eyebrow="NEWLY ADDED" items={data.movies} href="/movies" fullPagePosters />
        <MediaSection title="Popular TV Shows" eyebrow="TV SERIES" items={data.tv} href="/tvshows" fullPagePosters />
      </div>
    </main>
  );
}
