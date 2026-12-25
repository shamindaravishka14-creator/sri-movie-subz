import Link from 'next/link';
import { Star } from 'lucide-react';

const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export default function MovieCard({ movie }) {
  const year = movie.release_date ? String(movie.release_date).slice(0, 4) : '—';
  const poster = movie.poster_path ? `${IMAGE_BASE}/w500${movie.poster_path}` : null;
  return (
    <Link className="movie-card" href={`/movies/${movie.tmdb_id}`}>
      <div className="poster-wrap">
        {poster ? <img src={poster} alt={`${movie.title} poster`} loading="lazy" /> : <div className="poster-placeholder">NO POSTER</div>}
        <span className="poster-rating"><Star size={12} fill="currentColor" /> {Number(movie.vote_average || 0).toFixed(1)}</span>
        <span className="poster-overlay"><span>View movie <b>↗</b></span></span>
      </div>
      <div className="movie-card-info">
        <h3>{movie.title}</h3>
        <p>{year}<span>•</span>{(movie.genres || []).slice(0, 2).map((genre) => genre.name).join(' / ') || 'Movie'}</p>
      </div>
    </Link>
  );
}
