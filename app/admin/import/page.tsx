import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin-shell";
import { TmdbImporter } from "@/components/tmdb-importer";
export const dynamic="force-dynamic";
export default async function AdminImportPage(){await requireAdmin();return <AdminShell><div className="admin-topline"><div><span className="eyebrow">CONTENT IMPORTER</span><h1>TMDB importer</h1><p>Find a TMDB title and import its metadata into Neon.</p></div></div><TmdbImporter/><div className="admin-note"><strong>TV series note</strong><span>Importing a TV show also imports its season records. Open the imported show's details after import to manage subtitle and video links. Episode records can be imported through the TV season API route when added to your workflow.</span></div></AdminShell>}
