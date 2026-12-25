import { NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
export const runtime = "nodejs";
export async function GET() {
  if (!(await readSession("admin"))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try { return NextResponse.json(await query("SELECT * FROM media_requests ORDER BY created_at DESC LIMIT 200")); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load requests." }, { status: 500 }); }
}
