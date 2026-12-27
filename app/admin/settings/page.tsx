import { requireAdmin } from "@/lib/auth";
import { getSiteSettings } from "@/lib/data";
import { AdminShell } from "@/components/admin-shell";
import { SettingsForm } from "@/components/settings-form";
export const dynamic = "force-dynamic";
export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getSiteSettings();
  return <AdminShell>
    <div className="admin-topline"><div><span className="eyebrow">SITE CUSTOMIZATION</span><h1>Website settings</h1><p>Upload your own header logo and browser icon, and update the website text.</p></div></div>
    <SettingsForm initial={settings}/>
    <div className="admin-note"><strong>Deployment environment</strong><span>TMDB API keys, Neon connection strings and admin passwords are configured in Vercel → Project → Settings → Environment Variables. They are intentionally not editable in this public-facing admin form.</span></div>
  </AdminShell>;
}
