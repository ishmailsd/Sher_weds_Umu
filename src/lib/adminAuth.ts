import bcrypt from "bcryptjs";
import type { AdminRole } from "@/lib/session";

/**
 * Env credentials. No user table.
 *
 *   ADMIN_EMAIL + ADMIN_PASSWORD_HASH → full admin
 *   USHER_EMAIL + USHER_PASSWORD_HASH → check-in only (optional)
 *
 * Local .env.local: escape $ as \$ inside double quotes.
 * Vercel: paste the raw bcrypt hash.
 */

export function normalizePasswordHash(raw: string): string {
  let h = raw.trim();
  if (
    (h.startsWith('"') && h.endsWith('"')) ||
    (h.startsWith("'") && h.endsWith("'"))
  ) {
    h = h.slice(1, -1);
  }
  return h.replace(/\\\$/g, "$").trim();
}

const CREDENTIAL_SOURCES: { role: AdminRole; emailEnv: string; hashEnv: string }[] = [
  { role: "admin", emailEnv: "ADMIN_EMAIL", hashEnv: "ADMIN_PASSWORD_HASH" },
  { role: "usher", emailEnv: "USHER_EMAIL", hashEnv: "USHER_PASSWORD_HASH" },
];

export async function authenticateAdminCredentials(
  emailRaw: string,
  password: string
): Promise<{ email: string; role: AdminRole } | null> {
  const email = emailRaw.trim().toLowerCase();
  let matched: { email: string; role: AdminRole } | null = null;

  for (const source of CREDENTIAL_SOURCES) {
    const configuredEmail = process.env[source.emailEnv];
    const hashRaw = process.env[source.hashEnv];
    if (!configuredEmail || !hashRaw) continue;

    const hash = normalizePasswordHash(hashRaw);
    if (!hash.startsWith("$2")) {
      console.error(
        `[admin/login] ${source.hashEnv} is not a bcrypt hash. On Vercel paste the raw hash, no quotes or \\$.`
      );
      continue;
    }

    const emailMatches = email === configuredEmail.trim().toLowerCase();
    const passwordMatches = await bcrypt.compare(password, hash);
    if (emailMatches && passwordMatches && !matched) {
      matched = { email, role: source.role };
    }
  }

  return matched;
}

export const USHER_ALLOWED_PATHS = new Set(["/admin/check-in"]);

export function isUsherAllowedPath(pathname: string): boolean {
  if (USHER_ALLOWED_PATHS.has(pathname)) return true;
  if (pathname.endsWith("/") && USHER_ALLOWED_PATHS.has(pathname.slice(0, -1))) {
    return true;
  }
  return false;
}
