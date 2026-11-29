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
      "messageId" TEXT,
      "status" TEXT NOT NULL DEFAULT 'pending',
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "WhatsAppConfirmation_pkey" PRIMARY KEY ("id")
    )`,
    `CREATE INDEX IF NOT EXISTS "WhatsAppConfirmation_phone_status_idx"
      ON "WhatsAppConfirmation"("phone", "status", "createdAt")`,
    `CREATE INDEX IF NOT EXISTS "WhatsAppConfirmation_messageId_idx"
      ON "WhatsAppConfirmation"("messageId")`,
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
  messageId: string | null;
  status: string;
};

export async function recordConfirmation(input: {
  orderId?: string | null;
  siteRequestId?: string | null;
  phone: string;
  reference: string;
  messageId?: string | null;
}) {
  const id = crypto.randomUUID();
  await prisma.$executeRaw`
    INSERT INTO "WhatsAppConfirmation"
      ("id", "orderId", "siteRequestId", "phone", "reference", "messageId", "status")
    VALUES
      (${id}, ${input.orderId ?? null}, ${input.siteRequestId ?? null}, ${input.phone},
       ${input.reference}, ${input.messageId ?? null}, 'pending')
  `;
  return id;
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

export async function markConfirmation(id: string, status: 'confirmed' | 'rejected') {
  await prisma.$executeRaw`
    UPDATE "WhatsAppConfirmation" SET "status" = ${status} WHERE "id" = ${id}
  `;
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
