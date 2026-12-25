import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
export const runtime = "nodejs";
export async function GET() {
  const session = await readSession("member");
  if (!session?.sub) return NextResponse.json({ error: "Sign in to view your list." }, { status: 401 });
  try { return NextResponse.json(await query("SELECT m.* FROM favorites f JOIN media m ON m.id=f.media_id WHERE f.member_id=$1 ORDER BY f.created_at DESC", [session.sub])); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load favorites." }, { status: 500 }); }
}
