import { NextRequest, NextResponse } from "next/server";
import { readSession } from "@/lib/auth";
import { query } from "@/lib/db";
export const runtime = "nodejs";
type Context = { params: Promise<{ mediaId: string }> };
export async function POST(request: NextRequest, context: Context) {
  const session = await readSession("member");
  if (!session?.sub) return NextResponse.json({ error: "Sign in to rate titles." }, { status: 401 });
  const { mediaId } = await context.params;
  try {
    const rating = Number((await request.json()).rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 10) return NextResponse.json({ error: "Choose a rating from 1 to 10." }, { status: 400 });
    await query("INSERT INTO ratings(member_id,media_id,rating) VALUES($1,$2,$3) ON CONFLICT(member_id,media_id) DO UPDATE SET rating=EXCLUDED.rating,created_at=NOW()", [session.sub,mediaId,rating]);
    await query("UPDATE media SET user_rating_average=(SELECT ROUND(AVG(rating)::numeric,1) FROM ratings WHERE media_id=$1),user_rating_count=(SELECT COUNT(*) FROM ratings WHERE media_id=$1) WHERE id=$1", [mediaId]);
    return NextResponse.json({ ok: true });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save rating." }, { status: 500 }); }
}
