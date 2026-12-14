import { db } from "@/lib/db";

/**
 * Fixed-window counter in MongoDB (`rate_limit_entries`).
 * At wedding scale, expired rows are overwritten on the next attempt.
 */

export async function checkRateLimit(key: string, max: number, windowMs: number) {
  const now = new Date();
  const entry = await db.rateLimitEntry.findUnique({ where: { key } });

  if (!entry || now.getTime() - entry.windowStart.getTime() > windowMs) {
    await db.rateLimitEntry.upsert({
      where: { key },
      create: { key, count: 1, windowStart: now },
      update: { count: 1, windowStart: now },
    });
    return { allowed: true, remaining: max - 1 };
  }

  if (entry.count >= max) {
    return { allowed: false, remaining: 0 };
  }

  await db.rateLimitEntry.update({
    where: { key },
    data: { count: { increment: 1 } },
  });
  return { allowed: true, remaining: max - entry.count - 1 };
}

/** 5 admin login attempts per IP per 15 minutes. */
export const adminLoginLimiter = (ip: string) =>
  checkRateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000);
