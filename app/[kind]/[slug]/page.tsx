import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Clock3, Play, Star, ArrowLeft, Captions, Download, ExternalLink } from "lucide-react";
import { getMediaBySlug, getMediaLinks, getRelatedMedia } from "@/lib/data";
import { imageUrl, mediaPath, safeExternalUrl, yearOf } from "@/lib/format";
import { readSession } from "@/lib/auth";
import { RatingForm } from "@/components/rating-form";
import { MovieCard } from "@/components/movie-card";
import type { MediaType } from "@/lib/types";

type Props={params:Promise<{kind:string;slug:string}>};
export const dynamic="force-dynamic";
function mediaType(kind:string):MediaType|null { if(kind==="movies"||kind==="movie")return "movie";if(kind==="tvshows"||kind==="tv")return "tv";if(kind==="seasons"||kind==="season")return "season";if(kind==="episodes"||kind==="episode")return "episode";return null; }
export default async function MediaDetailPage({params}:Props){
  const {kind,slug}=await params;const type=mediaType(kind);if(!type)return notFound();
  const media=await getMediaBySlug(type,slug);if(!media)return notFound();
  const [links,children]=await Promise.all([getMediaLinks(media.id),getRelatedMedia(media.id,type)]);
  const metadata=media.metadata||{};const genres=Array.isArray(metadata.genres)?metadata.genres as {name?:string}[]:[];const cast=Array.isArray(metadata.cast)?metadata.cast as {name?:string;character?:string}[]:[];
  const trailerKey=media.trailer_key||String(metadata.trailerKey||"");
  const subtitleLinks=links.filter(link=>link.kind==="subtitle"&&Boolean(safeExternalUrl(link.url)));
  const videoLinks=links.filter(link=>link.kind==="video"||link.kind==="trailer"||link.kind==="external");
  return <div className="detail-page">
    <div className="detail-backdrop" style={media.backdrop_path?{backgroundImage:`linear-gradient(90deg,rgba(8,10,16,.97),rgba(8,10,16,.76) 55%,rgba(8,10,16,.66)),url(${imageUrl(media.backdrop_path,"w780")})`}:undefined}/>
    <div className="detail-container"><Link href={type==="movie"?"/movies":type==="tv"?"/tvshows":"/"} className="back-link"><ArrowLeft size={15}/> Back to catalogue</Link>
      <div className="detail-main"><div className="detail-poster"><img src={imageUrl(media.poster_path,"w500")} alt={`${media.title} poster`}/></div><div className="detail-copy"><span className="eyebrow">{type==="movie"?"FEATURED FILM":type==="tv"?"ORIGINAL SERIES":type.toUpperCase()}</span><h1>{media.title}</h1>{media.tagline?<p className="detail-tagline">{media.tagline}</p>:null}<div className="detail-meta"><span><Star size={15} fill="currentColor"/> {Number(media.vote_average||0).toFixed(1)} TMDB</span>{Number(media.user_rating_count||0)>0?<span><Star size={14}/> {Number(media.user_rating_average).toFixed(1)} member rating</span>:null}<span><CalendarDays size={15}/>{yearOf(media)}</span>{media.runtime?<span><Clock3 size={15}/>{media.runtime} min</span>:null}<span>{type.toUpperCase()}</span></div>{genres.length?<div className="genre-list">{genres.map((g,i)=><span key={`${g.name}-${i}`}>{g.name}</span>)}</div>:null}<p className="detail-overview">{media.overview||"No synopsis is available for this title yet."}</p><div className="detail-actions"><RatingForm mediaId={media.id}/></div></div></div>
      {trailerKey?<section className="detail-subsection"><div className="section-heading"><h2>Official Trailer</h2></div><div className="trailer-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(trailerKey)}`} title={`${media.title} trailer`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen/></div></section>:null}
      {subtitleLinks.length?<section className="detail-subsection"><div className="section-heading"><h2><Captions size={19}/> Subtitles</h2></div><div className="download-list">{subtitleLinks.map(link=>{const url=safeExternalUrl(link.url);return url?<a className="download-item" href={url} key={link.id} target="_blank" rel="noopener noreferrer"><span><strong>{link.label}</strong><small>{[link.language,link.quality].filter(Boolean).join(" · ")||"Subtitle file"}</small></span><span className="download-cta">Download <Download size={14}/></span></a>:null;})}</div></section>:null}
      {videoLinks.length?<section className="detail-subsection"><div className="section-heading"><h2><Play size={19}/> Watch / Links</h2></div><div className="download-list">{videoLinks.map(link=>{const url=safeExternalUrl(link.url);return url?<a className="download-item" href={url} key={link.id} target="_blank" rel="noopener noreferrer"><span><strong>{link.label}</strong><small>{[link.server_name,link.quality].filter(Boolean).join(" · ")||link.kind}</small></span><span className="download-cta">Open <ExternalLink size={14}/></span></a>:null;})}</div></section>:null}
      {children.length?<section className="detail-subsection"><div className="section-heading"><h2>{type==="tv"?"Seasons & Episodes":type==="season"?"Episodes":"Related titles"}</h2></div><div className="movie-grid">{children.map(child=><MovieCard key={child.id} media={child}/>)}</div></section>:null}
      {cast.length?<section className="detail-subsection"><div className="section-heading"><h2>Cast</h2></div><div className="cast-grid">{cast.slice(0,12).map((person,i)=><div key={i}><strong>{person.name||"Cast member"}</strong><span>{person.character||""}</span></div>)}</div></section>:null}
    </div>
  </div>;
}
