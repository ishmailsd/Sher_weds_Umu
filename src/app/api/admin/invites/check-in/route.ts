import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireStaffSession, unauthorized } from "@/lib/guards";
import { doorInviteShape, parseInviteToken } from "@/lib/invite";

/**
 * POST /api/admin/invites/check-in
 * Body: { tokenOrUrl: string, count?: number }
 *
 * Only attending=yes can enter. count adds to checkedInCount, capped at
 * seatsClaimed (or seatsAllowed). Partial arrivals are allowed.
 *
 * Frontend: /admin/check-in. Admin or usher.
 */

const schema = z.object({
  tokenOrUrl: z.string().min(1),
  count: z.coerce.number().int().min(1).max(20).optional(),
});

export async function POST(req: NextRequest) {
  if (!(await requireStaffSession())) return unauthorized();

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "A ticket link or token is required." }, { status: 400 });
  }

  const token = parseInviteToken(parsed.data.tokenOrUrl);
  if (!token) {
    return NextResponse.json({ error: "Could not read that ticket." }, { status: 400 });
  }

  try {
    const party = await db.inviteParty.findUnique({ where: { token } });
    if (!party) {
      return NextResponse.json({ error: "Invite not found." }, { status: 404 });
    }

    if (party.attending !== "yes") {
      return NextResponse.json(
        {
          error:
            party.attending === "no"
              ? "This guest declined — not a valid ticket."
              : "This guest has not replied yes yet.",
          invite: doorInviteShape(party),
        },
        { status: 409 }
      );
    }

    const expected = party.seatsClaimed ?? party.seatsAllowed;
    const already = party.checkedInCount;
    if (already >= expected) {
      return NextResponse.json({
        alreadyCheckedIn: true,
        justCheckedIn: false,
        invite: doorInviteShape(party),
        message: `Already in (${already}/${expected}).`,
      });
    }

    const add = parsed.data.count ?? expected - already;
    const nextCount = Math.min(expected, already + Math.max(1, add));

    const updated = await db.inviteParty.update({
      where: { id: party.id },
      data: {
        checkedInCount: nextCount,
        checkedInAt: party.checkedInAt ?? new Date(),
      },
    });

    const table = updated.tableNumber ? ` · Table ${updated.tableNumber}` : "";
    return NextResponse.json({
      alreadyCheckedIn: false,
      justCheckedIn: true,
      invite: doorInviteShape(updated),
      message: `Checked in ${nextCount}/${expected} — ${updated.displayName}${table}`,
    });
  } catch (error) {
    console.error("[admin/check-in]", error);
    return NextResponse.json({ error: "Could not check in." }, { status: 500 });
  }
}
