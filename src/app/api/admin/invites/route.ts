import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { adminInviteShape } from "@/lib/adminInvite";
import { requireFullAdmin, unauthorized } from "@/lib/guards";
import { generateInviteToken } from "@/lib/invite";
import { normalizePhone } from "@/lib/utils";

/**
 * GET  /api/admin/invites → { invites }
 * POST /api/admin/invites
 *   { displayName, seatsAllowed, phone?, email?, tableNumber?, tableNotes?, forceDuplicate? }
 *   200 { invite, inviteUrl, whatsappUrl }
 *   409 { error, code: "DUPLICATE_CONTACT", matches } unless forceDuplicate
 *
 * Frontend: /admin/invites. Same token is reused to resend — do not create
 * a second party to send the link again.
 */

const createSchema = z.object({
  displayName: z.string().trim().min(1).max(120),
  seatsAllowed: z.coerce.number().int().min(1).max(20),
  phone: z.string().max(25).optional().or(z.literal("")),
  email: z.union([z.string().email(), z.literal("")]).optional(),
  /** Digits only, or empty when tables are unused. */
  tableNumber: z
    .string()
    .max(10)
    .regex(/^\d*$/, "Table must be digits only")
    .optional()
    .or(z.literal("")),
  tableNotes: z.string().max(200).optional().or(z.literal("")),
  forceDuplicate: z.boolean().optional(),
});

export async function GET() {
  if (!(await requireFullAdmin())) return unauthorized();
  try {
    const invites = await db.inviteParty.findMany({ orderBy: { createdAt: "desc" } });
    return NextResponse.json({ invites: invites.map(adminInviteShape) });
  } catch (error) {
    console.error("[admin/invites/get]", error);
    return NextResponse.json({ error: "Could not load invites." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await requireFullAdmin())) return unauthorized();

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid invite." }, { status: 400 });
  }

  const d = parsed.data;
  const phoneRaw = d.phone?.trim() || "";
  const phone = phoneRaw ? normalizePhone(phoneRaw) || phoneRaw : null;
  const email = d.email?.trim().toLowerCase() || null;

  try {
    if (!d.forceDuplicate && (phone || email)) {
      const or: { phone?: string; email?: string }[] = [];
      if (phone) {
        or.push({ phone });
        if (phoneRaw && phoneRaw !== phone) or.push({ phone: phoneRaw });
      }
      if (email) or.push({ email });

      const matches = await db.inviteParty.findMany({
        where: { OR: or },
        orderBy: { createdAt: "desc" },
        take: 10,
      });

      if (matches.length > 0) {
        return NextResponse.json(
          {
            error: "An invite already exists for this phone or email.",
            code: "DUPLICATE_CONTACT",
            matches: matches.map(adminInviteShape),
          },
          { status: 409 }
        );
      }
    }

    let token = generateInviteToken();
    for (let i = 0; i < 5; i++) {
      const clash = await db.inviteParty.findUnique({ where: { token } });
      if (!clash) break;
      token = generateInviteToken();
    }

    const party = await db.inviteParty.create({
      data: {
        token,
        displayName: d.displayName,
        seatsAllowed: d.seatsAllowed,
        phone,
        email,
        tableNumber: d.tableNumber?.trim() || null,
        tableNotes: d.tableNotes?.trim() || null,
      },
    });

    const invite = adminInviteShape(party);
    return NextResponse.json({
      invite,
      inviteUrl: invite.inviteUrl,
      whatsappUrl: invite.whatsappUrl,
    });
  } catch (error) {
    console.error("[admin/invites/post]", error);
    return NextResponse.json({ error: "Could not create the invite." }, { status: 500 });
  }
}
