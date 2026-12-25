import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };
export async function PATCH(request: NextRequest, context: Context) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try {
    const body = await request.json();
    const rows = await query("UPDATE media SET title=COALESCE($2,title),overview=COALESCE($3,overview),status=COALESCE($4,status),featured=COALESCE($5,featured),updated_at=NOW() WHERE id=$1 RETURNING id", [id,body.title ?? null,body.overview ?? null,body.status ?? null,typeof body.featured === "boolean" ? body.featured : null]);
    if (!rows.length) return NextResponse.json({ error: "Title not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update title." }, { status: 500 }); }
}
export async function DELETE(_request: NextRequest, context: Context) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try { const rows = await query("DELETE FROM media WHERE id=$1 RETURNING id", [id]); if (!rows.length) return NextResponse.json({ error: "Title not found." }, { status: 404 }); return NextResponse.json({ ok: true }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to delete title." }, { status: 500 }); }
}
