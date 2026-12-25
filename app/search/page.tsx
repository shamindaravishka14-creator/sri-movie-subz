import type { Metadata } from "next";
import { searchLocalMedia } from "@/lib/data";
import { MediaSection } from "@/components/media-section";
export const metadata:Metadata={title:"Search"};
export const dynamic="force-dynamic";
type Props={searchParams:Promise<{q?:string}>};
export default async function SearchPage({searchParams}:Props){const {q=""}=await searchParams;const results=await searchLocalMedia(q);return <div className="page-wrap"><div className="page-intro"><span className="eyebrow">SEARCH THE LIBRARY</span><h1>Search results</h1><p>{q?`Showing matches for “${q}”.`:"Enter a title in the search bar above."}</p></div><MediaSection title={`${results.length} result${results.length===1?"":"s"}`} items={results}/></div>}
