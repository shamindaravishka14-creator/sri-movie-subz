import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { safeExternalUrl } from "@/lib/format";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, context: Context) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try {
    const body = await request.json();
    const kind = ["subtitle", "video", "trailer", "external"].includes(body.kind) ? body.kind : "subtitle";
    const label = String(body.label || "").trim();
    const rawUrl = String(body.url || "").trim();
    const url = rawUrl ? safeExternalUrl(rawUrl) : null;

    if (!label) return NextResponse.json({ error: "A subtitle or link label is required." }, { status: 400 });
    if (label.length > 100) return NextResponse.json({ error: "The label must be 100 characters or fewer." }, { status: 400 });
    if (rawUrl && !url) return NextResponse.json({ error: "Please enter a valid http/https URL." }, { status: 400 });
    if (kind !== "subtitle" && !url) return NextResponse.json({ error: "A valid URL is required for this link type." }, { status: 400 });

    const rows = await query(
      "UPDATE media_links SET kind=$2,label=$3,url=$4,language=$5,quality=$6,server_name=$7 WHERE id=$1 RETURNING id",
      [id, kind, label, url, String(body.language || "").trim() || null, String(body.quality || "").trim() || null, String(body.serverName || "").trim() || null]
    );
    if (!rows.length) return NextResponse.json({ error: "This saved link could not be found." }, { status: 404 });
    return NextResponse.json({ ok: true, id });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update link." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, context: Context) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try {
    const rows = await query("DELETE FROM media_links WHERE id=$1 RETURNING id", [id]);
    if (!rows.length) return NextResponse.json({ error: "This saved link could not be found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to delete link." }, { status: 500 });
  }
}
