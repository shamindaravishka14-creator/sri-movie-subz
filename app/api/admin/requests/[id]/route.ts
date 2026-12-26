import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { importTmdbContent } from "@/lib/tmdb";
export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: NextRequest, context: Context) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try {
    const body = await request.json();
    const status = ["pending", "approved", "imported", "rejected"].includes(body.status) ? body.status : "pending";
    const rows = await query<{ tmdb_id: number | null; media_type: "movie" | "tv" }>("SELECT tmdb_id,media_type FROM media_requests WHERE id=$1", [id]);
    if (!rows[0]) return NextResponse.json({ error: "Request not found." }, { status: 404 });
    let imported = null;
    if (status === "imported" && rows[0].tmdb_id) imported = await importTmdbContent(rows[0].media_type, Number(rows[0].tmdb_id));
    await query("UPDATE media_requests SET status=$2 WHERE id=$1", [id, status]);
    return NextResponse.json({ ok: true, imported });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update request." }, { status: 500 }); }
}
export async function DELETE(_request: NextRequest, context: Context) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try {
    const rows = await query<{ id: string }>("DELETE FROM media_requests WHERE id=$1 RETURNING id", [id]);
    if (!rows[0]) return NextResponse.json({ error: "Request not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to delete request." }, { status: 500 }); }
}
