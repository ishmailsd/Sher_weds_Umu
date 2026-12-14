import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE, verifyAdminSession, type AdminRole, type AdminSessionPayload } from "@/lib/session";

/**
 *   admin — compose invites, dashboard
 *   usher — check-in and lookup only
 * A cookie minted without `role` is treated as admin.
 */

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  try {
    const session = await verifyAdminSession(token);
    if (!session.role) {
      return { ...session, role: "admin" as AdminRole };
    }
    return session;
  } catch {
    return null;
  }
}

export async function requireStaffSession(): Promise<AdminSessionPayload | null> {
  return getAdminSession();
}

export async function requireFullAdmin(): Promise<AdminSessionPayload | null> {
  const session = await getAdminSession();
  if (!session || session.role === "usher") return null;
  return session;
}

export function unauthorized() {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}
