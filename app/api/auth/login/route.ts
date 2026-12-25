import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { createSession, sessionCookieNames } from "@/lib/auth";
import { query } from "@/lib/db";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const identity = String(body.identity || "").trim().toLowerCase();
    const rows = await query<{ id: string; username: string; password_hash: string }>("SELECT id,username,password_hash FROM members WHERE username=$1 OR email=$1 LIMIT 1", [identity]);
    if (!rows[0] || !(await bcrypt.compare(String(body.password || ""), rows[0].password_hash))) return NextResponse.json({ error: "Incorrect login details." }, { status: 401 });
    const token = await createSession("member", { sub: rows[0].id, username: rows[0].username, role: "member" });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(sessionCookieNames.member, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return response;
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Sign in failed." }, { status: 500 }); }
}
