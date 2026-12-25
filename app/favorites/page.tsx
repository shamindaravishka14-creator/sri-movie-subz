import Link from "next/link";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
import type { Media } from "@/lib/types";
import { MediaSection } from "@/components/media-section";
export const dynamic="force-dynamic";
export default async function FavoritesPage(){const session=await readSession("member");if(!session?.sub)return redirect("/login");const items=await query<Media>("SELECT m.* FROM favorites f JOIN media m ON m.id=f.media_id WHERE f.member_id=$1 AND m.status='published' ORDER BY f.created_at DESC",[session.sub]);return <div className="page-wrap"><div className="page-intro"><span className="eyebrow">YOUR PERSONAL COLLECTION</span><h1>My favourites</h1><p>Titles you have saved to watch later.</p></div><MediaSection title="Saved titles" items={items}/><Link href="/movies" className="button button-outline">Explore movies</Link></div>}
