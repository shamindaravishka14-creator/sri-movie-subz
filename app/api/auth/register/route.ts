import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { createSession, sessionCookieNames } from "@/lib/auth";
import { query } from "@/lib/db";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim().toLowerCase();
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.displayName || username).trim();
    const password = String(body.password || "");
    if (!/^[a-z0-9_]{3,24}$/.test(username)) return NextResponse.json({ error: "Username must be 3–24 characters (letters, numbers, underscore)." }, { status: 400 });
    if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
    if (password.length < 10) return NextResponse.json({ error: "Password must contain at least 10 characters." }, { status: 400 });
    const hash = await bcrypt.hash(password, 12);
    const rows = await query<{ id: string }>("INSERT INTO members(username,email,display_name,password_hash) VALUES($1,$2,$3,$4) RETURNING id", [username,email,name.slice(0,80),hash]);
    const token = await createSession("member", { sub: rows[0].id, username, role: "member" });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(sessionCookieNames.member, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return response;
  } catch (error) {
    const message = error instanceof Error && error.message.includes("duplicate") ? "That username or email is already registered." : error instanceof Error ? error.message : "Registration failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
