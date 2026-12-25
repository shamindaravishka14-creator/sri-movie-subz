import type { Metadata } from "next";
import { getMediaList } from "@/lib/data";
import { MediaSection } from "@/components/media-section";
export const metadata:Metadata={title:"Trending"};
export const dynamic="force-dynamic";
export default async function TrendingPage(){const [movies,tv]=await Promise.all([getMediaList("movie",50,"popular"),getMediaList("tv",50,"popular")]);const items=[...movies,...tv].sort((a,b)=>Number(b.popularity||0)-Number(a.popularity||0));return <div className="page-wrap"><div className="page-intro"><span className="eyebrow">CURRENTLY POPULAR</span><h1>Trending</h1><p>Popular titles in your SRI MOVIE CAFE library.</p></div><MediaSection title="Trending Titles" items={items}/></div>}
