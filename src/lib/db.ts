import { PrismaClient } from "@prisma/client";

/**
 * Prisma singleton. Cached on globalThis so Next.js dev reload does not
 * open a new MongoDB connection on every save.
 *
 *   import { db } from "@/lib/db";
 *   const party = await db.inviteParty.findUnique({ where: { token } });
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}
