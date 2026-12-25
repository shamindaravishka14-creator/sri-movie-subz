import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
export const runtime = "nodejs";
type Context = { params: Promise<{ mediaId: string }> };
export async function POST(_request: Request, context: Context) {
  const session = await readSession("member");
  if (!session?.sub) return NextResponse.json({ error: "Sign in to save favorites." }, { status: 401 });
  const { mediaId } = await context.params;
  try { await query("INSERT INTO favorites(member_id,media_id) VALUES($1,$2) ON CONFLICT DO NOTHING", [session.sub,mediaId]); return NextResponse.json({ ok: true }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save favorite." }, { status: 500 }); }
}
export async function DELETE(_request: Request, context: Context) {
  const session = await readSession("member");
  if (!session?.sub) return NextResponse.json({ error: "Sign in to manage favorites." }, { status: 401 });
  const { mediaId } = await context.params;
  try { await query("DELETE FROM favorites WHERE member_id=$1 AND media_id=$2", [session.sub,mediaId]); return NextResponse.json({ ok: true }); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to remove favorite." }, { status: 500 }); }
}
