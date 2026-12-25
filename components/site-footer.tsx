import Link from "next/link";
export function SiteFooter() {
  return <footer className="site-footer"><div><strong>SRI MOVIE CAFE</strong><p>Discover movies, series and stories worth watching.</p></div><div className="footer-links"><Link href="/movies">Movies</Link><Link href="/tvshows">TV Shows</Link><Link href="/requests">Request a title</Link></div><small>© {new Date().getFullYear()} SRI MOVIE CAFE. Movie metadata and images are provided by TMDB.</small></footer>;
}
