import { NextResponse } from "next/server";
import { ADMIN_COOKIE, SESSION_COOKIE_OPTIONS } from "@/lib/session";

/** POST /api/admin/logout — clears admin_session. Frontend then goes to /admin/login. */

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(ADMIN_COOKIE, "", { ...SESSION_COOKIE_OPTIONS, maxAge: 0 });
  return res;
}
