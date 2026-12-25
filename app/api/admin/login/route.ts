import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { createSession, sessionCookieNames } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();
    const expectedUser = process.env.ADMIN_USERNAME;
    const hash = process.env.ADMIN_PASSWORD_HASH;
    if (!expectedUser || !hash || !password || username !== expectedUser || !(await bcrypt.compare(String(password), hash))) {
      return NextResponse.json({ error: "Invalid admin username or password." }, { status: 401 });
    }
    const token = await createSession("admin", { sub: "admin", username, role: "admin" });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(sessionCookieNames.admin, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 8 });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to sign in.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
