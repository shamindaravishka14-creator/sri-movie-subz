import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { importTmdbContent } from "@/lib/tmdb";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const type = body.type === "tv" ? "tv" : "movie";
    const tmdbId = Number(body.tmdbId);
    if (!Number.isSafeInteger(tmdbId) || tmdbId < 1) return NextResponse.json({ error: "Enter a valid TMDB ID." }, { status: 400 });
    const result = await importTmdbContent(type, tmdbId);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to import this title." }, { status: 502 });
  }
}
