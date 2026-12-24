import { Router, type Request, type Response } from 'express';
import { prisma } from '../utils/prisma';
import { clearCache } from '../utils/cache';
import { emitDataChanged, emitOrderUpdated } from '../services/live';
import { restoreOrderStock } from './orders';
import { sendPlainWhatsApp } from '../services/whatsapp';
import {
  findConfirmation,
  markConfirmation,
  verifyWebhookSignature,
  whatsappNumber,
  type PendingConfirmation,
} from '../services/whatsappConfirmations';

export const whatsappWebhookRouter = Router();

/** Meta verification handshake: GET with hub.verify_token + hub.challenge. */
whatsappWebhookRouter.get('/', (req: Request, res: Response) => {
  const expected = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN?.trim();
  const mode = String(req.query['hub.mode'] || '');
  const token = String(req.query['hub.verify_token'] || '');
  const challenge = String(req.query['hub.challenge'] || '');
  if (expected && mode === 'subscribe' && token === expected && challenge) {
    return res.status(200).type('text/plain').send(challenge);
  }
  return res.sendStatus(403);
});

const normalizeAnswer = (value: string): string =>
  value
    .replace(/[\u064B-\u0652\u0640]/g, '') // diacritics + tatweel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .trim()
    .toLowerCase();

function answerFrom(message: any): { payload: string; contextId?: string } | null {
  const raw =
    message?.button?.payload ||
    message?.interactive?.button_reply?.id ||
    (message?.text?.body ? String(message.text.body) : '');
  if (!raw) return null;
  return { payload: String(raw), contextId: message?.context?.id ? String(message.context.id) : undefined };
}

function decision(payload: string): 'confirm' | 'reject' | null {
  const value = normalizeAnswer(payload);
  if (/^(confirm|CONFIRM|yes|ok)/i.test(value) || value.startsWith('confirm:') || value.startsWith('تأكيد')) return 'confirm';
  if (/^(reject|REJECT|no|refuse)/i.test(value) || value.startsWith('reject:') || value.startsWith('رفض') || value.startsWith('الغاء')) return 'reject';
  return null;
}

export async function applyDecision(
  row: PendingConfirmation,
  choice: 'confirm' | 'reject',
  channel: 'whatsapp' | 'voice' = 'whatsapp',
) {
  const channelLabel = channel === 'voice' ? 'phone call' : 'WhatsApp';
  if (row.orderId) {
    const order = await prisma.order.findUnique({ where: { id: row.orderId } });
    if (!order || order.status === 'cancelled' || order.status === 'completed') return false;
    const status = choice === 'confirm' ? 'processing' : 'cancelled';
    await prisma.$transaction(async (tx) => {
      await tx.order.update({ where: { id: row.orderId! }, data: { status } });
      await tx.orderStatusEvent.create({
        data: { orderId: row.orderId!, status, note: `${channel}:${choice}` },
      });
      if (choice === 'reject') await restoreOrderStock(tx, row.orderId!);
    });
    if (choice === 'reject') {
      clearCache('products');
      emitDataChanged('aos_products', 'stock');
    }
    clearCache('orders:list');
    emitOrderUpdated(
      row.orderId,
      `${channel}-${choice === 'confirm' ? 'confirm' : 'reject'}`
    );
    await sendPlainWhatsApp(
      row.phone,
      choice === 'confirm'
        ? `تم تأكيد طلبكم رقم #${row.reference} وسيتم تجهيزه. شكراً لثقتك بنا.`
        : `تم إلغاء طلبكم رقم #${row.reference}. يمكنكم تقديم طلب جديد في أي وقت.`
    );
    return true;
  }

  if (row.siteRequestId) {
    const request = await prisma.siteRequest.findUnique({ where: { id: row.siteRequestId } });
    if (!request || request.status === 'rejected') return false;
    const status = choice === 'confirm' ? 'confirmed' : 'rejected';
    await prisma.siteRequest.update({ where: { id: row.siteRequestId }, data: { status } });
    await prisma.siteRequestEvent.create({
      data: {
        requestId: row.siteRequestId,
        type: `${channel}:${choice}`,
        message: `Customer replied ${choice} via ${channelLabel}`,
      },
    });
    await sendPlainWhatsApp(
      row.phone,
      choice === 'confirm'
        ? `تم تأكيد طلب موقعكم رقم ${row.reference}. سنبدأ العمل عليه.`
        : `تم إلغاء طلب موقعكم رقم ${row.reference}.`
    );
    return true;
  }
  return false;
}

/**
 * Inbound WhatsApp replies. Meta requires a fast 200, so all work is wrapped
 * in try/catch and the signature is checked against the exact raw bytes.
 */
whatsappWebhookRouter.post('/', async (req: Request, res: Response) => {
  if (!verifyWebhookSignature((req as any).rawBody, req.header('x-hub-signature-256'))) {
    return res.sendStatus(401);
  }

  res.sendStatus(200);

  try {
    const changes = req.body?.entry?.flatMap((entry: any) => entry?.changes || []) || [];
    for (const change of changes) {
      // Delivery reports: without these lines a 200 from the send API only
      // means "accepted", not "delivered". Meta puts the real failure here.
      for (const status of change?.value?.statuses || []) {
        const error = status?.errors?.[0];
        console.log(
          `[WhatsApp] Status ${status?.status} for ${status?.recipient_id}` +
          (error ? ` error ${error.code}: ${error.title || ''} ${error.message || ''}` : ''),
        );
      }
      const messages = change?.value?.messages || [];
      for (const message of messages) {
        console.log(`[WhatsApp] Inbound ${message?.type || 'unknown'} from ${message?.from || '?'}`);
        const answer = answerFrom(message);
        if (!answer) continue;
        const choice = decision(answer.payload);
        if (!choice) continue;

        const row = await findConfirmation(answer.contextId, whatsappNumber(String(message.from || '')));
        if (!row) {
          console.log('[WhatsApp] Reply has no pending confirmation:', answer.contextId || message.from);
          continue;
        }
        const applied = await applyDecision(row, choice);
        if (applied) {
          await markConfirmation(row.id, choice === 'confirm' ? 'confirmed' : 'rejected');
          console.log(`[WhatsApp] ${choice} via reply for ${row.reference}`);
        }
      }
    }
  } catch (err: any) {
    console.error('[WhatsApp] Webhook processing error:', err?.message || err);
  }
});
