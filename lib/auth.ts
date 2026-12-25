import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ADMIN_COOKIE = "smc_admin_session";
const MEMBER_COOKIE = "smc_member_session";
const encoder = new TextEncoder();

function secretFor(kind: "admin" | "member") {
  const value = kind === "admin" ? process.env.ADMIN_SESSION_SECRET : process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error(`${kind === "admin" ? "ADMIN_SESSION_SECRET" : "AUTH_SECRET"} must be at least 32 characters.`);
  return encoder.encode(value);
}

export async function createSession(kind: "admin" | "member", payload: { sub: string; username?: string; role?: string }) {
  return new SignJWT({ ...payload, role: payload.role || kind })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(kind === "admin" ? "8h" : "30d")
    .sign(secretFor(kind));
}

export async function readSession(kind: "admin" | "member") {
  const jar = await cookies();
  const token = jar.get(kind === "admin" ? ADMIN_COOKIE : MEMBER_COOKIE)?.value;
  if (!token) return null;
  try {
    const verified = await jwtVerify(token, secretFor(kind));
    return verified.payload;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const session = await readSession("admin");
  if (!session?.sub || session.role !== "admin") redirect("/admin");
  return session;
}

export async function requireMember() {
  const session = await readSession("member");
  if (!session?.sub) redirect("/login");
  return session;
}

export const sessionCookieNames = { admin: ADMIN_COOKIE, member: MEMBER_COOKIE };
