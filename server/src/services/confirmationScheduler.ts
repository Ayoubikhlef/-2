import { Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { sendOrderConfirmation, sendSiteConfirmation } from './confirmation';
import { getWhatsAppMode } from './whatsapp';
import { getAutoConfirmSettings } from './autoConfirm';

/**
 * Send the WhatsApp confirmation automatically N minutes after an order (or a
 * website request) lands in the admin panel. Uses the database as the queue so
 * a Render restart or a sleeping free instance cannot lose a scheduled send:
 * every boot and every tick picks up anything that is old enough and has no
 * confirmation row yet.
 *
 * The admin toggle in "Auto Confirmation" controls the master switch, which
 * order types are covered (product orders, service bookings, website-factory
 * requests) and the delay. Types switched back on only pick up orders created
 * after they were re-enabled.
 */
const BATCH_SIZE = 10;

function createdSince(column: string, value: string | null): Prisma.Sql {
  if (!value) return Prisma.empty;
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return Prisma.empty;
  return column === 'o'
    ? Prisma.sql`AND o."createdAt" >= ${date}`
    : Prisma.sql`AND r."createdAt" >= ${date}`;
}

export async function sendDueConfirmations(): Promise<void> {
  const settings = await getAutoConfirmSettings();
  if (!settings.enabled) return;

  const cutoff = new Date(Date.now() - settings.delayMinutes * 60_000);

  let productOrders: Array<{ id: string }> = [];
  let serviceOrders: Array<{ id: string }> = [];
  let siteRequests: Array<{ id: string }> = [];

  if (settings.orders) {
    productOrders = await prisma.$queryRaw<Array<{ id: string }>>(Prisma.sql`
      SELECT o."id" FROM "Order" o
      WHERE o."status" = 'new'
        AND (o."source" IS NULL OR o."source" <> 'service-booking')
        AND o."createdAt" <= ${cutoff}
        ${createdSince('o', settings.since.orders)}
        AND NOT EXISTS (
          SELECT 1 FROM "WhatsAppConfirmation" w WHERE w."orderId" = o."id"
        )
      ORDER BY o."createdAt" ASC
      LIMIT ${BATCH_SIZE}
    `);
  }

  if (settings.services) {
    serviceOrders = await prisma.$queryRaw<Array<{ id: string }>>(Prisma.sql`
      SELECT o."id" FROM "Order" o
      WHERE o."status" = 'new'
        AND o."source" = 'service-booking'
        AND o."createdAt" <= ${cutoff}
        ${createdSince('o', settings.since.services)}
        AND NOT EXISTS (
          SELECT 1 FROM "WhatsAppConfirmation" w WHERE w."orderId" = o."id"
        )
      ORDER BY o."createdAt" ASC
      LIMIT ${BATCH_SIZE}
    `);
  }

  if (settings.sites) {
    siteRequests = await prisma.$queryRaw<Array<{ id: string }>>(Prisma.sql`
      SELECT r."id" FROM "SiteRequest" r
      WHERE r."status" = 'new'
        AND r."createdAt" <= ${cutoff}
        ${createdSince('r', settings.since.sites)}
        AND NOT EXISTS (
          SELECT 1 FROM "WhatsAppConfirmation" w WHERE w."siteRequestId" = r."id"
        )
      ORDER BY r."createdAt" ASC
      LIMIT ${BATCH_SIZE}
    `);
  }

  if (!productOrders.length && !serviceOrders.length && !siteRequests.length) return;

  const mode = getWhatsAppMode();
  console.log(
    `[WhatsApp] Auto-confirming ${productOrders.length} product order(s), ` +
    `${serviceOrders.length} service booking(s), ${siteRequests.length} site request(s) ` +
    `after ${settings.delayMinutes} min (provider: ${mode.provider}${mode.configured ? '' : ' - link only, open the prepared link to deliver'})`
  );

  for (const row of [...productOrders, ...serviceOrders]) {
    try {
      await sendOrderConfirmation(row.id);
    } catch (err: any) {
      console.error(`[WhatsApp] Auto-confirm failed for order ${row.id}:`, err?.message || err);
    }
  }
  for (const row of siteRequests) {
    try {
      await sendSiteConfirmation(row.id);
    } catch (err: any) {
      console.error(`[WhatsApp] Auto-confirm failed for site request ${row.id}:`, err?.message || err);
    }
  }
}
