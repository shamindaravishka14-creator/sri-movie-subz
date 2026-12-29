import type { Metadata } from "next";
import { getMediaList } from "@/lib/data";
import { MediaSection } from "@/components/media-section";
export const metadata:Metadata={title:"Movies"};
export const dynamic="force-dynamic";
export default async function MoviesPage(){const movies=await getMediaList("movie",100,"latest");return <div className="page-wrap"><div className="page-intro"><span className="eyebrow">THE MOVIE COLLECTION</span><h1>Movies</h1><p>Browse the latest additions to the SRI MOVIE CAFE movie library.</p></div><MediaSection title="All Movies" items={movies} fullPagePosters/></div>}