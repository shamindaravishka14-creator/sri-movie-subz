import type { Metadata } from "next";
import { databaseReady, query } from "@/lib/db";
import type { Media } from "@/lib/types";
import { MediaSection } from "@/components/media-section";
export const metadata:Metadata={title:"Member Ratings"};
export const dynamic="force-dynamic";
export default async function RatingsPage(){const items=databaseReady()?await query<Media>("SELECT * FROM media WHERE status='published' AND user_rating_count>0 ORDER BY user_rating_average DESC,user_rating_count DESC LIMIT 100"):[];return <div className="page-wrap"><div className="page-intro"><span className="eyebrow">COMMUNITY SCORE</span><h1>Member ratings</h1><p>Titles ranked by ratings from SRI MOVIE CAFE members.</p></div><MediaSection title="Top member-rated titles" items={items}/></div>}
