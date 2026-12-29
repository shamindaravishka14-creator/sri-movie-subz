import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
export const runtime = "nodejs";
const limits = { home: { width: 728, height: 90 }, poster: { width: 300, height: 100 }, popup: { width: 420, height: 320 } };
export async function POST(request: NextRequest) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const input = body?.slots || {};
    const slots: Record<string, unknown> = {};
    for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
      const slot = input[key] || {};
      const code = typeof slot.code === "string" ? slot.code.trim().slice(0, 30000) : "";
      const width = Math.max(100, Math.min(1200, Number(slot.width) || limits[key].width));
      const height = Math.max(50, Math.min(1200, Number(slot.height) || limits[key].height));
      slots[key] = { enabled: Boolean(slot.enabled) && Boolean(code), code, width, height };
    }
    await query("INSERT INTO site_settings(key,value,updated_at) VALUES('ad_slots',$1,NOW()) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()", [JSON.stringify(slots)]);
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save advertisement settings." }, { status: 500 }); }
}
