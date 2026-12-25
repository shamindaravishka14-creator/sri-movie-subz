import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { AdminShell } from "@/components/admin-shell";
import { LinkManager } from "@/components/link-manager";
import { SeasonImporter } from "@/components/season-importer";
import { MediaEditForm } from "@/components/media-edit-form";
type Props={params:Promise<{id:string}>};
export const dynamic="force-dynamic";
export default async function AdminMediaDetail({params}:Props){await requireAdmin();const {id}=await params;const rows=await query<{id:string;title:string;type:string;tmdb_id:number|null;overview:string|null;status:string;featured:boolean}>("SELECT id,title,type,tmdb_id,overview,status,featured FROM media WHERE id=$1",[id]);if(!rows[0])return notFound();const media=rows[0];const seasons=media.type==="tv"?await query<{season_number:number;title:string;metadata:Record<string,unknown>}>("SELECT season_number,title,metadata FROM media WHERE parent_id=$1 AND type='season' ORDER BY season_number",[media.id]):[];return <AdminShell><div className="admin-topline"><div><Link href="/admin/media" className="back-link"><ArrowLeft size={14}/> Media library</Link><h1>{media.title}</h1><p>{media.type.toUpperCase()} · {media.tmdb_id?`TMDB #${media.tmdb_id}`:"Manual entry"}</p></div></div><div className="admin-media-tools"><MediaEditForm media={media}/><LinkManager mediaId={media.id}/></div>{media.type==="tv"?<SeasonImporter mediaId={media.id} seasons={seasons.map(s=>({season_number:s.season_number||0,name:s.title,episode_count:Number(s.metadata?.episodeCount||0)}))}/>:null}</AdminShell>}
