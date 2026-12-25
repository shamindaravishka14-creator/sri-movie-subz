import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowDownToLine, CalendarDays, Clock3, Languages, Play, Star } from 'lucide-react';
import SiteHeader from '../../../components/SiteHeader';
import { getPublishedMovie } from '../../../lib/db';

const IMAGE_BASE = 'https://image.tmdb.org/t/p';

function LinkGroup({ title, icon: Icon, links, emptyText }) {
  return (
    <section className="download-panel">
      <div className="download-panel-head"><span className="download-icon"><Icon size={19} /></span><div><h2>{title}</h2><p>{links.length} {links.length === 1 ? 'link' : 'links'} available</p></div></div>
      {links.length ? <div className="download-list">{links.map((item, index) => <a className="download-row" href={item.url} target="_blank" rel="noopener noreferrer" key={`${item.url}-${index}`}><span className="download-row-main"><strong>{item.label}</strong><small>{[item.language, item.quality, item.note].filter(Boolean).join(' · ') || 'External download link'}</small></span><span className="download-action">Download <ArrowDownToLine size={16} /></span></a>)}</div> : <p className="download-empty">{emptyText}</p>}
    </section>
  );
}

export async function generateMetadata({ params }) {
  const { id } = await params;
  const movie = await getPublishedMovie(id);
  if (!movie) return { title: 'Movie not found — APLEX MOVIES' };
  return { title: `${movie.title} — APLEX MOVIES`, description: movie.overview?.slice(0, 155) || 'Movie downloads and subtitles.' };
}

export default async function MoviePage({ params }) {
  const { id } = await params;
  const movie = await getPublishedMovie(id);
  if (!movie) notFound();

  const tmdb = movie.tmdb_data || {};
  const backdrop = movie.backdrop_path ? `${IMAGE_BASE}/original${movie.backdrop_path}` : null;
  const poster = movie.poster_path ? `${IMAGE_BASE}/w500${movie.poster_path}` : null;
  const trailer = (tmdb.videos?.results || []).find((video) => video.site === 'YouTube' && video.type === 'Trailer' && video.key);
  const cast = (tmdb.credits?.cast || []).slice(0, 8);
  const releaseDateText = movie.release_date == null ? '' : String(movie.release_date);
  const releaseYear = releaseDateText ? releaseDateText.slice(0, 4) : '—';
  const money = (amount) => Number(amount || 0) > 0 ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount) : null;
  const companies = (tmdb.production_companies || []).map((company) => company.name).filter(Boolean);
  const countries = (tmdb.production_countries || []).map((country) => country.name).filter(Boolean);
  const languages = (tmdb.spoken_languages || []).map((language) => language.english_name || language.name).filter(Boolean);

  return (
    <main>
      <SiteHeader />
      <section className="detail-hero" style={backdrop ? { '--detail-image': `url("${backdrop}")` } : undefined}>
        <div className="page-width detail-hero-inner"><Link href="/" className="back-link"><ArrowLeft size={16} /> Back to collection</Link><div className="detail-topline">MOVIE DETAILS</div></div>
      </section>
      <div className="page-width detail-layout">
        <aside className="detail-poster">{poster ? <img src={poster} alt={`${movie.title} poster`} /> : <div className="poster-placeholder">NO POSTER</div>}<div className="poster-score"><Star size={15} fill="currentColor" /> {Number(movie.vote_average || 0).toFixed(1)} <span>/ 10</span></div></aside>
        <article className="detail-main">
          <span className="eyebrow">{(movie.genres || []).map((genre) => genre.name).join('  /  ') || 'FEATURED MOVIE'}</span>
          <h1>{movie.title}</h1>
          {movie.original_title && movie.original_title !== movie.title && <p className="original-title">{movie.original_title}</p>}
          {movie.tagline && <p className="movie-tagline">“{movie.tagline}”</p>}
          <div className="detail-facts"><span><CalendarDays size={15} /> {releaseYear}</span>{movie.runtime > 0 && <span><Clock3 size={15} /> {movie.runtime} min</span>}{movie.original_language && <span><Languages size={15} /> {movie.original_language.toUpperCase()}</span>}</div>
          <p className="detail-overview">{movie.overview || 'No overview is available for this title.'}</p>
          {cast.length > 0 && <div className="cast-block"><h3>Top cast</h3><div className="cast-list">{cast.map((person) => <span key={person.cast_id || person.credit_id}><b>{person.name}</b><small>{person.character}</small></span>)}</div></div>}
          {trailer && <a className="trailer-link" href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noreferrer"><Play size={15} fill="currentColor" /> Watch official trailer</a>}
        </article>
      </div>
      <div className="page-width resource-layout">
        <div className="resource-heading"><span className="eyebrow">GET YOUR COPY</span><h2>Downloads & subtitles</h2><p>Choose a link below to continue.</p></div>
        <div className="resource-grid"><LinkGroup title="Subtitles" icon={Languages} links={movie.subtitle_links || []} emptyText="Subtitles have not been added yet." /><LinkGroup title="Movie downloads" icon={ArrowDownToLine} links={movie.download_links || []} emptyText="Movie download links have not been added yet." /></div>
      </div>
      <footer className="site-footer"><div className="footer-inner"><div className="footer-brand">APLEX <b>MOVIES</b><span>Movies. Subtitles. Your choice.</span></div><div className="tmdb-credit">This product uses the <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB API</a> but is not endorsed or certified by TMDB.</div><div className="footer-copy">© {new Date().getFullYear()} APLEX MOVIES</div></div></footer>
    </main>
  );
}
