import { randomBytes } from "crypto";
import { SITE_CONFIG, eventWhenLabel, eventWhereLabel } from "@/lib/constants";
import { appBaseUrl } from "@/lib/appUrl";
import { normalizePhone } from "@/lib/utils";
import type { DoorInvite, PublicInvite } from "@/lib/types";

/**
 * Invite / ticketing helpers. Server only.
 *
 * Frontend:
 *   Admin compose → whatsappInviteUrl() and invitePublicUrl()
 *   Guest QR encodes invitePublicUrl(token)
 *   Check-in parses that URL, a raw token, or a name (lookup route)
 */

export function generateInviteToken(): string {
  return randomBytes(16).toString("base64url");
}

export function invitePublicUrl(token: string): string {
  return `${appBaseUrl()}/invite/${token}`;
}

/** Full /invite/<token> URL, a trailing slash, or a bare token of 8+ chars. */
export function parseInviteToken(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  try {
    if (trimmed.includes("/invite/")) {
      const u = new URL(trimmed, appBaseUrl());
      const parts = u.pathname.split("/").filter(Boolean);
      const idx = parts.indexOf("invite");
      if (idx >= 0 && parts[idx + 1]) {
        return parts[idx + 1].replace(/[^A-Za-z0-9_-]/g, "") || null;
      }
    }
  } catch {
    /* bare token below */
  }

  const bare = trimmed.replace(/[^A-Za-z0-9_-]/g, "");
  return bare.length >= 8 ? bare : null;
}

export function whatsappInviteUrl(
  phoneInput: string,
  token: string,
  displayName: string
): string | null {
  const e164 = normalizePhone(phoneInput);
  if (!e164) return null;
  const digits = e164.replace(/\D/g, "");
  const where = eventWhereLabel();
  const text = [
    `Hi ${displayName}!`,
    ``,
    `You're invited to the wedding of ${SITE_CONFIG.couple.combinedName}.`,
    where ? `${eventWhenLabel()} · ${where}` : eventWhenLabel(),
    ``,
    `Please open your invitation and save your ticket:`,
    invitePublicUrl(token),
  ].join("\n");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

type PartyRow = {
  token: string;
  displayName: string;
  seatsAllowed: number;
  attending: string | null;
  seatsClaimed: number | null;
  guestNames: string[];
  message: string | null;
  tableNumber: string | null;
  checkedInAt: Date | null;
  checkedInCount: number;
};

export function publicInviteShape(party: PartyRow): PublicInvite {
  const attending =
    party.attending === "yes" || party.attending === "no" ? party.attending : null;
  return {
    token: party.token,
    displayName: party.displayName,
    seatsAllowed: party.seatsAllowed,
    attending,
    seatsClaimed: party.seatsClaimed,
    guestNames: party.guestNames,
    message: party.message,
    tableNumber: party.tableNumber,
    checkedIn: Boolean(party.checkedInAt),
    checkedInCount: party.checkedInCount,
    ticketUrl: invitePublicUrl(party.token),
  };
}

export function doorInviteShape(party: {
  id: string;
  token: string;
  displayName: string;
  attending: string | null;
  seatsAllowed: number;
  seatsClaimed: number | null;
  guestNames: string[];
  tableNumber: string | null;
  tableNotes: string | null;
  checkedInAt: Date | null;
  checkedInCount: number;
}): DoorInvite {
  return {
    id: party.id,
    token: party.token,
    displayName: party.displayName,
    attending: party.attending,
    seatsAllowed: party.seatsAllowed,
    seatsClaimed: party.seatsClaimed,
    guestNames: party.guestNames,
    tableNumber: party.tableNumber,
    tableNotes: party.tableNotes,
    checkedInAt: party.checkedInAt ? party.checkedInAt.toISOString() : null,
    checkedInCount: party.checkedInCount,
  };
}
