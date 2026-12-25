import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { importTmdbSeason } from "@/lib/tmdb";
import { query } from "@/lib/db";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const parent = await query<{ id: string; tmdb_id: number }>("SELECT id,tmdb_id FROM media WHERE id=$1 AND type='tv'", [body.mediaId]);
    if (!parent[0]) return NextResponse.json({ error: "TV show not found." }, { status: 404 });
    const seasonNumber = Number(body.seasonNumber);
    if (!Number.isInteger(seasonNumber) || seasonNumber < 0) return NextResponse.json({ error: "Invalid season number." }, { status: 400 });
    const result = await importTmdbSeason(Number(parent[0].tmdb_id), seasonNumber, parent[0].id);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Season import failed." }, { status: 502 });
  }
}
