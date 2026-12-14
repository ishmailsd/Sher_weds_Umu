/**
 * Bookmark of this phone's invite token.
 * Set when /invite/[token] loads. The homepage Ticket button reads it.
 * Not a security boundary — the URL is the credential.
 */

export const INVITE_TOKEN_STORAGE_KEY = "sher_wed_invite_token";

function clean(token: string): string {
  return token.replace(/[^A-Za-z0-9_-]/g, "");
}

export function rememberInviteToken(token: string): void {
  if (typeof window === "undefined") return;
  const value = clean(token);
  if (value.length < 8) return;
  try {
    window.localStorage.setItem(INVITE_TOKEN_STORAGE_KEY, value);
  } catch {
    /* private mode */
  }
}

export function readRememberedInviteToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(INVITE_TOKEN_STORAGE_KEY);
    if (!raw) return null;
    const value = clean(raw);
    return value.length >= 8 ? value : null;
  } catch {
    return null;
  }
}

export function forgetInviteToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(INVITE_TOKEN_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
