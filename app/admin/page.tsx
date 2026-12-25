import type { Metadata } from "next";
import Link from "next/link";
import { Film, Tv, Captions, Inbox, ArrowUpRight, CloudDownload, ShieldCheck } from "lucide-react";
import { readSession } from "@/lib/auth";
import { databaseReady, query } from "@/lib/db";
import { AdminShell } from "@/components/admin-shell";
import { AdminLoginForm } from "@/components/admin-login-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin" };

type RecentItem = { id: string; title: string; type: string; created_at: string };

export default async function AdminHome() {
  const session = await readSession("admin");

  // The public-facing entry URL shows only the sign-in form until an admin session exists.
  if (!session?.sub || session.role !== "admin") {
    return (
      <div className="auth-page admin-auth-page">
        <div className="auth-card">
          <div className="admin-lock"><ShieldCheck size={24} /></div>
          <span className="eyebrow">SRI MOVIE CAFE · CONTROL ROOM</span>
          <h1>Admin access</h1>
          <p>Sign in to manage your cinema library, subtitle links and requests.</p>
          <AdminLoginForm />
          <Link href="/" className="back-home">← Back to website</Link>
        </div>
      </div>
    );
  }

  let stats = { movies: 0, tv: 0, links: 0, requests: 0 };
  let recent: RecentItem[] = [];
  let dbError = "";

  if (databaseReady()) {
    try {
      const counts = await query<{ movies: string; tv: string; links: string; requests: string }>(
        "SELECT (SELECT COUNT(*) FROM media WHERE type='movie') AS movies,(SELECT COUNT(*) FROM media WHERE type='tv') AS tv,(SELECT COUNT(*) FROM media_links) AS links,(SELECT COUNT(*) FROM media_requests WHERE status='pending') AS requests"
      );
      stats = {
        movies: Number(counts[0]?.movies || 0),
        tv: Number(counts[0]?.tv || 0),
        links: Number(counts[0]?.links || 0),
        requests: Number(counts[0]?.requests || 0),
      };
      recent = await query<RecentItem>(
        "SELECT id,title,type,created_at FROM media ORDER BY created_at DESC LIMIT 6"
      );
    } catch (error) {
      dbError = error instanceof Error ? error.message : "Database unavailable.";
    }
  }

  return (
    <AdminShell>
      <div className="admin-topline">
        <div>
          <span className="eyebrow">CONTROL ROOM</span>
          <h1>Dashboard</h1>
          <p>Manage your movie and series catalogue.</p>
        </div>
        <Link href="/admin/import" className="button button-primary"><CloudDownload size={16} /> Import from TMDB</Link>
      </div>
      {!databaseReady() ? (
        <div className="setup-notice">
          <strong>Neon database not connected</strong>
          <span>Add <code>DATABASE_URL</code> to Vercel Environment Variables and run <code>db/schema.sql</code> in the Neon SQL Editor.</span>
        </div>
      ) : null}
      {dbError ? <p className="form-error">{dbError}</p> : null}
      <div className="stat-grid">
        <div className="stat-card"><span><Film size={18} /> Movies</span><strong>{stats.movies}</strong><small>In your library</small></div>
        <div className="stat-card"><span><Tv size={18} /> TV Shows</span><strong>{stats.tv}</strong><small>Series in your library</small></div>
        <div className="stat-card"><span><Captions size={18} /> Media links</span><strong>{stats.links}</strong><small>Subtitles and video links</small></div>
        <div className="stat-card"><span><Inbox size={18} /> Pending requests</span><strong>{stats.requests}</strong><small>Waiting for review</small></div>
      </div>
      <div className="admin-content-grid">
        <section className="panel">
          <div className="panel-heading">
            <div><span className="eyebrow">LATEST CONTENT</span><h2>Recently added</h2></div>
            <Link href="/admin/media" className="view-all">Media library <ArrowUpRight size={15} /></Link>
          </div>
          {recent.length ? (
            <div className="admin-recent">
              {recent.map((item) => (
                <div key={item.id}>
                  <span className="admin-type">{item.type}</span>
                  <strong>{item.title}</strong>
                  <small>{new Date(item.created_at).toLocaleDateString()}</small>
                  <Link href={`/admin/media/${item.id}`}>Manage</Link>
                </div>
              ))}
            </div>
          ) : <div className="empty-state">Your library is empty. Import your first title using TMDB.</div>}
        </section>
        <section className="panel quick-panel">
          <span className="eyebrow">QUICK ACTIONS</span>
          <h2>What do you want to do?</h2>
          <Link href="/admin/import"><CloudDownload size={17} /> Import a movie or TV show</Link>
          <Link href="/admin/media"><Film size={17} /> Manage media and links</Link>
          <Link href="/admin/requests"><Inbox size={17} /> Review user requests</Link>
          <Link href="/admin/settings"><ArrowUpRight size={17} /> Edit website details</Link>
        </section>
      </div>
    </AdminShell>
  );
}
