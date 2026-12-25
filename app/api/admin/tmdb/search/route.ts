import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { searchTmdb } from "@/lib/tmdb";
export const runtime = "nodejs";
export async function GET(request: NextRequest) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const term = request.nextUrl.searchParams.get("q") || "";
    const type = request.nextUrl.searchParams.get("type") === "tv" ? "tv" : "movie";
    if (term.trim().length < 2) return NextResponse.json({ results: [] });
    return NextResponse.json(await searchTmdb(type, term));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "TMDB search failed." }, { status: 502 });
  }
}
