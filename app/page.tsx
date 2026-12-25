import Link from "next/link";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { getHomeData } from "@/lib/data";
import { imageUrl, mediaPath } from "@/lib/format";
import { MediaSection } from "@/components/media-section";

export const dynamic = "force-dynamic";
export default async function HomePage() {
  const data = await getHomeData();
  const hero = data.featured[0] || data.movies[0] || data.tv[0];
  return <>
    <section className="hero-banner" style={hero?.backdrop_path ? { backgroundImage: `linear-gradient(90deg,rgba(6,8,14,.98) 0%,rgba(6,8,14,.82) 48%,rgba(6,8,14,.28) 100%),url(${imageUrl(hero.backdrop_path,"w780")})` } : undefined}>
      <div className="hero-content"><span className="eyebrow"><Sparkles size={13}/> THE HOME OF MOVIES & SERIES</span><h1>{hero?.title || "Stories Worth Staying Up For."}</h1><p>{hero?.overview || "Explore movies, discover new series, find trailers and download subtitle links — all in one cinematic library."}</p><div className="hero-actions"><Link className="button button-primary" href={hero ? mediaPath(hero) : "/movies"}><Play size={16} fill="currentColor"/> {hero ? "Explore title" : "Explore movies"}</Link><Link className="button button-ghost" href="/movies">Browse catalogue <ArrowRight size={16}/></Link></div><div className="hero-meta"><span><i/> CURATED CINEMA</span><span>•</span><span>UPDATED LIBRARY</span></div></div>
      <div className="hero-mark">SMC<span>+</span></div>
    </section>
    {!hero && !data.movies.length && !data.tv.length ? <div className="setup-notice"><strong>Our catalogue is being prepared</strong><span>Please check back soon for the latest movies and TV shows.</span></div> : null}
    <div className="home-content"><MediaSection title="Trending Now" eyebrow="WHAT'S HOT" items={data.trending} href="/trending"/><MediaSection title="Latest Movies" eyebrow="FRESH FROM THE BIG SCREEN" items={data.movies} href="/movies"/><MediaSection title="Popular TV Shows" eyebrow="BINGE-WORTHY SERIES" items={data.tv} href="/tvshows"/></div>
  </>;
}
