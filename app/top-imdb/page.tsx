import type { Metadata } from "next";
import { getMediaList } from "@/lib/data";
import { MediaSection } from "@/components/media-section";
export const metadata:Metadata={title:"Top IMDb"};
export const dynamic="force-dynamic";
export default async function TopImdbPage(){const [movies,tv]=await Promise.all([getMediaList("movie",100,"rating"),getMediaList("tv",100,"rating")]);const items=[...movies,...tv].sort((a,b)=>Number(b.vote_average||0)-Number(a.vote_average||0));return <div className="page-wrap"><div className="page-intro"><span className="eyebrow">HIGHEST RATED</span><h1>Top IMDb</h1><p>Top-rated movies and TV shows in the local catalogue.</p></div><MediaSection title="Top Rated Titles" items={items}/></div>}
