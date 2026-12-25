import { requireAdmin } from "@/lib/auth";
import { databaseReady, query } from "@/lib/db";
import { AdminShell } from "@/components/admin-shell";
import { AdminRequestList } from "@/components/admin-request-list";
export const dynamic="force-dynamic";
export default async function AdminRequestsPage(){await requireAdmin();const items=databaseReady()?await query<{id:string;title:string;media_type:string;tmdb_id:number|null;requester_name:string|null;note:string|null;status:string;created_at:string}>("SELECT * FROM media_requests ORDER BY created_at DESC LIMIT 200"):[];return <AdminShell><div className="admin-topline"><div><span className="eyebrow">COMMUNITY INBOX</span><h1>Title requests</h1><p>Approve, reject or import titles requested by visitors.</p></div></div><AdminRequestList items={items}/></AdminShell>}
