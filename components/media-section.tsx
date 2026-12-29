import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MovieCard } from "@/components/movie-card";
import type { Media } from "@/lib/types";
import type { AdConfig } from "@/components/ad-slot";

export function MediaSection({ title, eyebrow, items, href, posterAd }: { title: string; eyebrow?: string; items: Media[]; href?: string; posterAd?: AdConfig }) {
  return <section className="media-section"><div className="section-heading"><div>{eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}<h2>{title}</h2></div>{href ? <Link href={href} className="view-all">View all <ArrowRight size={15}/></Link> : null}</div>{items.length ? <div className="movie-grid">{items.map((media) => <MovieCard key={media.id} media={media} posterAd={posterAd}/>)}</div> : <div className="empty-state">No titles here yet. Add movies or TV shows from the admin panel.</div>}</section>;
}
