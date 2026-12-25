import Link from "next/link";
import { Film, Search, UserCircle2 } from "lucide-react";
import { getSiteSettings } from "@/lib/data";

export async function SiteHeader() {
  const settings = await getSiteSettings();
  return (
    <>
      {settings.announcement ? <div className="announcement">{settings.announcement}</div> : null}
      <header className="site-header">
        <div className="header-inner">
          <Link href="/" className="brand"><span className="brand-icon"><Film size={19} /></span><span>{settings.site_name || "SRI MOVIE CAFE"}<small>THE CINEMA EXPERIENCE</small></span></Link>
          <nav className="main-nav">
            <Link href="/">Home</Link><Link href="/movies">Movies</Link><Link href="/tvshows">TV Shows</Link><Link href="/trending">Trending</Link><Link href="/top-imdb">Top IMDb</Link><Link href="/ratings">Ratings</Link><Link href="/requests">Requests</Link>
          </nav>
          <div className="header-actions">
            <form action="/search" className="header-search"><input name="q" placeholder="Search titles..." aria-label="Search titles"/><button aria-label="Search"><Search size={17}/></button></form>
            <Link href="/account" className="account-link" aria-label="Account"><UserCircle2 size={21}/></Link>
          </div>
        </div>
      </header>
    </>
  );
}
