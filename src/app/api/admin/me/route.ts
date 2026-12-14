import { NextResponse } from "next/server";
import { getAdminSession, unauthorized } from "@/lib/guards";

/** GET /api/admin/me → { email, role }. Admin sidebar uses this to hide compose from ushers. */

export async function GET() {
  const session = await getAdminSession();
  if (!session) return unauthorized();
  return NextResponse.json({
    email: session.sub,
    role: session.role === "usher" ? "usher" : "admin",
  });
}
