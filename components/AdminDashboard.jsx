'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowDownToLine, Check, CheckCircle2, Clapperboard, Eye, EyeOff,
  Film, Languages, LogOut, Plus, RefreshCw, Save, Search, ShieldCheck,
  Trash2, UploadCloud, X
} from 'lucide-react';

const IMAGE_BASE = 'https://image.tmdb.org/t/p';

const blankSubtitle = () => ({ label: 'Sinhala Subtitle', language: 'Sinhala', url: '', quality: '', note: '' });
const blankDownload = () => ({ label: 'Movie Download', language: '', quality: '1080p', url: '', note: '' });

function LinkEditor({ title, icon: Icon, items, setItems, type }) {
  const subtitle = type === 'subtitle';
  function update(index, key, value) {
    setItems((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item));
  }
  function remove(index) {
    setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }
  function add() {
    setItems((current) => [...current, subtitle ? blankSubtitle() : blankDownload()]);
  }

  return (
    <section className="editor-section">
      <div className="editor-section-title"><span className="editor-section-icon"><Icon size={18} /></span><div><h3>{title}</h3><p>{subtitle ? 'Attach subtitle files or cloud links.' : 'Add movie file or cloud download links.'}</p></div><span className="item-count">{items.length}</span></div>
      <div className="link-editor-list">
        {items.map((item, index) => <div className="link-editor" key={`${type}-${index}`}>
          <div className="link-editor-top"><span>{subtitle ? 'SUBTITLE LINK' : 'MOVIE DOWNLOAD'} {String(index + 1).padStart(2, '0')}</span><button type="button" className="icon-button danger-hover" onClick={() => remove(index)} aria-label="Remove link"><Trash2 size={15} /></button></div>
          <div className="editor-fields editor-fields-three">
            <label>Button label<input value={item.label || ''} onChange={(event) => update(index, 'label', event.target.value)} placeholder={subtitle ? 'Sinhala Subtitle' : 'Google Drive / 1080p'} /></label>
            <label>{subtitle ? 'Language' : 'Quality'}<input value={subtitle ? item.language || '' : item.quality || ''} onChange={(event) => update(index, subtitle ? 'language' : 'quality', event.target.value)} placeholder={subtitle ? 'Sinhala' : '1080p'} /></label>
            <label>Optional note<input value={item.note || ''} onChange={(event) => update(index, 'note', event.target.value)} placeholder="File size, format, etc." /></label>
          </div>
          <label className="url-label">Download URL<input type="url" value={item.url || ''} onChange={(event) => update(index, 'url', event.target.value)} placeholder="https://..." /></label>
        </div>)}
        <button type="button" className="add-link-button" onClick={add}><Plus size={16} /> Add {subtitle ? 'subtitle' : 'download'} link</button>
      </div>
    </section>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [movies, setMovies] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [tmdbId, setTmdbId] = useState('');
  const [tmdbData, setTmdbData] = useState(null);
  const [subtitleLinks, setSubtitleLinks] = useState([blankSubtitle()]);
  const [downloadLinks, setDownloadLinks] = useState([blankDownload()]);
  const [isPublished, setIsPublished] = useState(true);
  const [busy, setBusy] = useState(false);
  const [lookupBusy, setLookupBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const [listQuery, setListQuery] = useState('');
  const [editingId, setEditingId] = useState(null);

  const loadMovies = useCallback(async function loadMovies() {
    setLoadingList(true);
    try {
      const response = await fetch('/api/admin/movies', { cache: 'no-store' });
      const result = await response.json();
      if (response.status === 401) { router.replace('/dbadmin'); return; }
      if (!response.ok) throw new Error(result.error || 'Unable to load movies.');
      setMovies(result.movies || []);
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoadingList(false);
    }
  }, [router]);

  useEffect(() => { loadMovies(); }, [loadMovies]);

  async function lookupMovie(event) {
    event?.preventDefault();
    if (!/^\d{1,10}$/.test(tmdbId.trim())) {
      setMessage({ type: 'error', text: 'Enter a valid numeric TMDB movie ID.' });
      return;
    }
    setLookupBusy(true);
    setMessage(null);
    try {
      const response = await fetch(`/api/tmdb/${tmdbId.trim()}`, { cache: 'no-store' });
      const result = await response.json();
      if (response.status === 401) { router.replace('/dbadmin'); return; }
      if (!response.ok) throw new Error(result.error || 'Could not find this movie on TMDB.');
      setTmdbData(result);
      setEditingId(null);
      setIsPublished(true);
      setSubtitleLinks([blankSubtitle()]);
      setDownloadLinks([blankDownload()]);
      setMessage({ type: 'success', text: `Loaded “${result.title}” from TMDB.` });
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLookupBusy(false);
    }
  }

  function startNew() {
    setTmdbId('');
    setTmdbData(null);
    setSubtitleLinks([blankSubtitle()]);
    setDownloadLinks([blankDownload()]);
    setIsPublished(true);
    setEditingId(null);
    setMessage(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function editMovie(movie) {
    setTmdbId(String(movie.tmdb_id));
    setTmdbData(movie.tmdb_data || null);
    setSubtitleLinks(movie.subtitle_links?.length ? movie.subtitle_links : []);
    setDownloadLinks(movie.download_links?.length ? movie.download_links : []);
    setIsPublished(Boolean(movie.is_published));
    setEditingId(movie.id);
    setMessage({ type: 'info', text: `Editing “${movie.title}”.` });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveMovie() {
    if (!tmdbData) return;
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/movies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tmdbData, subtitleLinks, downloadLinks, isPublished })
      });
      const result = await response.json();
      if (response.status === 401) { router.replace('/dbadmin'); return; }
      if (!response.ok) throw new Error(result.error || 'Could not save movie.');
      setEditingId(result.movie.id);
      setMessage({ type: 'success', text: `“${result.movie.title}” saved successfully. ${isPublished ? 'It is now visible on the website.' : 'It is saved as a draft.'}` });
      await loadMovies();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function togglePublish(movie) {
    try {
      const response = await fetch(`/api/admin/movies/${movie.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: !movie.is_published })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not update movie.');
      setMessage({ type: 'success', text: `${movie.title} ${result.movie.is_published ? 'published' : 'unpublished'}.` });
      await loadMovies();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  async function deleteMovie(movie) {
    if (!window.confirm(`Delete “${movie.title}” from your movie library?`)) return;
    try {
      const response = await fetch(`/api/admin/movies/${movie.id}`, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not delete movie.');
      if (editingId === movie.id) startNew();
      setMessage({ type: 'success', text: `${movie.title} deleted.` });
      await loadMovies();
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.replace('/dbadmin');
    router.refresh();
  }

  const filteredMovies = movies.filter((movie) => movie.title.toLowerCase().includes(listQuery.toLowerCase()) || String(movie.tmdb_id).includes(listQuery));
  const poster = tmdbData?.poster_path ? `${IMAGE_BASE}/w342${tmdbData.poster_path}` : null;

  return (
    <main className="admin-page">
      <header className="admin-topbar"><div className="admin-topbar-inner"><Link href="/" className="brand"><span className="brand-mark"><Clapperboard size={20} /></span> APLEX <b>MOVIES</b><span className="admin-chip">ADMIN</span></Link><div className="admin-top-actions"><Link href="/" className="view-site-link"><Eye size={15} /> View website</Link><button type="button" onClick={logout} className="logout-button"><LogOut size={15} /> Sign out</button></div></div></header>
      <div className="admin-shell">
        <div className="admin-welcome"><div><span className="eyebrow">CONTENT CONTROL CENTER</span><h1>Movie dashboard<span>.</span></h1><p>Add a movie with its TMDB ID, attach downloads and subtitles, then publish it live.</p></div><div className="admin-stat"><strong>{movies.length}</strong><span>LIBRARY TITLES</span></div></div>
        {message && <div className={`admin-alert alert-${message.type}`}><span>{message.type === 'success' ? <CheckCircle2 size={18} /> : message.type === 'error' ? <X size={18} /> : <Check size={18} />}</span>{message.text}<button type="button" onClick={() => setMessage(null)} aria-label="Dismiss message"><X size={15} /></button></div>}
        <div className="admin-columns">
          <section className="admin-editor-card">
            <div className="card-heading"><div><span className="eyebrow">MOVIE BUILDER</span><h2>{editingId ? 'Edit movie' : 'Add a new movie'}</h2><p>Movie information is imported directly from TMDB.</p></div>{editingId && <button className="text-button" type="button" onClick={startNew}><Plus size={15} /> New movie</button>}</div>
            <form className="tmdb-lookup" onSubmit={lookupMovie}><label htmlFor="tmdb-id">TMDB movie ID</label><div className="lookup-row"><div className="lookup-input"><Film size={17} /><input id="tmdb-id" value={tmdbId} onChange={(event) => setTmdbId(event.target.value)} placeholder="e.g. 603 (The Matrix)" inputMode="numeric" /></div><button className="button button-primary" type="submit" disabled={lookupBusy}>{lookupBusy ? <><RefreshCw size={16} className="spin" /> Loading</> : <><Search size={16} /> Fetch details</>}</button></div><small>Paste the movie ID from themoviedb.org/movie/ <b>...</b></small></form>
            {tmdbData && <>
              <div className="tmdb-preview"><div className="tmdb-poster">{poster ? <img src={poster} alt="Movie poster" /> : <div className="poster-placeholder">NO POSTER</div>}</div><div className="tmdb-preview-info"><span className="tmdb-loaded"><CheckCircle2 size={14} /> TMDB DATA LOADED</span><h3>{tmdbData.title}</h3><p>{tmdbData.original_title && tmdbData.original_title !== tmdbData.title ? `${tmdbData.original_title} · ` : ''}{String(tmdbData.release_date || '').slice(0, 4) || 'Release year unknown'} · {tmdbData.runtime ? `${tmdbData.runtime} min` : 'Runtime N/A'}</p><div className="tmdb-tags">{(tmdbData.genres || []).slice(0, 4).map((genre) => <span key={genre.id}>{genre.name}</span>)}</div><div className="tmdb-mini-facts"><span>★ {Number(tmdbData.vote_average || 0).toFixed(1)}</span><span>{tmdbData.original_language?.toUpperCase() || '—'}</span><span>ID {tmdbData.id}</span></div></div></div>
              <div className="editor-divider" />
              <LinkEditor title="Subtitle links" icon={Languages} items={subtitleLinks} setItems={setSubtitleLinks} type="subtitle" />
              <LinkEditor title="Movie download links" icon={ArrowDownToLine} items={downloadLinks} setItems={setDownloadLinks} type="download" />
              <div className="publish-box"><div className="publish-copy"><span className="publish-icon"><UploadCloud size={18} /></span><div><strong>Publish on website</strong><small>{isPublished ? 'Visible to everyone on your website.' : 'Saved privately as a draft.'}</small></div></div><button type="button" className={`toggle ${isPublished ? 'active' : ''}`} onClick={() => setIsPublished((value) => !value)} aria-pressed={isPublished}><span /></button></div>
              <button type="button" className="button button-primary save-button" onClick={saveMovie} disabled={busy}><Save size={17} /> {busy ? 'Saving...' : editingId ? 'Save changes' : 'Save & publish movie'}</button>
              <p className="save-hint"><ShieldCheck size={14} /> Your changes are stored in the database and update the live website.</p>
            </>}
            {!tmdbData && <div className="builder-placeholder"><div className="placeholder-icon"><Film size={26} /></div><h3>Start with a TMDB ID</h3><p>Enter a movie ID above. We'll automatically import its title, poster, overview, genres, cast, rating and more.</p><div className="placeholder-steps"><span><b>01</b> Fetch movie data</span><span><b>02</b> Add download links</span><span><b>03</b> Save to website</span></div></div>}
          </section>
          <aside className="admin-library-card">
            <div className="library-card-heading"><div><span className="eyebrow">YOUR CONTENT</span><h2>Movie library</h2></div><button type="button" className="icon-button" onClick={loadMovies} aria-label="Refresh library"><RefreshCw size={16} /></button></div>
            <label className="library-search"><Search size={16} /><input value={listQuery} onChange={(event) => setListQuery(event.target.value)} placeholder="Search your movies..." /></label>
            {loadingList ? <div className="library-loading"><RefreshCw className="spin" size={18} /> Loading library...</div> : filteredMovies.length ? <div className="library-list">{filteredMovies.map((movie) => <article className={`library-item ${editingId === movie.id ? 'selected' : ''}`} key={movie.id}><button className="library-item-main" type="button" onClick={() => editMovie(movie)}><div className="library-thumb">{movie.poster_path ? <img src={`${IMAGE_BASE}/w92${movie.poster_path}`} alt="" /> : <Film size={17} />}</div><span className="library-item-text"><strong>{movie.title}</strong><small>{String(movie.release_date || '').slice(0, 4) || '—'} · TMDB {movie.tmdb_id}</small><span className={`status-pill ${movie.is_published ? 'published' : 'draft'}`}>{movie.is_published ? 'LIVE ON WEBSITE' : 'DRAFT'}</span></span></button><div className="library-item-actions"><button type="button" title={movie.is_published ? 'Unpublish' : 'Publish'} onClick={() => togglePublish(movie)} className="icon-button">{movie.is_published ? <EyeOff size={15} /> : <Eye size={15} />}</button><button type="button" title="Delete movie" onClick={() => deleteMovie(movie)} className="icon-button danger-hover"><Trash2 size={15} /></button></div></article>)}</div> : <div className="library-empty"><Clapperboard size={22} /><p>{listQuery ? 'No matching movies.' : 'Your library is empty.'}</p></div>}
            <div className="library-card-footer"><span><span className="status-dot" /> {movies.filter((movie) => movie.is_published).length} published</span><span>{movies.filter((movie) => !movie.is_published).length} drafts</span></div>
          </aside>
        </div>
        <div className="admin-footer-note"><ShieldCheck size={15} /> Admin access is private. Keep your TMDB and Supabase credentials out of public code.</div>
      </div>
    </main>
  );
}
