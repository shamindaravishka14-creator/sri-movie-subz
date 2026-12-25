'use client';

import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import MovieCard from './MovieCard';

export default function MovieGrid({ movies }) {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('All');
  const genres = useMemo(() => ['All', ...new Set(movies.flatMap((movie) => (movie.genres || []).map((item) => item.name)).filter(Boolean))], [movies]);
  const filtered = useMemo(() => movies.filter((movie) => {
    const matchesQuery = `${movie.title} ${movie.original_title || ''} ${movie.release_date || ''}`.toLowerCase().includes(query.toLowerCase());
    const matchesGenre = genre === 'All' || (movie.genres || []).some((item) => item.name === genre);
    return matchesQuery && matchesGenre;
  }), [movies, query, genre]);

  return (
    <section className="catalog-section" id="catalog">
      <div className="section-heading">
        <div><span className="eyebrow">THE COLLECTION</span><h2>Explore movies</h2><p>Find your next favourite movie.</p></div>
        <div className="catalog-count">{filtered.length} <span>{filtered.length === 1 ? 'TITLE' : 'TITLES'}</span></div>
      </div>
      <div className="catalog-tools">
        <label className="search-box"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search movie titles..." /></label>
        <label className="genre-select"><SlidersHorizontal size={17} /><select value={genre} onChange={(event) => setGenre(event.target.value)} aria-label="Filter by genre">{genres.map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>
      {filtered.length ? <div className="movie-grid">{filtered.map((movie) => <MovieCard key={movie.tmdb_id} movie={movie} />)}</div> : <div className="empty-state"><div className="empty-icon">⌕</div><h3>No movies found</h3><p>Try another title or choose a different genre.</p></div>}
    </section>
  );
}
