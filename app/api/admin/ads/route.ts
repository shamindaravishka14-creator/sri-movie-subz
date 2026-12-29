import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!(await readSession("admin"))) {
    return NextResponse.json({ error: "Unauthorized. Please sign in again." }, { status: 401 });
  }
  try {
    const body = await request.json();
    const code = typeof body.code === "string" ? body.code : "";
    if (code.length > 200000) {
      return NextResponse.json({ error: "Ad code is too large. Please check the pasted code." }, { status: 413 });
    }
    const settings = JSON.stringify({
      enabled: Boolean(body.enabled) && Boolean(code.trim()),
      code,
    });
    await query(
      "INSERT INTO site_settings(key,value,updated_at) VALUES('ad_slots',$1,NOW()) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()",
      [settings],
    );
    return NextResponse.json({ ok: true });
  } catch (cause) {
    return NextResponse.json(
      { error: cause instanceof Error ? cause.message : "Unable to save advertisement." },
      { status: 500 },
    );
  }
}
