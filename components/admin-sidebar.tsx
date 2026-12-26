import Link from "next/link";
import { LayoutDashboard, Film, CloudDownload, Captions, Inbox, Settings, ExternalLink } from "lucide-react";
const links = [
  ["Overview", "/admin", LayoutDashboard], ["Media library", "/admin/media", Film], ["TMDB importer", "/admin/import", CloudDownload], ["Requests", "/admin/requests", Inbox], ["Site settings", "/admin/settings", Settings],
] as const;
export function AdminSidebar() {
  return <aside className="admin-sidebar"><Link className="admin-brand" href="/admin"><span className="brand-icon"><Film size={18}/></span><span>SRI MOVIE CAFE<small>ADMIN STUDIO</small></span></Link><nav>{links.map(([label, href, Icon]) => <Link href={href} key={href}><Icon size={17}/>{label}</Link>)}<Link href="/" target="_blank"><ExternalLink size={17}/>View website</Link></nav><div className="sidebar-bottom"><span>VERCEL + NEON</span><small>Serverless control panel</small></div></aside>;
}
