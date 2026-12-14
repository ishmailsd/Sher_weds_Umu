import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authenticateAdminCredentials } from "@/lib/adminAuth";
import { adminLoginLimiter } from "@/lib/rateLimit";
import { ADMIN_COOKIE, SESSION_COOKIE_OPTIONS, signAdminSession } from "@/lib/session";

/**
 * POST /api/admin/login
 * Body: { email, password }
 * 200 { success: true, role: "admin" | "usher" } and sets admin_session (24h).
 * Frontend: /admin/login → /admin, or /admin/check-in for an usher.
 *
 * Vercel env required: DATABASE_URL, ADMIN_SESSION_SECRET, ADMIN_EMAIL,
 * ADMIN_PASSWORD_HASH (raw bcrypt, no quotes / \$).
 */

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

    try {
      const { allowed } = await adminLoginLimiter(ip);
      if (!allowed) {
        return NextResponse.json(
          { error: "Too many attempts. Try again in 15 minutes." },
          { status: 429 }
        );
      }
    } catch (rateErr) {
      console.error("[admin/login] rate limit / database", rateErr);
      return NextResponse.json(
        {
          error:
            "Server cannot reach the database. Check DATABASE_URL on Vercel (Production).",
        },
        { status: 500 }
      );
    }

    const parsed = loginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD_HASH) {
      console.error("[admin/login] ADMIN_EMAIL / ADMIN_PASSWORD_HASH not configured");
      return NextResponse.json(
        { error: "Server configuration error: admin credentials not set." },
        { status: 500 }
      );
    }

    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!secret || secret.startsWith("generate_")) {
      console.error("[admin/login] ADMIN_SESSION_SECRET not configured");
      return NextResponse.json(
        { error: "Server configuration error: session secret not set." },
        { status: 500 }
      );
    }

    const matched = await authenticateAdminCredentials(parsed.data.email, parsed.data.password);
    if (!matched) {
      return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
    }

    const token = await signAdminSession({ sub: matched.email, role: matched.role });
    const res = NextResponse.json({ success: true, role: matched.role });
    res.cookies.set(ADMIN_COOKIE, token, { ...SESSION_COOKIE_OPTIONS, maxAge: 60 * 60 * 24 });
    return res;
  } catch (error) {
    console.error("[admin/login]", error);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
