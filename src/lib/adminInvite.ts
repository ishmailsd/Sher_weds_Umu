import { invitePublicUrl, whatsappInviteUrl } from "@/lib/invite";
import type { AdminInvite } from "@/lib/types";

/** Admin list row. Dates are left as Date; JSON turns them into ISO strings. */

export function adminInviteShape(party: {
  id: string;
  token: string;
  displayName: string;
  phone: string | null;
  email: string | null;
  seatsAllowed: number;
  attending: string | null;
  seatsClaimed: number | null;
  guestNames: string[];
  message: string | null;
  tableNumber: string | null;
  tableNotes: string | null;
  checkedInAt: Date | null;
  checkedInCount: number;
  createdAt: Date;
}): AdminInvite {
  return {
    id: party.id,
    token: party.token,
    displayName: party.displayName,
    phone: party.phone,
    email: party.email,
    seatsAllowed: party.seatsAllowed,
    attending: party.attending,
    seatsClaimed: party.seatsClaimed,
    guestNames: party.guestNames,
    message: party.message,
    tableNumber: party.tableNumber,
    tableNotes: party.tableNotes,
    checkedInAt: party.checkedInAt ? party.checkedInAt.toISOString() : null,
    checkedInCount: party.checkedInCount,
    createdAt: party.createdAt.toISOString(),
    inviteUrl: invitePublicUrl(party.token),
    whatsappUrl: party.phone
      ? whatsappInviteUrl(party.phone, party.token, party.displayName)
      : null,
  };
}
