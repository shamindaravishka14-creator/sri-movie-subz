import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: NextRequest, context: { params: Promise<{ asset: string }> }) {
  const { asset } = await context.params;
  if (asset !== "logo" && asset !== "favicon") return new NextResponse("Not found", { status: 404 });
  try {
    const rows = await query<{ value: string }>("SELECT value FROM site_settings WHERE key=$1 LIMIT 1", [`${asset}_data`]);
    const value = rows[0]?.value || "";
    const match = value.match(/^data:(image\\/(?:png|jpeg));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return new NextResponse("Not found", { status: 404 });
    const mime = match[1];
    const bytes = Buffer.from(match[2], "base64");
    const cacheControl = asset === "favicon"
      ? "public, max-age=31536000, immutable"
      : "no-store, max-age=0";
    return new NextResponse(new Uint8Array(bytes), { headers: { "Content-Type": mime, "Cache-Control": cacheControl, "X-Content-Type-Options": "nosniff" } });
  } catch {
    return new NextResponse("Image unavailable", { status: 503 });
  }
}
