import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export async function POST(request: NextRequest) {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const kind = request.nextUrl.searchParams.get("type");
    if (kind !== "logo" && kind !== "favicon") return NextResponse.json({ error: "Invalid image type." }, { status: 400 });
    const form = await request.formData();
    const file = form.get("asset");
    if (!(file instanceof File)) return NextResponse.json({ error: "PNG file එකක් තෝරන්න." }, { status: 400 });
    const maxBytes = kind === "logo" ? 1536 * 1024 : 512 * 1024;
    if (file.size > maxBytes) return NextResponse.json({ error: kind === "logo" ? "Logo එක 1.5 MB ට වඩා කුඩා විය යුතුයි." : "Favicon එක 512 KB ට වඩා කුඩා විය යුතුයි." }, { status: 400 });
    if (file.type !== "image/png" || !file.name.toLowerCase().endsWith(".png")) return NextResponse.json({ error: "PNG format එකේ image එකක් පමණක් upload කරන්න." }, { status: 400 });
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.length < 24 || !bytes.subarray(0, 8).equals(PNG_SIGNATURE)) return NextResponse.json({ error: "මෙය වලංගු PNG image එකක් නොවේ." }, { status: 400 });
    const width = bytes.readUInt32BE(16);
    const height = bytes.readUInt32BE(20);
    const expected = kind === "logo" ? [760, 180] : [512, 512];
    if (width !== expected[0] || height !== expected[1]) return NextResponse.json({ error: `${kind === "logo" ? "Header Logo" : "Favicon"} image එකේ size එක ${expected[0]} × ${expected[1]} px විය යුතුයි. දැන් තියෙන්නේ ${width} × ${height} px.` }, { status: 400 });
    const dataUrl = `data:image/png;base64,${bytes.toString("base64")}`;
    await query("INSERT INTO site_settings(key,value,updated_at) VALUES($1,$2,NOW()) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value,updated_at=NOW()", [`${kind}_data`, dataUrl]);
    return NextResponse.json({ ok: true, type: kind, width, height });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to upload image." }, { status: 500 });
  }
}
