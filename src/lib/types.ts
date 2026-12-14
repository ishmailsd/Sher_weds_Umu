/**
 * Wire shapes shared by API routes and the React pages.
 * Dates are ISO strings once they have been through JSON.
 */

export type PublicInvite = {
  token: string;
  displayName: string;
  seatsAllowed: number;
  attending: "yes" | "no" | null;
  seatsClaimed: number | null;
  guestNames: string[];
  message: string | null;
  tableNumber: string | null;
  checkedIn: boolean;
  checkedInCount: number;
  ticketUrl: string;
};

export type AdminInvite = {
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
  checkedInAt: string | null;
  checkedInCount: number;
  createdAt: string;
  inviteUrl: string;
  whatsappUrl: string | null;
};

/** Door card — no phone or email. */
export type DoorInvite = {
  id: string;
  token: string;
  displayName: string;
  attending: string | null;
  seatsAllowed: number;
  seatsClaimed: number | null;
  guestNames: string[];
  tableNumber: string | null;
  tableNotes: string | null;
  checkedInAt: string | null;
  checkedInCount: number;
};
