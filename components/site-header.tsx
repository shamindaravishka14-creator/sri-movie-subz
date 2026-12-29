import Link from "next/link";
import { Search } from "lucide-react";
import { getSiteSettings } from "@/lib/data";
import { ThemeColorPicker } from "@/components/theme-color-picker";

export async function SiteHeader() {
  const settings = await getSiteSettings();
  const logoSrc = settings.has_logo ? "/api/site-assets/logo" : "/sri-movie-cafe-brand.svg?v=2";
  return (
    <>
      {settings.announcement ? <div className="announcement">{settings.announcement}</div> : null}
      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="SRI MOVIE CAFE Home">
            <img src={logoSrc} alt="SRI MOVIE CAFE" className="brand-logo" />
          </Link>
          <nav className="main-nav">
            <Link href="/">Home</Link><Link href="/movies">Movies</Link><Link href="/tvshows">TV Shows</Link><Link href="/top-imdb">Top IMDb</Link><Link href="/ratings">Ratings</Link><Link href="/requests">Requests</Link>
          </nav>
          <div className="header-actions">
            <form action="/search" className="header-search"><input name="q" placeholder="Search titles..." aria-label="Search titles"/><button aria-label="Search"><Search size={17}/></button></form>
            <ThemeColorPicker />
          </div>
        </div>
      </header>
    </>
  );
}
