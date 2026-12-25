import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const type = body.type === "tv" ? "tv" : "movie";
    if (title.length < 2) return NextResponse.json({ error: "Please enter a title." }, { status: 400 });
    const session = await readSession("member");
    const rows = await query("INSERT INTO media_requests(tmdb_id,media_type,title,poster_path,requested_by,requester_name,note) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id", [body.tmdbId ? Number(body.tmdbId) : null,type,title,body.posterPath || null,session?.sub || null,String(body.requesterName || "Guest").slice(0,80),String(body.note || "").slice(0,500)]);
    return NextResponse.json({ ok: true, id: (rows[0] as { id: string }).id });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to send request." }, { status: 500 }); }
}
