import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function jpegDimensions(bytes: Buffer): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] !== 0xff) { offset++; continue; }
    while (offset < bytes.length && bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > bytes.length) break;
    const length = bytes.readUInt16BE(offset);
    if (length < 2 || offset + length > bytes.length) break;
    if ([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)) {
      if (length < 7) return null;
      return { height: bytes.readUInt16BE(offset + 3), width: bytes.readUInt16BE(offset + 5) };
    }
    offset += length;
  }
  return null;
}

export async function POST(request: NextRequest) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const kind = request.nextUrl.searchParams.get("type");
    if (kind !== "logo" && kind !== "favicon") return NextResponse.json({ error: "Invalid image type." }, { status: 400 });
    const form = await request.formData();
    const file = form.get("asset");
    if (!(file instanceof File)) return NextResponse.json({ error: "PNG හෝ JPG image එකක් තෝරන්න." }, { status: 400 });
    const maxBytes = kind === "logo" ? 1536 * 1024 : 512 * 1024;
    if (file.size > maxBytes) return NextResponse.json({ error: kind === "logo" ? "Logo එක 1.5 MB ට වඩා කුඩා විය යුතුයි." : "Favicon එක 512 KB ට වඩා කුඩා විය යුතුයි." }, { status: 400 });
    const name = file.name.toLowerCase();
    const isPng = file.type === "image/png" && name.endsWith(".png");
    const isJpeg = (file.type === "image/jpeg" || file.type === "image/jpg") && (name.endsWith(".jpg") || name.endsWith(".jpeg"));
    if (!isPng && !isJpeg) return NextResponse.json({ error: "PNG, JPG හෝ JPEG format එකේ image එකක් පමණක් upload කරන්න." }, { status: 400 });
    const bytes = Buffer.from(await file.arrayBuffer());
    let dimensions: { width: number; height: number } | null = null;
    if (isPng && bytes.length >= 24 && bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
      dimensions = { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
    } else if (isJpeg) {
      dimensions = jpegDimensions(bytes);
    }
    if (!dimensions) return NextResponse.json({ error: "මෙය වලංගු PNG/JPG image එකක් නොවේ." }, { status: 400 });
    const expected = kind === "logo" ? [760, 180] : [512, 512];
    if (dimensions.width !== expected[0] || dimensions.height !== expected[1]) return NextResponse.json({ error: `${kind === "logo" ? "Header Logo" : "Favicon"} image එකේ size එක ${expected[0]} × ${expected[1]} px විය යුතුයි. දැන් තියෙන්නේ ${dimensions.width} × ${dimensions.height} px.` }, { status: 400 });
    const mime = isPng ? "image/png" : "image/jpeg";
    const dataUrl = `data:${mime};base64,${bytes.toString("base64")}`;
    await query("INSERT INTO site_settings(key,value,updated_at) VALUES($1,$2,NOW()) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()", [`${kind}_data`, dataUrl]);
    return NextResponse.json({ ok: true, type: kind, width: dimensions.width, height: dimensions.height, format: isPng ? "PNG" : "JPG" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to upload image." }, { status: 500 });
  }
}
