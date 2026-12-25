import type { Metadata } from "next";
import { RequestForm } from "@/components/request-form";
import { databaseReady } from "@/lib/db";
export const metadata:Metadata={title:"Request a title"};
export default function RequestsPage(){return <div className="page-wrap narrow-page"><div className="page-intro"><span className="eyebrow">COMMUNITY REQUESTS</span><h1>Request a title</h1><p>Can’t find a movie or series? Send a request and the team can review it in the admin dashboard.</p></div>{databaseReady()?<RequestForm/>:<div className="setup-notice"><strong>Database is not connected</strong><span>Run the Neon database schema before submitting requests.</span></div>}</div>}
