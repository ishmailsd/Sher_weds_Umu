import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireFullAdmin, unauthorized } from "@/lib/guards";

/**
 * GET /api/admin/summary
 * { counts: { total, yes, no, pending, checkedIn }, recent: { title, body, createdAt }[] }
 * Frontend: /admin dashboard. Full admin only.
 */

export async function GET() {
  if (!(await requireFullAdmin())) return unauthorized();

  try {
    const [total, yes, no, pending, checkedIn, recent] = await Promise.all([
      db.inviteParty.count(),
      db.inviteParty.count({ where: { attending: "yes" } }),
      db.inviteParty.count({ where: { attending: "no" } }),
      db.inviteParty.count({ where: { attending: null } }),
      db.inviteParty.count({ where: { checkedInAt: { not: null } } }),
      db.adminNotification.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    ]);

    return NextResponse.json({
      counts: { total, yes, no, pending, checkedIn },
      recent: recent.map((n) => ({
        id: n.id,
        title: n.title,
        body: n.body,
        createdAt: n.createdAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("[admin/summary]", error);
    return NextResponse.json(
      { error: "Could not load the guest list. Check DATABASE_URL and run npx prisma db push." },
      { status: 500 }
    );
  }
}
