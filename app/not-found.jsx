import Link from 'next/link';
import { ArrowLeft, Clapperboard } from 'lucide-react';

export default function NotFound() {
  return <main className="not-found-page"><div className="not-found-mark"><Clapperboard size={30} /></div><span className="eyebrow">404 — NOT FOUND</span><h1>This scene is missing.</h1><p>The movie or page you're looking for is not available.</p><Link href="/" className="button button-primary"><ArrowLeft size={16} /> Back to home</Link></main>;
}
