import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireStaffSession, unauthorized } from "@/lib/guards";
import { doorInviteShape, parseInviteToken } from "@/lib/invite";

/**
 * GET /api/admin/invites/lookup?q=<token | invite URL | guest name>
 *
 * Token/URL → one party.
 * Name (2+ letters) → displayName or guestNames, in memory (wedding-scale list).
 * One hit returns { invite, matches: [] }. Several return { invite: null, matches }.
 *
 * Frontend: /admin/check-in. Staff (admin or usher). Does not mark anyone in.
 */

export async function GET(req: NextRequest) {
  if (!(await requireStaffSession())) return unauthorized();

  const q = (req.nextUrl.searchParams.get("q") ?? "").trim();
  if (!q) {
    return NextResponse.json(
      { error: "Enter a ticket link, token, or guest name." },
      { status: 400 }
    );
  }

  try {
    const token = parseInviteToken(q);
    if (token && (q.includes("/invite/") || token.length >= 16)) {
      const party = await db.inviteParty.findUnique({ where: { token } });
      if (!party) {
        return NextResponse.json({ error: "Invite not found." }, { status: 404 });
      }
      return NextResponse.json({ invite: doorInviteShape(party), matches: [] });
    }

    if (q.length < 2) {
      return NextResponse.json(
        { error: "Type at least 2 letters of the guest name." },
        { status: 400 }
      );
    }

    const all = await db.inviteParty.findMany({ orderBy: { displayName: "asc" }, take: 500 });
    const needle = q.toLowerCase();
    const matches = all
      .filter((p) => {
        if (p.displayName.toLowerCase().includes(needle)) return true;
        return p.guestNames.some((n) => n.toLowerCase().includes(needle));
      })
      .sort((a, b) => {
        const rank = (x: string | null) => (x === "yes" ? 0 : x === "no" ? 2 : 1);
        const d = rank(a.attending) - rank(b.attending);
        if (d !== 0) return d;
        return a.displayName.localeCompare(b.displayName);
      })
      .slice(0, 20);

    if (matches.length === 0) {
      return NextResponse.json(
        { error: "No guest matched that name. Try the ticket link." },
        { status: 404 }
      );
    }

    if (matches.length === 1) {
      return NextResponse.json({ invite: doorInviteShape(matches[0]!), matches: [] });
    }

    return NextResponse.json({
      invite: null,
      matches: matches.map(doorInviteShape),
    });
  } catch (error) {
    console.error("[admin/lookup]", error);
    return NextResponse.json({ error: "Could not search invites." }, { status: 500 });
  }
}
