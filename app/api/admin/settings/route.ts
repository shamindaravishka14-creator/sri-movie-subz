import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const values = ["site_name", "site_tagline", "announcement"] as const;
    for (const key of values) if (typeof body[key] === "string") {
      await query("INSERT INTO site_settings(key,value,updated_at) VALUES($1,$2,NOW()) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()", [key, body[key].slice(0, 240)]);
    }
    if (typeof body.custom_visual_css === "string") {
      const css = body.custom_visual_css.slice(0, 12000);
      const lowerCss = css.toLowerCase();
      if (lowerCss.includes("</style") || lowerCss.includes("@import") || lowerCss.includes("expression(") || lowerCss.includes("javascript:") || lowerCss.includes("url(")) {
        return NextResponse.json({ error: "Only plain CSS is allowed. HTML, JavaScript, imports and external URLs are blocked." }, { status: 400 });
      }
      await query("INSERT INTO site_settings(key,value,updated_at) VALUES('custom_visual_css',$1,NOW()) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()", [css]);
    }
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save settings." }, { status: 500 }); }
}
