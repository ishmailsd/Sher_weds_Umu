import { SignJWT, jwtVerify, type JWTPayload } from "jose";

/**
 * Admin session cookie (jose — works in src/proxy.ts on the Edge runtime).
 *
 * Cookie, set by POST /api/admin/login:
 *   httpOnly, sameSite=lax, secure in production, path=/, 24h
 */

export type AdminRole = "admin" | "usher";

export interface AdminSessionPayload extends JWTPayload {
  sub: string;
  role?: AdminRole;
}

export const ADMIN_COOKIE = "admin_session";

function secretKey(): Uint8Array {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.startsWith("generate_")) {
    throw new Error("ADMIN_SESSION_SECRET is not configured — set it in .env.local");
  }
  return new TextEncoder().encode(secret);
}

export async function signAdminSession(payload: { sub: string; role: AdminRole }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(secretKey());
}

export async function verifyAdminSession(token: string) {
  const { payload } = await jwtVerify(token, secretKey());
  return payload as AdminSessionPayload;
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};
