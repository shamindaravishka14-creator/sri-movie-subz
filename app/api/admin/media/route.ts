import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { slugify } from "@/lib/format";
export const runtime = "nodejs";
export async function GET() {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try { return NextResponse.json(await query("SELECT id,type,title,slug,status,featured,tmdb_id,created_at FROM media ORDER BY created_at DESC LIMIT 250")); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Database query failed." }, { status: 500 }); }
}
export async function POST(request: NextRequest) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const title = String(body.title || "").trim();
    const type = ["movie", "tv", "season", "episode"].includes(body.type) ? body.type : "movie";
    if (!title) return NextResponse.json({ error: "Title is required." }, { status: 400 });
    const slug = `${slugify(title)}-${Date.now().toString().slice(-6)}`;
    const rows = await query("INSERT INTO media(type,slug,title,overview,poster_path,backdrop_path,release_date,status,featured) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id", [type,slug,title,body.overview || null,body.posterPath || null,body.backdropPath || null,body.releaseDate || null,body.status === "draft" ? "draft" : "published",Boolean(body.featured)]);
    return NextResponse.json({ ok: true, id: (rows[0] as { id: string }).id });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create title." }, { status: 500 }); }
}
