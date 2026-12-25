import Link from 'next/link';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import MovieGrid from '../components/MovieGrid';
import { getPublishedMovies } from '../lib/db';

const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const movies = await getPublishedMovies();
  const featured = movies[0];
  const backdrop = featured?.backdrop_path ? `${IMAGE_BASE}/original${featured.backdrop_path}` : null;

  return (
    <main>
      <SiteHeader />
      <section className={`hero ${backdrop ? 'has-backdrop' : ''}`} style={backdrop ? { '--hero-image': `url("${backdrop}")` } : undefined}>
        <div className="hero-content page-width">
          <span className="hero-kicker"><Sparkles size={15} /> YOUR MOVIE & SUBTITLE DESTINATION</span>
          <h1>Stories worth<br /><em>downloading.</em></h1>
          <p>Discover movies, find subtitles, and get your downloads — all in one place.</p>
          <div className="hero-actions"><Link href="#catalog" className="button button-primary">Explore collection <ArrowRight size={17} /></Link>{featured && <Link href={`/movies/${featured.tmdb_id}`} className="button button-glass"><Play size={16} /> Featured movie</Link>}</div>
          <div className="hero-footnote"><span className="hero-line" /> CURATED MOVIE LIBRARY <span className="hero-dot">•</span> SUBTITLES & DOWNLOADS</div>
        </div>
        <div className="hero-number">01 <span>/ MOVIE HUB</span></div>
      </section>
      <div className="page-width">
        {movies.length === 0 && <section className="welcome-note"><div className="welcome-icon">✦</div><div><strong>Your movie library starts here.</strong><p>New movies and subtitles will appear here soon.</p></div></section>}
        <MovieGrid movies={movies} />
      </div>
      <footer className="site-footer"><div className="footer-inner"><div className="footer-brand">APLEX <b>MOVIES</b><span>Movies. Subtitles. Your choice.</span></div><div className="tmdb-credit">This product uses the <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer">TMDB API</a> but is not endorsed or certified by TMDB.</div><div className="footer-copy">© {new Date().getFullYear()} APLEX MOVIES</div></div></footer>
    </main>
  );
}
