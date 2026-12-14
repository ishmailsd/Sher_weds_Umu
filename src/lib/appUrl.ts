/**
 * Public origin for invite links, WhatsApp text, and ticket QR codes.
 *
 * Set NEXT_PUBLIC_APP_URL (no trailing slash) before sending any link.
 * Production must not fall back to localhost — that would ship dead links.
 * There is no canonical domain yet, so a missing production URL is called out
 * in the log and the Vercel host is used when one exists.
 */

export function appBaseUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/^https?:\/\//, "")}`;
  }

  if (process.env.NODE_ENV === "production") {
    console.error(
      "[appUrl] NEXT_PUBLIC_APP_URL is unset in production. Invite links will be wrong."
    );
  }

  return "http://localhost:3000";
}
