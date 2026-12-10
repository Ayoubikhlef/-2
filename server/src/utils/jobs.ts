import crypto from 'crypto';
import { prisma } from './prisma';

/**
 * Durable job queue for side effects that must not slow down a customer
 * request or be lost when an instance restarts.
 *
 * Rows live in Postgres and are claimed with FOR UPDATE SKIP LOCKED, so any
 * number of API instances can drain the same queue. Handlers are ordinary
 * async functions registered at boot.
 */

type JobRow = {
  id: string;
  type: string;
  payload: any;
  attempts: number;
  maxAttempts: number;
};

type Handler = (payload: any, job: { id: string; type: string; attempt: number }) => Promise<void>;

const handlers = new Map<string, Handler>();
let tableReady: boolean | null = null;
let worker: NodeJS.Timeout | null = null;
let ticking = false;

export async function ensureJobsTable(): Promise<boolean> {
  if (tableReady !== null) return tableReady;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "BackgroundJob" (
        "id" TEXT NOT NULL,
        "type" TEXT NOT NULL,
        "payload" JSONB NOT NULL,
        "status" TEXT NOT NULL DEFAULT 'pending',
        "attempts" INTEGER NOT NULL DEFAULT 0,
        "maxAttempts" INTEGER NOT NULL DEFAULT 5,
        "runAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "lockedAt" TIMESTAMP(3),
        "lastError" TEXT,
        "dedupeKey" TEXT,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "BackgroundJob_pkey" PRIMARY KEY ("id")
      )
    `);
    await prisma.$executeRawUnsafe(
      `CREATE UNIQUE INDEX IF NOT EXISTS "BackgroundJob_dedupeKey_key" ON "BackgroundJob" ("dedupeKey")`
    );
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "BackgroundJob_status_runAt_idx" ON "BackgroundJob" ("status", "runAt")`
    );
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "BackgroundJob_type_status_idx" ON "BackgroundJob" ("type", "status")`
    );
    tableReady = true;
  } catch (err) {
    tableReady = false;
    console.warn('[Jobs] Queue table unavailable; side effects stay synchronous:', (err as Error)?.message || err);
  }
  return tableReady;
}

export function registerJobHandler(type: string, handler: Handler) {
  handlers.set(type, handler);
}

export type EnqueueOptions = {
  /** A repeated key is ignored, which makes enqueue itself idempotent. */
  dedupeKey?: string;
  runAt?: Date;
  maxAttempts?: number;
};

export async function enqueueJob(
  type: string,
  payload: any,
  options: EnqueueOptions = {}
): Promise<boolean> {
  if (!(await ensureJobsTable())) return false;
  try {
    await prisma.$executeRaw`
      INSERT INTO "BackgroundJob"
        ("id", "type", "payload", "status", "attempts", "maxAttempts", "runAt", "dedupeKey", "createdAt", "updatedAt")
      VALUES (
        ${crypto.randomUUID()},
        ${type},
        ${JSON.stringify(payload ?? {})}::jsonb,
        'pending',
        0,
        ${Math.max(1, Math.floor(options.maxAttempts ?? 5))},
        ${options.runAt ?? new Date()},
        ${options.dedupeKey ?? null},
        NOW(),
        NOW()
      )
      ON CONFLICT ("dedupeKey") DO NOTHING
    `;
    return true;
  } catch (err) {
    console.warn(`[Jobs] Failed to enqueue ${type}:`, (err as Error)?.message || err);
    return false;
  }
}

async function claim(limit: number): Promise<JobRow[]> {
  try {
    // Recover jobs whose worker died mid-run.
    await prisma.$executeRaw`
      UPDATE "BackgroundJob"
      SET "status" = 'pending', "lockedAt" = NULL, "updatedAt" = NOW()
      WHERE "status" = 'processing' AND "lockedAt" < NOW() - INTERVAL '5 minutes'
    `;
    return await prisma.$queryRaw<JobRow[]>`
      WITH picked AS (
        SELECT "id" FROM "BackgroundJob"
        WHERE "status" = 'pending' AND "runAt" <= NOW()
        ORDER BY "runAt" ASC
        LIMIT ${limit}
        FOR UPDATE SKIP LOCKED
      )
      UPDATE "BackgroundJob" AS job
      SET "status" = 'processing', "lockedAt" = NOW(), "updatedAt" = NOW()
      FROM picked
      WHERE job."id" = picked."id"
      RETURNING job."id", job."type", job."payload", job."attempts", job."maxAttempts"
    `;
  } catch (err) {
    console.warn('[Jobs] Claim failed:', (err as Error)?.message || err);
    return [];
  }
}

async function complete(id: string) {
  await prisma.$executeRaw`DELETE FROM "BackgroundJob" WHERE "id" = ${id}`.catch(() => undefined);
}

async function fail(job: JobRow, message: string) {
  const attempts = job.attempts + 1;
  const permanent = attempts >= job.maxAttempts;
  const delaySeconds = Math.min(600, Math.pow(2, attempts) * 15);
  await prisma
    .$executeRaw`
      UPDATE "BackgroundJob"
      SET "status" = ${permanent ? 'failed' : 'pending'},
          "attempts" = ${attempts},
          "lockedAt" = NULL,
          "lastError" = ${message.slice(0, 500)},
          "runAt" = NOW() + (${delaySeconds} * INTERVAL '1 second'),
          "updatedAt" = NOW()
      WHERE "id" = ${job.id}
    `
    .catch(() => undefined);
  console.warn(`[Jobs] ${job.type} attempt ${attempts}/${job.maxAttempts} failed: ${message}`);
}

export async function drainJobs(limit = 10): Promise<{ processed: number; failed: number }> {
  if (ticking) return { processed: 0, failed: 0 };
  ticking = true;
  let processed = 0;
  let failed = 0;
  try {
    if (!(await ensureJobsTable())) return { processed: 0, failed: 0 };
    const jobs = await claim(limit);
    for (const job of jobs) {
      const handler = handlers.get(job.type);
      if (!handler) {
        await fail(job, `No handler registered for ${job.type}`);
        failed += 1;
        continue;
      }
      try {
        await handler(job.payload, { id: job.id, type: job.type, attempt: job.attempts + 1 });
        await complete(job.id);
        processed += 1;
      } catch (err: any) {
        await fail(job, err?.message || String(err));
        failed += 1;
      }
    }
  } finally {
    ticking = false;
  }
  return { processed, failed };
}

export async function pruneJobs(): Promise<void> {
  if (!(await ensureJobsTable())) return;
  await prisma
    .$executeRaw`
      DELETE FROM "BackgroundJob"
      WHERE "status" = 'failed' AND "updatedAt" < NOW() - INTERVAL '7 days'
    `
    .catch(() => undefined);
}

export function startJobWorker(intervalMs = 5_000) {
  if (worker) return;
  const tick = () => {
    void drainJobs(10).catch((err) => console.error('[Jobs] Worker error:', err?.message || err));
  };
  setTimeout(tick, 8_000).unref();
  worker = setInterval(tick, intervalMs);
  worker.unref();
  console.log(`[Jobs] Worker started (every ${Math.round(intervalMs / 1000)}s)`);
}

export function stopJobWorker() {
  if (worker) clearInterval(worker);
  worker = null;
}

export function registeredJobTypes(): string[] {
  return [...handlers.keys()];
}
