import crypto from 'crypto';
import { prisma } from '../utils/prisma';

/**
 * Small runtime table for "waiting for the customer's answer" state. It is
 * created at boot like the other hardening tables, so older databases work
 * without an explicit Prisma migration on Render.
 */
export async function ensureWhatsAppSchema() {
  const statements = [
    `CREATE TABLE IF NOT EXISTS "WhatsAppConfirmation" (
      "id" TEXT NOT NULL,
      "orderId" TEXT,
      "siteRequestId" TEXT,
      "phone" TEXT NOT NULL,
      "reference" TEXT NOT NULL,
      "code" TEXT,
      "imageUrl" TEXT,
      "title" TEXT,
      "messageId" TEXT,
      "status" TEXT NOT NULL DEFAULT 'pending',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "WhatsAppConfirmation_pkey" PRIMARY KEY ("id")
    )`,
    `CREATE INDEX IF NOT EXISTS "WhatsAppConfirmation_phone_status_idx"
      ON "WhatsAppConfirmation"("phone", "status", "createdAt")`,
    `CREATE INDEX IF NOT EXISTS "WhatsAppConfirmation_messageId_idx"
      ON "WhatsAppConfirmation"("messageId")`,
    // Older databases already have the table but not the tap-to-decision code.
    `ALTER TABLE "WhatsAppConfirmation" ADD COLUMN IF NOT EXISTS "code" TEXT`,
    `ALTER TABLE "WhatsAppConfirmation" ADD COLUMN IF NOT EXISTS "imageUrl" TEXT`,
    `ALTER TABLE "WhatsAppConfirmation" ADD COLUMN IF NOT EXISTS "title" TEXT`,
    // Automated phone-call channel state (Twilio voice).
    `ALTER TABLE "WhatsAppConfirmation" ADD COLUMN IF NOT EXISTS "callSid" TEXT`,
    `ALTER TABLE "WhatsAppConfirmation" ADD COLUMN IF NOT EXISTS "callStatus" TEXT`,
  ];
  try {
    for (const sql of statements) await prisma.$executeRawUnsafe(sql);
    console.log('[AOS] WhatsApp confirmation schema ready');
  } catch (err) {
    console.error('[AOS] Failed to ensure WhatsApp confirmation schema:', err);
  }
}

export type PendingConfirmation = {
  id: string;
  orderId: string | null;
  siteRequestId: string | null;
  phone: string;
  reference: string;
  code: string | null;
  imageUrl: string | null;
  title: string | null;
  messageId: string | null;
  status: string;
  callSid?: string | null;
  callStatus?: string | null;
};

export async function recordConfirmation(input: {
  orderId?: string | null;
  siteRequestId?: string | null;
  phone: string;
  reference: string;
  imageUrl?: string | null;
  title?: string | null;
  messageId?: string | null;
}) {
  const id = crypto.randomUUID();
  const code = crypto.randomBytes(6).toString('base64url');
  await prisma.$executeRaw`
    INSERT INTO "WhatsAppConfirmation"
      ("id", "code", "orderId", "siteRequestId", "phone", "reference", "imageUrl", "title", "messageId", "status")
    VALUES
      (${id}, ${code}, ${input.orderId ?? null}, ${input.siteRequestId ?? null}, ${input.phone},
       ${input.reference}, ${input.imageUrl ?? null}, ${input.title ?? null}, ${input.messageId ?? null}, 'pending')
  `;
  return { id, code };
}

export async function findConfirmationByCode(code: string): Promise<PendingConfirmation | null> {
  const rows = await prisma.$queryRaw<PendingConfirmation[]>`
    SELECT * FROM "WhatsAppConfirmation"
    WHERE "code" = ${code} AND "status" = 'pending'
    ORDER BY "createdAt" DESC LIMIT 1
  `;
  return rows[0] || null;
}

/**
 * Link previews are fetched by WhatsApp when the message is sent, but can be
 * re-fetched later. Do not require 'pending' here: a confirmed order must
 * still show its product photo in the preview card.
 */
export async function findConfirmationByCodeAny(code: string): Promise<PendingConfirmation | null> {
  const rows = await prisma.$queryRaw<PendingConfirmation[]>`
    SELECT * FROM "WhatsAppConfirmation"
    WHERE "code" = ${code}
    ORDER BY "createdAt" DESC LIMIT 1
  `;
  return rows[0] || null;
}

function decisionSigningSecret(): string | null {
  return process.env.WHATSAPP_APP_SECRET?.trim()
    || process.env.WHATSAPP_DECISION_SECRET?.trim()
    || null;
}

export function hasDecisionSigningSecret(): boolean {
  return decisionSigningSecret() !== null;
}

function decisionSignature(code: string, flag: 'c' | 'r', secret: string): string {
  return crypto.createHmac('sha256', secret).update(`${code}:${flag}`).digest('base64url').slice(0, 12);
}

/**
 * Short, signed capability link used when Meta's quick-reply buttons are not
 * available (no Cloud API / WABA yet). The code is random and the HMAC stops
 * anyone from turning a reject link into a confirm link. Fail closed: without
 * a configured secret no signed token can be created (never use a public
 * fallback key that would let anyone forge decision links).
 */
export function decisionToken(code: string, action: 'confirm' | 'reject'): string {
  const secret = decisionSigningSecret();
  if (!secret) {
    throw new Error('WhatsApp decision signing secret is not configured');
  }
  const flag = action === 'confirm' ? 'c' : 'r';
  const sig = decisionSignature(code, flag, secret);
  return `${code}.${flag}.${sig}`;
}

export function readDecisionToken(token: string): { code: string; action: 'confirm' | 'reject' } | null {
  const secret = decisionSigningSecret();
  if (!secret) return null;
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const [code, flag, sig] = parts;
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(code) || (flag !== 'c' && flag !== 'r')) return null;
  if (!/^[A-Za-z0-9_-]{12,64}$/.test(sig)) return null;
  const action = flag === 'c' ? 'confirm' : 'reject';
  const expected = decisionSignature(code, flag, secret);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return { code, action };
}

export async function findConfirmation(messageId?: string | null, phone?: string | null): Promise<PendingConfirmation | null> {
  if (messageId) {
    const byId = await prisma.$queryRaw<PendingConfirmation[]>`
      SELECT * FROM "WhatsAppConfirmation" WHERE "messageId" = ${messageId} AND "status" = 'pending'
      ORDER BY "createdAt" DESC LIMIT 1
    `;
    if (byId[0]) return byId[0];
  }
  if (phone) {
    const byPhone = await prisma.$queryRaw<PendingConfirmation[]>`
      SELECT * FROM "WhatsAppConfirmation" WHERE "phone" = ${phone} AND "status" = 'pending'
      ORDER BY "createdAt" DESC LIMIT 1
    `;
    return byPhone[0] || null;
  }
  return null;
}

export async function setConfirmationMessageId(id: string, messageId: string) {
  await prisma.$executeRaw`
    UPDATE "WhatsAppConfirmation" SET "messageId" = ${messageId} WHERE "id" = ${id}
  `;
}

/** A still-pending row already recorded for an order/site (used to share its code with the call channel). */
export async function findPendingConfirmationForTarget(input: {
  orderId?: string | null;
  siteRequestId?: string | null;
}): Promise<PendingConfirmation | null> {
  if (input.orderId) {
    const rows = await prisma.$queryRaw<PendingConfirmation[]>`
      SELECT * FROM "WhatsAppConfirmation"
      WHERE "orderId" = ${input.orderId} AND "status" = 'pending'
      ORDER BY "createdAt" DESC LIMIT 1
    `;
    if (rows[0]) return rows[0];
  }
  if (input.siteRequestId) {
    const rows = await prisma.$queryRaw<PendingConfirmation[]>`
      SELECT * FROM "WhatsAppConfirmation"
      WHERE "siteRequestId" = ${input.siteRequestId} AND "status" = 'pending'
      ORDER BY "createdAt" DESC LIMIT 1
    `;
    if (rows[0]) return rows[0];
  }
  return null;
}

export async function setConfirmationCall(
  id: string,
  input: { callSid?: string | null; callStatus?: string | null }
) {
  await prisma.$executeRaw`
    UPDATE "WhatsAppConfirmation"
    SET "callSid" = COALESCE(${input.callSid ?? null}, "callSid"),
        "callStatus" = COALESCE(${input.callStatus ?? null}, "callStatus")
    WHERE "id" = ${id}
  `;
}

export async function setCallStatusByCode(
  code: string,
  callSid: string | null,
  callStatus: string
) {
  await prisma.$executeRaw`
    UPDATE "WhatsAppConfirmation"
    SET "callStatus" = ${callStatus},
        "callSid" = COALESCE(${callSid}, "callSid")
    WHERE "code" = ${code}
  `;
}

export async function markConfirmation(id: string, status: 'confirmed' | 'rejected') {
  await prisma.$executeRaw`
    UPDATE "WhatsAppConfirmation" SET "status" = ${status} WHERE "id" = ${id}
  `;
}

/**
 * Drop a pending row whose send failed only because the template is not
 * approved yet. The scheduler uses "no row" as its queue, so forgetting the
 * row lets the order be retried once Meta approves the template instead of
 * being stuck forever with a confirmation that never left the server.
 */
export async function forgetConfirmation(id: string) {
  await prisma.$executeRaw`DELETE FROM "WhatsAppConfirmation" WHERE "id" = ${id}`;
}

/** Meta signs the exact raw bytes with HMAC-SHA256 (hex, sha256= prefix). */
export function verifyWebhookSignature(rawBody: Buffer | string | undefined, header: string | null): boolean {
  const secret = process.env.WHATSAPP_APP_SECRET?.trim();
  if (!secret) return false;
  if (!header || !rawBody) return false;
  const expected = `sha256=${crypto.createHmac('sha256', secret).update(rawBody).digest('hex')}`;
  const a = Buffer.from(expected);
  const b = Buffer.from(header);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Normalize any Algerian phone spelling to the WhatsApp international form. */
export function whatsappNumber(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '');
  // "+213 06..." keeps the trunk zero; WhatsApp wants 213699... (no zero).
  if (digits.startsWith('2130')) return `213${digits.slice(4)}`;
  if (digits.startsWith('213')) return digits;
  return `213${digits.replace(/^0/, '')}`;
}
