import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { adminInviteShape } from "@/lib/adminInvite";
import { requireFullAdmin, unauthorized } from "@/lib/guards";
import { normalizePhone } from "@/lib/utils";

/**
 * PATCH  /api/admin/invites/[id] — name, seats, phone, email, table
 * DELETE /api/admin/invites/[id] — kills the old link
 *
 * Frontend: /admin/invites. Shrinking seatsAllowed also caps seatsClaimed.
 */

const patchSchema = z.object({
  displayName: z.string().trim().min(1).max(120).optional(),
  seatsAllowed: z.coerce.number().int().min(1).max(20).optional(),
  phone: z.string().max(25).nullable().optional(),
  email: z.union([z.string().email(), z.literal(""), z.null()]).optional(),
  /** Digits only, empty/null to clear. */
  tableNumber: z
    .union([
      z.string().max(10).regex(/^\d*$/, "Table must be digits only"),
      z.literal(""),
      z.null(),
    ])
    .optional(),
  tableNotes: z.string().max(200).nullable().optional(),
});

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!(await requireFullAdmin())) return unauthorized();
  const { id } = await ctx.params;

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid invite." }, { status: 400 });
  }

  try {
    const existing = await db.inviteParty.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Invite not found." }, { status: 404 });
    }

    const d = parsed.data;
    let phone = existing.phone;
    if (d.phone !== undefined) {
      const raw = d.phone?.trim() || "";
      phone = raw ? normalizePhone(raw) || raw : null;
    }

    let email = existing.email;
    if (d.email !== undefined) {
      email = d.email?.trim().toLowerCase() || null;
    }

    const nextSeats = d.seatsAllowed ?? existing.seatsAllowed;
    const seatsClaimed =
      d.seatsAllowed !== undefined &&
      existing.seatsClaimed != null &&
      existing.seatsClaimed > nextSeats
        ? nextSeats
        : undefined;

    const party = await db.inviteParty.update({
      where: { id },
      data: {
        displayName: d.displayName,
        seatsAllowed: d.seatsAllowed,
        ...(seatsClaimed !== undefined ? { seatsClaimed } : {}),
        phone,
        email,
        tableNumber:
          d.tableNumber === undefined ? undefined : d.tableNumber?.trim() || null,
        tableNotes:
          d.tableNotes === undefined ? undefined : d.tableNotes?.trim() || null,
      },
    });

    return NextResponse.json({ invite: adminInviteShape(party) });
  } catch (error) {
    console.error("[admin/invites/patch]", error);
    return NextResponse.json({ error: "Could not update the invite." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  if (!(await requireFullAdmin())) return unauthorized();
  const { id } = await ctx.params;
  try {
    await db.inviteParty.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invite not found." }, { status: 404 });
  }
}
