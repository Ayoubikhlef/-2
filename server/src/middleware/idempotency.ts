import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { resolveClientIp } from '../utils/trustProxy';

/**
 * Opt-in replay-safe POST handling.
 *
 * A client that sends `Idempotency-Key` gets the first response for every
 * retry of the same request instead of creating a second order, review or
 * contact message. Without the header the middleware is a no-op, so existing
 * clients are unaffected.
 *
 * A row is written before the handler runs. A retry that arrives while the
 * first request is still in flight gets 409 + Retry-After, and a request that
 * reuses the key with a different body gets 422.
 */

const TTL_MS = 24 * 60 * 60 * 1000;
const KEY_PATTERN = /^[A-Za-z0-9._:-]{8,120}$/;

let tableReady: boolean | null = null;

export async function ensureIdempotencyTable(): Promise<boolean> {
  if (tableReady !== null) return tableReady;
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "IdempotencyKey" (
        "id" TEXT NOT NULL,
        "key" TEXT NOT NULL,
        "scope" TEXT NOT NULL,
        "requestHash" TEXT NOT NULL,
        "statusCode" INTEGER,
        "response" JSONB,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "expiresAt" TIMESTAMP(3) NOT NULL,
        CONSTRAINT "IdempotencyKey_pkey" PRIMARY KEY ("id")
      )
    `);
    await prisma.$executeRawUnsafe(
      `CREATE UNIQUE INDEX IF NOT EXISTS "IdempotencyKey_scope_key_key" ON "IdempotencyKey" ("scope", "key")`
    );
    await prisma.$executeRawUnsafe(
      `CREATE INDEX IF NOT EXISTS "IdempotencyKey_expiresAt_idx" ON "IdempotencyKey" ("expiresAt")`
    );
    tableReady = true;
  } catch (err) {
    tableReady = false;
    console.warn('[Idempotency] Table unavailable; requests run without replay protection:', (err as Error)?.message || err);
  }
  return tableReady;
}

function requestHash(req: Request): string {
  const raw = (req as any).rawBody as Buffer | undefined;
  const payload = raw ? raw.toString('utf8') : JSON.stringify(req.body ?? {});
  return crypto
    .createHash('sha256')
    .update(req.method)
    .update(req.baseUrl + req.path)
    .update(payload)
    .digest('hex');
}

function identity(req: Request): string {
  const headerKey = String(req.headers['idempotency-key'] || '').trim();
  if (!KEY_PATTERN.test(headerKey)) return '';
  // Include the visitor so two anonymous clients cannot read each other's
  // response by guessing the same key.
  const visitor = resolveClientIp(req) || 'unknown';
  return `${visitor}:${headerKey}`;
}

type StoredRow = {
  requestHash: string;
  statusCode: number | null;
  response: any;
};

export async function idempotency(req: Request, res: Response, next: NextFunction) {
  if (req.method !== 'POST' && req.method !== 'PUT' && req.method !== 'PATCH') return next();
  const key = identity(req);
  if (!key) return next();
  if (!(await ensureIdempotencyTable())) return next();

  const scope = `${req.method} ${req.baseUrl}${req.path}`.slice(0, 160);
  const hash = requestHash(req);
  const expiresAt = new Date(Date.now() + TTL_MS);

  let row: StoredRow | null = null;
  try {
    const rows = await prisma.$queryRaw<StoredRow[]>`
      SELECT "requestHash", "statusCode", "response"
      FROM "IdempotencyKey"
      WHERE "scope" = ${scope} AND "key" = ${key}
      LIMIT 1
    `;
    row = rows[0] || null;
  } catch {
    return next();
  }

  if (row) {
    if (row.requestHash !== hash) {
      return res.status(422).json({
        error: 'Idempotency key was already used with a different request body',
        code: 'IDEMPOTENCY_KEY_REUSED',
      });
    }
    if (row.statusCode !== null) {
      return res.status(row.statusCode).json(row.response ?? {});
    }
    res.setHeader('Retry-After', '2');
    return res.status(409).json({
      error: 'The same request is still being processed',
      code: 'REQUEST_IN_PROGRESS',
    });
  }

  try {
    await prisma.$executeRaw`
      INSERT INTO "IdempotencyKey" ("id", "key", "scope", "requestHash", "expiresAt")
      VALUES (${crypto.randomUUID()}, ${key}, ${scope}, ${hash}, ${expiresAt})
    `;
  } catch (err: any) {
    // A concurrent retry won the insert; send it the same 409 as above.
    if (String(err?.code || '').includes('P2002') || /unique/i.test(String(err?.message || ''))) {
      res.setHeader('Retry-After', '2');
      return res.status(409).json({
        error: 'The same request is still being processed',
        code: 'REQUEST_IN_PROGRESS',
      });
    }
    return next();
  }

  let completed = false;
  const originalJson = res.json.bind(res);

  res.json = (body: any) => {
    completed = true;
    const statusCode = res.statusCode;
    if (statusCode >= 500) {
      // Let the client retry a server failure instead of replaying it for a day.
      void prisma.$executeRaw`
        DELETE FROM "IdempotencyKey" WHERE "scope" = ${scope} AND "key" = ${key}
      `.catch(() => undefined);
    } else {
      void prisma.$executeRaw`
        UPDATE "IdempotencyKey"
        SET "statusCode" = ${statusCode}, "response" = ${JSON.stringify(body ?? null)}::jsonb
        WHERE "scope" = ${scope} AND "key" = ${key}
      `.catch((err) => console.warn('[Idempotency] Failed to store response:', err?.message || err));
    }
    return originalJson(body);
  };

  res.on('finish', () => {
    if (completed) return;
    // A handler that answered without res.json (stream/file) cannot be
    // replayed safely; remove the placeholder so a retry can run.
    void prisma.$executeRaw`
      DELETE FROM "IdempotencyKey" WHERE "scope" = ${scope} AND "key" = ${key}
    `.catch(() => undefined);
  });

  next();
}

/** Housekeeping used by the background worker. */
export async function pruneIdempotencyKeys(): Promise<number> {
  if (!(await ensureIdempotencyTable())) return 0;
  try {
    const deleted = await prisma.$executeRaw`
      DELETE FROM "IdempotencyKey" WHERE "expiresAt" < NOW()
    `;
    return Number(deleted) || 0;
  } catch {
    return 0;
  }
}
