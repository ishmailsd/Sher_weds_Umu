import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Normalize a phone number to E.164.
 * Default country: Sierra Leone (+232), same as the Kisheku invite.
 *
 *   "076 123 456"   → "+23276123456"
 *   "+44 7911 …"    → "+447911…"
 *
 * Returns null if the result is not a plausible E.164 number.
 * Callers may still store the raw string when WhatsApp needs a best effort.
 */
export function normalizePhone(input: string, defaultCountryCode = "232"): string | null {
  let digits = input.replace(/[^\d+]/g, "");

  if (digits.startsWith("00")) {
    digits = `+${digits.slice(2)}`;
  } else if (digits.startsWith("0")) {
    digits = `+${defaultCountryCode}${digits.slice(1)}`;
  } else if (!digits.startsWith("+")) {
    digits = digits.length > 9 ? `+${digits}` : `+${defaultCountryCode}${digits}`;
  }

  return /^\+\d{8,15}$/.test(digits) ? digits : null;
}
