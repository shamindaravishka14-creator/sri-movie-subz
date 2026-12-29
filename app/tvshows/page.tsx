import type { Metadata } from "next";
import { getMediaList } from "@/lib/data";
import { MediaSection } from "@/components/media-section";
export const metadata:Metadata={title:"TV Shows"};
export const dynamic="force-dynamic";
export default async function TvShowsPage(){const shows=await getMediaList("tv",100,"latest");return <div className="page-wrap"><div className="page-intro"><span className="eyebrow">SERIES & EPISODIC STORIES</span><h1>TV Shows</h1><p>Find your next favourite series, season or episode.</p></div><MediaSection title="All TV Shows" items={shows} fullPagePosters/></div>}