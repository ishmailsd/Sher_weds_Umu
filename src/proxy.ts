import { NextRequest, NextResponse } from "next/server";
import { isUsherAllowedPath } from "@/lib/adminAuth";
import { ADMIN_COOKIE, verifyAdminSession } from "@/lib/session";

/**
 * Next.js 16 proxy (middleware). Protects /admin pages only.
 * API routes check requireFullAdmin / requireStaffSession themselves.
 *
 *   /admin/login     public; logged-in users are sent onward
 *   usher            /admin/check-in only
 */

export default async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get(ADMIN_COOKIE)?.value;

  let role: "admin" | "usher" | null = null;
  if (token) {
    try {
      const session = await verifyAdminSession(token);
      role = session.role === "usher" ? "usher" : "admin";
    } catch {
      role = null;
    }
  }

  const isAuthed = role !== null;

  if (pathname === "/admin/login") {
    if (isAuthed) {
      const dest = role === "usher" ? "/admin/check-in" : "/admin";
      return NextResponse.redirect(new URL(dest, req.url));
    }
    return NextResponse.next();
  }

  if (!isAuthed) {
    return NextResponse.redirect(new URL("/admin/login", req.url));
  }

  if (role === "usher" && !isUsherAllowedPath(pathname)) {
    return NextResponse.redirect(new URL("/admin/check-in", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/admin"],
};
