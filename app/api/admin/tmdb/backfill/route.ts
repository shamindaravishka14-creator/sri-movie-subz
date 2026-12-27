import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { backfillExistingMovies } from "@/lib/tmdb";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  if (!(await readSession("admin"))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json().catch(() => ({}));
    const offset = Math.max(0, Number.isSafeInteger(Number(body.offset)) ? Number(body.offset) : 0);
    const result = await backfillExistingMovies(offset, 5);
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update existing movies." },
      { status: 500 },
    );
  }
}
