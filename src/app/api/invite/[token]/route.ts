import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { publicInviteShape } from "@/lib/invite";

/**
 * GET   /api/invite/[token]  — ticket + reply state (PublicInvite)
 * PATCH /api/invite/[token]  — guest reply
 *
 *   { attending: "yes" | "no", seatsClaimed?, guestNames?, message? }
 *
 * Frontend: the ticket sheet on / and /invite/[token].
 * Yes reveals the QR. No clears seats and names. Check-in counts stay.
 * There is no public RSVP on the homepage.
 */

type Ctx = { params: Promise<{ token: string }> };

const rsvpSchema = z.object({
  attending: z.enum(["yes", "no"]),
  seatsClaimed: z.coerce.number().int().min(1).max(20).optional(),
  guestNames: z.array(z.string().max(80)).max(20).optional(),
  message: z.string().max(500).optional(),
});

export async function GET(_req: NextRequest, ctx: Ctx) {
  const { token } = await ctx.params;
  try {
    const party = await db.inviteParty.findUnique({ where: { token } });
    if (!party) {
      return NextResponse.json({ error: "Invite not found." }, { status: 404 });
    }
    return NextResponse.json({ invite: publicInviteShape(party) });
  } catch (error) {
    console.error("[invite/get]", error);
    return NextResponse.json({ error: "Could not load this invite." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const { token } = await ctx.params;
  try {
    const party = await db.inviteParty.findUnique({ where: { token } });
    if (!party) {
      return NextResponse.json({ error: "Invite not found." }, { status: 404 });
    }

    const parsed = rsvpSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid reply." }, { status: 400 });
    }

    const data = parsed.data;
    const isYes = data.attending === "yes";
    const seatsClaimed = isYes
      ? Math.min(party.seatsAllowed, data.seatsClaimed ?? party.seatsAllowed)
      : null;

    const updated = await db.inviteParty.update({
      where: { id: party.id },
      data: {
        attending: data.attending,
        seatsClaimed,
        guestNames: isYes
          ? (data.guestNames ?? []).map((n) => n.trim()).filter(Boolean)
          : [],
        message: data.message?.trim() || null,
      },
    });

    await db.adminNotification.create({
      data: {
        type: "rsvp",
        title: isYes
          ? `${updated.displayName} is coming (${seatsClaimed})`
          : `${updated.displayName} can't make it`,
        body: data.message?.trim() || null,
        relatedId: updated.id,
      },
    });

    return NextResponse.json({ invite: publicInviteShape(updated) });
  } catch (error) {
    console.error("[invite/patch]", error);
    return NextResponse.json({ error: "Could not save your reply." }, { status: 500 });
  }
}
