import Link from "next/link";
import { ArrowDownToLine, ArrowRight, Clapperboard, Film, Play, Sparkles, Tv2 } from "lucide-react";
import { getHomeData } from "@/lib/data";
import { imageUrl, mediaPath } from "@/lib/format";
import { MediaSection } from "@/components/media-section";
import { MovieCard } from "@/components/movie-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getHomeData();
  const hero = data.featured[0] || data.movies[0] || data.tv[0];
  const spotlight = data.featured.filter((item) => item.id !== hero?.id).slice(0, 4);

  return (
    <div className="smc-home">
      <section
        className="smc-hero"
        style={hero?.backdrop_path ? { backgroundImage: `linear-gradient(90deg,rgba(5,7,12,.97) 0%,rgba(5,7,12,.82) 42%,rgba(5,7,12,.18) 100%),linear-gradient(0deg,#080a10 0%,transparent 34%),url(${imageUrl(hero.backdrop_path, "w780")})` } : undefined}
      >
        <div className="smc-hero-glow" />
        <div className="smc-hero-inner">
          <div className="smc-hero-copy">
            <span className="smc-kicker"><Sparkles size={13} /> YOUR NEXT MOVIE NIGHT STARTS HERE</span>
            <div className="smc-hero-label"><span /> EDITOR'S SPOTLIGHT</div>
            <h1>{hero?.title || "Find your next favourite film."}</h1>
            <p>{hero?.overview || "Discover movies and series, explore the latest releases and find the Sinhala subtitles you need — all in one place."}</p>
            <div className="smc-hero-actions">
              <Link className="smc-primary-btn" href={hero ? mediaPath(hero) : "/movies"}><ArrowDownToLine size={16} /> FIND SUBTITLES</Link>
              <Link className="smc-secondary-btn" href="/movies">EXPLORE MOVIES <ArrowRight size={15} /></Link>
            </div>
            <div className="smc-hero-foot"><span><i /> UPDATED LIBRARY</span><b>✦</b><span>MOVIES · SERIES · SUBTITLES</span></div>
          </div>
          {hero?.poster_path ? <Link href={mediaPath(hero)} className="smc-hero-poster" aria-label={`View ${hero.title}`}>
            <img src={imageUrl(hero.poster_path, "w500")} alt={hero.title} />
            <span className="smc-poster-caption"><Play size={13} fill="currentColor" /> EXPLORE TITLE</span>
          </Link> : <div className="smc-hero-emblem"><Film size={76} strokeWidth={1} /><span>SMC</span></div>}
        </div>
        <div className="smc-hero-index"><span>01</span><i /> <span>DISCOVER</span></div>
      </section>

      <main className="smc-home-body">
        <div className="smc-intro-line">
          <div><span className="smc-kicker">A BETTER WAY TO DISCOVER</span><h2>Stories worth watching.<br /><em>Subtitles worth finding.</em></h2></div>
          <p>From the latest releases to the films you missed, explore your next watch and get the subtitles in just a few clicks.</p>
        </div>

        {spotlight.length > 0 ? <section className="smc-spotlight">
          <div className="smc-section-top"><div><span className="smc-kicker">HANDPICKED FOR YOU</span><h2>In the spotlight</h2></div><span className="smc-section-count">0{spotlight.length} FEATURED TITLES</span></div>
          <div className="smc-spotlight-grid">{spotlight.map((item, index) => <Link href={mediaPath(item)} className="smc-spotlight-card" key={item.id}>
            <img src={imageUrl(item.backdrop_path || item.poster_path, "w500")} alt="" />
            <span className="smc-spotlight-shade" />
            <span className="smc-spotlight-number">0{index + 2}</span>
            <span className="smc-spotlight-title">{item.title}<small>{item.type === "tv" ? "TV SERIES" : "MOVIE"}</small></span>
            <ArrowRight className="smc-spotlight-arrow" size={17} />
          </Link>)}</div>
        </section> : null}

        <div className="smc-catalogue-heading"><div className="smc-catalogue-icon"><Clapperboard size={19} /></div><div><span className="smc-kicker">EXPLORE THE LIBRARY</span><h2>Find something to watch</h2></div></div>
        <MediaSection title="Latest Movies" eyebrow="FRESHLY ADDED TO THE LIBRARY" items={data.movies} href="/movies" />
        <MediaSection title="Popular TV Shows" eyebrow="SERIES EVERYONE IS TALKING ABOUT" items={data.tv} href="/tvshows" />
        <div className="smc-bottom-note"><div className="smc-bottom-icon"><Tv2 size={20} /></div><div><strong>Your next favourite is waiting.</strong><span>Browse the full collection and find the subtitles you came for.</span></div><Link href="/movies">BROWSE ALL <ArrowRight size={14} /></Link></div>
      </main>
    </div>
  );
}
