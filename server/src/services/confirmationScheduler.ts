import { prisma } from '../utils/prisma';
import { sendOrderConfirmation, sendSiteConfirmation } from './confirmation';
import { getWhatsAppMode } from './whatsapp';

/**
 * Send the WhatsApp confirmation automatically N minutes after an order (or a
 * website request) lands in the admin panel. Uses the database as the queue so
 * a Render restart or a sleeping free instance cannot lose a scheduled send:
 * every boot and every tick picks up anything that is old enough and has no
 * confirmation row yet.
 */
const DEFAULT_DELAY_MINUTES = 15;
const BATCH_SIZE = 10;

function delayMinutes(): number {
  const value = Number(process.env.WHATSAPP_CONFIRM_DELAY_MINUTES ?? DEFAULT_DELAY_MINUTES);
  return Number.isFinite(value) && value >= 0 ? value : DEFAULT_DELAY_MINUTES;
}

export async function sendDueConfirmations(): Promise<void> {
  const cutoff = new Date(Date.now() - delayMinutes() * 60_000);

  const orders = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT o."id" FROM "Order" o
    WHERE o."status" = 'new'
      AND o."createdAt" <= ${cutoff}
      AND NOT EXISTS (
        SELECT 1 FROM "WhatsAppConfirmation" w WHERE w."orderId" = o."id"
      )
    ORDER BY o."createdAt" ASC
    LIMIT ${BATCH_SIZE}
  `;

  const requests = await prisma.$queryRaw<Array<{ id: string }>>`
    SELECT r."id" FROM "SiteRequest" r
    WHERE r."status" = 'new'
      AND r."createdAt" <= ${cutoff}
      AND NOT EXISTS (
        SELECT 1 FROM "WhatsAppConfirmation" w WHERE w."siteRequestId" = r."id"
      )
    ORDER BY r."createdAt" ASC
    LIMIT ${BATCH_SIZE}
  `;

  if (!orders.length && !requests.length) return;

  const mode = getWhatsAppMode();
  console.log(
    `[WhatsApp] Auto-confirming ${orders.length} order(s), ${requests.length} site request(s) ` +
    `after ${delayMinutes()} min (provider: ${mode.provider}${mode.configured ? '' : ' - link only, open the prepared link to deliver'})`
  );

  for (const row of orders) {
    try {
      await sendOrderConfirmation(row.id);
    } catch (err: any) {
      console.error(`[WhatsApp] Auto-confirm failed for order ${row.id}:`, err?.message || err);
    }
  }
  for (const row of requests) {
    try {
      await sendSiteConfirmation(row.id);
    } catch (err: any) {
      console.error(`[WhatsApp] Auto-confirm failed for site request ${row.id}:`, err?.message || err);
    }
  }
}
