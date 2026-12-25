import Link from 'next/link';
import { Clapperboard } from 'lucide-react';

export default function SiteHeader() {
  const siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'APLEX MOVIES';
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label={`${siteName} home`}>
          <span className="brand-mark"><Clapperboard size={21} strokeWidth={2.2} /></span>
          <span>{siteName.split(' ')[0]} <b>{siteName.split(' ').slice(1).join(' ') || 'MOVIES'}</b></span>
        </Link>
        <nav className="main-nav">
          <Link href="/">Home</Link>
        </nav>
      </div>
    </header>
  );
}
