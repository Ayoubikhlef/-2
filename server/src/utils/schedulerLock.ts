import crypto from 'crypto';
import { prisma } from './prisma';

/**
 * Database-backed lease for scheduled jobs.
 *
 * Render runs one instance today, but the moment a second one starts (paid
 * plan, deploy overlap or a manual clone) every interval in index.ts would run
 * twice. A conditional upsert picks exactly one owner for each tick, so the
 * stale-order sweep, WhatsApp confirmations and daily backup stay single-run
 * even with horizontal scaling.
 */

const instanceToken = crypto.randomUUID();
let tableReady: boolean | null = null;

export async function ensureSchedulerLockTable(): Promise<boolean> {
  if (tableReady !== null) return tableReady;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "SchedulerLock" (
        "name" TEXT NOT NULL,
        "token" TEXT NOT NULL,
        "expiresAt" TIMESTAMP(3) NOT NULL,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "SchedulerLock_pkey" PRIMARY KEY ("name")
      )
    `);
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "SchedulerLock_expiresAt_idx" ON "SchedulerLock" ("expiresAt")`
    );
    tableReady = true;
  } catch (err) {
    tableReady = false;
    console.warn('[Scheduler] Lock table unavailable; jobs run per instance:', (err as Error)?.message || err);
  }
  return tableReady;
}

/**
 * Run `task` only if this instance acquired the named lease. Returns true when
 * the task ran, false when another instance owned the lease.
 */
export async function runWithSchedulerLock(
  name: string,
  task: () => Promise<unknown>,
  ttlMs = 5 * 60_000
): Promise<boolean> {
  if (!(await ensureSchedulerLockTable())) {
    await task();
    return true;
  }

  const token = `${instanceToken}:${crypto.randomUUID()}`;
  const expiresAt = new Date(Date.now() + Math.max(10_000, ttlMs));

  try {
    const acquired = await prisma.$queryRaw<Array<{ name: string }>>`
      INSERT INTO "SchedulerLock" ("name", "token", "expiresAt", "updatedAt")
      VALUES (${name}, ${token}, ${expiresAt}, NOW())
      ON CONFLICT ("name") DO UPDATE
      SET "token" = EXCLUDED."token",
          "expiresAt" = EXCLUDED."expiresAt",
          "updatedAt" = NOW()
      WHERE "SchedulerLock"."expiresAt" < NOW()
      RETURNING "name"
    `;
    if (!acquired.length) return false;
  } catch (err) {
    console.warn(`[Scheduler] Could not acquire ${name}; running locally:`, (err as Error)?.message || err);
    await task();
    return true;
  }

  try {
    await task();
    return true;
  } finally {
    await prisma
      .$executeRaw`
        UPDATE "SchedulerLock"
        SET "expiresAt" = NOW(), "updatedAt" = NOW()
        WHERE "name" = ${name} AND "token" = ${token}
      `
      .catch(() => undefined);
  }
}
