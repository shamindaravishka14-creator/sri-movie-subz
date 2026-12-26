import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { safeExternalUrl } from "@/lib/format";

export const runtime = "nodejs";
type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: Context) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try {
    return NextResponse.json(await query("SELECT * FROM media_links WHERE media_id=$1 ORDER BY kind,sort_order", [id]));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load links." }, { status: 500 });
  }
}

export async function POST(request: NextRequest, context: Context) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  try {
    const body = await request.json();
    const kind = ["subtitle", "video", "trailer", "external"].includes(body.kind) ? body.kind : "subtitle";
    const rawUrl = String(body.url || "").trim();
    const url = rawUrl ? safeExternalUrl(rawUrl) : null;

    if (!String(body.label || "").trim()) {
      return NextResponse.json({ error: "A subtitle or link label is required." }, { status: 400 });
    }
    if (rawUrl && !url) {
      return NextResponse.json({ error: "Please enter a valid http/https URL." }, { status: 400 });
    }
    if (kind !== "subtitle" && !url) {
      return NextResponse.json({ error: "A valid URL is required for this link type." }, { status: 400 });
    }

    const rows = await query(
      "INSERT INTO media_links(media_id,kind,label,url,language,quality,server_name,sort_order) VALUES($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id",
      [id, kind, String(body.label).trim().slice(0, 100), url, body.language || null, body.quality || null, body.serverName || null, Number(body.sortOrder || 0)]
    );
    return NextResponse.json({ ok: true, id: (rows[0] as { id: string }).id });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save link." }, { status: 500 });
  }
}
