"use client";

import { useState } from "react";
import Link from "next/link";
import { LayoutDashboard, Film, CloudDownload, Inbox, Settings, ExternalLink, Menu, X } from "lucide-react";

const links = [
  ["Overview", "/admin", LayoutDashboard],
  ["Media library", "/admin/media", Film],
  ["TMDB importer", "/admin/import", CloudDownload],
  ["Requests", "/admin/requests", Inbox],
  ["Site settings", "/admin/settings", Settings],
] as const;

export function AdminSidebar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <aside className={`admin-sidebar${menuOpen ? " is-open" : ""}`}>
      <Link className="admin-brand" href="/admin" onClick={() => setMenuOpen(false)}>
        <span className="brand-icon"><Film size={18} /></span>
        <span>SRI MOVIE CAFE<small>ADMIN STUDIO</small></span>
      </Link>

      <button
        type="button"
        className="admin-mobile-toggle"
        aria-label={menuOpen ? "Close admin menu" : "Open admin menu"}
        aria-expanded={menuOpen}
        aria-controls="admin-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? <X size={20} /> : <Menu size={20} />}
        <span>{menuOpen ? "Close" : "Menu"}</span>
      </button>

      <nav id="admin-navigation" aria-label="Admin navigation">
        {links.map(([label, href, Icon]) => (
          <Link href={href} key={href} onClick={() => setMenuOpen(false)}>
            <Icon size={17} />{label}
          </Link>
        ))}
        <Link href="/" target="_blank" onClick={() => setMenuOpen(false)}>
          <ExternalLink size={17} />View website
        </Link>
      </nav>

      <div className="sidebar-bottom">
        <span>VERCEL + NEON</span>
        <small>Serverless control panel</small>
      </div>
    </aside>
  );
}
