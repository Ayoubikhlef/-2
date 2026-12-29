import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { clearCache } from '../utils/cache';
import { emitOrderUpdated } from '../services/live';
import { isSlickpayConfigured, createSlickpayInvoice, getSlickpayInvoice, slickpayPaidStatus } from '../services/slickpay';
import { getFactorySettings } from '../site-factory/service';
import { sendOrderConfirmation, sendSiteConfirmation } from '../services/confirmation';
import { activateSubscription, planOf } from '../services/subscription';

export const slickpayRouter = Router();

function publicBaseUrl(): string {
  const configured = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  return configured || 'https://aos-tech.store';
}

function slickpayWebhookUrl(): string {
  return `${publicBaseUrl()}/api/slickpay/webhook`;
}

const checkoutSchema = z.object({
  kind: z.enum(['order', 'site']),
  ref: z.string().trim().min(4).max(120),
});

slickpayRouter.get('/config', (_req, res: Response) => {
  res.set('Cache-Control', 'no-store');
  res.json({ slickpay: isSlickpayConfigured(), mode: (process.env.SLICKPAY_MODE || 'sandbox').toLowerCase() === 'live' ? 'live' : 'sandbox' });
});

function splitName(name: string) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  return { firstname: parts[0] || 'Client', lastname: parts.slice(1).join(' ') || 'AOS' };
}

slickpayRouter.post('/checkout', async (req: Request, res: Response) => {
  if (!isSlickpayConfigured()) {
    return res.status(503).json({ error: 'SlickPay is not configured', code: 'slickpay_not_configured' });
  }
  const parsed = checkoutSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid checkout request', code: 'invalid_checkout' });
  }
  const { kind, ref } = parsed.data;
  try {
    if (kind === 'order') {
      const order = await prisma.order.findUnique({ where: { id: ref } });
      if (!order) return res.status(404).json({ error: 'Order not found', code: 'order_not_found' });
      const { firstname, lastname } = splitName(order.customer);
      const inv = await createSlickpayInvoice({
        amount: order.total,
        firstname,
        lastname,
        phone: order.phone || undefined,
        email: order.email || undefined,
        address: order.address || undefined,
        url: `${publicBaseUrl()}/api/slickpay/return?kind=order&ref=${encodeURIComponent(order.id)}`,
        note: `AOS Order ${order.id}`,
        webhookUrl: slickpayWebhookUrl(),
        items: [{ name: `Commande ${order.id}`, price: Math.round(order.total), quantity: 1 }],
      });
      await prisma.order.update({ where: { id: order.id }, data: { paymentMethod: 'slickpay', paymentStatus: String(inv.id || 'pending') } }).catch(() => null);
      clearCache('orders:list');
      return res.json({ mode: 'redirect', checkoutUrl: inv.paymentUrl, invoiceId: inv.id });
    }

    // site (create-website / premium / service deposits)
    const sr = await prisma.siteRequest.findUnique({ where: { ref } });
    if (!sr) return res.status(404).json({ error: 'Site request not found', code: 'request_not_found' });
    if (sr.status === 'confirmed') return res.status(400).json({ error: 'Deposit already paid', code: 'already_paid' });
    const settings = await getFactorySettings();
    const percent = Math.min(100, Math.max(0, Number(settings.depositPercent) || 0));
    const deposit = Math.round((Number(sr.price) || 0) * percent) / 100;
    if (deposit <= 0) return res.status(400).json({ error: 'Site deposit amount is not available', code: 'invalid_amount' });
    const { firstname, lastname } = splitName(sr.siteName || sr.businessName || 'Client');
    const inv = await createSlickpayInvoice({
      amount: deposit,
      firstname,
      lastname,
      phone: sr.phone || undefined,
      email: sr.email || undefined,
      url: `${publicBaseUrl()}/api/slickpay/return?kind=site&ref=${encodeURIComponent(ref)}`,
      note: `AOS Site ${ref}`,
      webhookUrl: slickpayWebhookUrl(),
      items: [{ name: `AOS Website ${ref} deposit`, price: Math.round(deposit), quantity: 1 }],
    });
    await prisma.siteRequest.update({
      where: { id: sr.id },
      data: { paymentRef: String(inv.id || ''), paymentMethod: 'slickpay' },
    }).catch(() => null);
    return res.json({ mode: 'redirect', checkoutUrl: inv.paymentUrl, invoiceId: inv.id });
  } catch (err: any) {
    console.error('[SlickPay] checkout failed:', err?.message || err);
    return res.status(502).json({ error: 'SlickPay checkout could not be started', code: 'slickpay_error' });
  }
});

slickpayRouter.get('/return', async (req: Request, res: Response) => {
  const kind = String(req.query.kind || '');
  const ref = String(req.query.ref || '');
  let invoiceId = String(req.query.invoice || req.query.invoice_id || req.query.id || '').trim();
  if (invoiceId === '{invoice_id}' || invoiceId === '{id}') invoiceId = '';
  const base = publicBaseUrl();
  const q = (status: string, targetKind: 'order' | 'site') =>
    `${base}/?slickpay=${status}&kind=${targetKind}&ref=${encodeURIComponent(ref)}#checkout`;
  const siteReturn = (status: string) =>
    `${base}/create-website?slickpay=${status}&kind=site&ref=${encodeURIComponent(ref)}`;
  const fail = !ref || (kind !== 'order' && kind !== 'site')
    ? `${base}/?slickpay=failed&kind=${encodeURIComponent(kind || 'order')}${ref ? `&ref=${encodeURIComponent(ref)}` : ''}${kind === 'site' || kind === '' ? '' : '#checkout'}`
    : kind === 'site'
      ? siteReturn('failed')
      : q('failed', 'order');
  if (!ref || (kind !== 'order' && kind !== 'site')) return res.redirect(303, fail);
  try {
    // Fallback: use stored provider ref when SlickPay didn't substitute the id
    if (!invoiceId) {
      if (kind === 'order') {
        const order = await prisma.order.findUnique({ where: { id: ref }, select: { paymentStatus: true } });
        const stored = String(order?.paymentStatus || '');
        if (/^\d+$/.test(stored)) invoiceId = stored;
      } else {
        const sr = await prisma.siteRequest.findUnique({ where: { ref }, select: { paymentRef: true } });
        const stored = String(sr?.paymentRef || '');
        if (/^\d+$/.test(stored)) invoiceId = stored;
      }
    }

    if (invoiceId) {
      const inv = await getSlickpayInvoice(invoiceId);
      if (kind === 'order') {
        if (slickpayPaidStatus(inv)) {
          const order = await prisma.order.findUnique({ where: { id: ref } });
          if (order && order.status !== 'completed') {
            await prisma.order.update({ where: { id: ref }, data: { status: 'completed', paymentMethod: 'slickpay', paymentStatus: 'paid', providerRef: String(invoiceId) } });
            clearCache('orders:list');
            emitOrderUpdated(ref, 'slickpay-return');
            void sendOrderConfirmation(ref).catch((err: any) => console.error('[SlickPay] order confirmation error:', err?.message || err));
          }
          return res.redirect(303, q('success', 'order'));
        }
        return res.redirect(303, q('pending', 'order'));
      }
      // site
      if (slickpayPaidStatus(inv)) {
        const sr = await prisma.siteRequest.findUnique({ where: { ref } });
        if (sr && sr.status !== 'confirmed') {
          await prisma.siteRequest.update({ where: { id: sr.id }, data: { status: 'confirmed', paymentMethod: 'slickpay-paid', paymentRef: String(invoiceId) } });
          await prisma.siteRequestEvent.create({ data: { requestId: sr.id, type: 'payment', message: 'SlickPay deposit received; payment confirmed automatically.' } }).catch(() => null);
          void sendSiteConfirmation(sr.id).catch((err: any) => console.error('[SlickPay] site confirmation error:', err?.message || err));
        }
        return res.redirect(303, `${base}/create-website?slickpay=success&kind=site&ref=${encodeURIComponent(ref)}`);
      }
      return res.redirect(303, `${base}/create-website?slickpay=pending&kind=site&ref=${encodeURIComponent(ref)}`);
    }
    // no invoice id - send to thank you / pending
    if (kind === 'order') return res.redirect(303, q('pending', 'order'));
    return res.redirect(303, `${base}/create-website?slickpay=pending&kind=site&ref=${encodeURIComponent(ref)}`);
  } catch (err: any) {
    console.error('[SlickPay] return failed:', err?.message || err);
    return res.redirect(303, fail);
  }
});

// Webhook: SlickPay may POST invoice status. We verify by fetching invoice.
slickpayRouter.post('/webhook', async (req: Request, res: Response) => {
  try {
    const body: any = req.body || {};
    const invoiceId =
      body.invoice_id ||
      body.invoiceId ||
      body.id ||
      body?.invoice?.id ||
      body?.data?.id ||
      body?.data?.invoice_id ||
      body?.data?.invoice?.id;
    const ref = String(body.reference || body?.meta?.ref || body?.data?.note || '');
    if (!invoiceId) return res.json({ ok: true, ignored: 'missing_invoice_id' });
    const inv = await getSlickpayInvoice(invoiceId);
    if (!slickpayPaidStatus(inv)) return res.json({ ok: true, status: inv?.payment_status || inv?.status || 'unpaid' });

    // Try to resolve order by note/ref
    const note = String(inv?.note || body?.note || '');
    const orderMatch = note.match(/AOS Order\s+(\S+)/i) || ref.match(/^(ord|order|AOS-)/i) && [null, ref];
    if (orderMatch?.[1]) {
      const orderId = orderMatch[1];
      const order = await prisma.order.findUnique({ where: { id: orderId } });
      if (order && order.status !== 'completed') {
        await prisma.order.update({ where: { id: orderId }, data: { status: 'completed', paymentMethod: 'slickpay', paymentStatus: 'paid', providerRef: String(invoiceId) } });
        clearCache('orders:list');
        emitOrderUpdated(orderId, 'slickpay-webhook');
        void sendOrderConfirmation(orderId).catch((err: any) => console.error('[SlickPay] order confirmation error:', err?.message || err));
      }
      return res.json({ ok: true, orderId });
    }

    const siteMatch = note.match(/AOS Site\s+(\S+)/i);
    if (siteMatch?.[1]) {
      const ref = siteMatch[1];
      const sr = await prisma.siteRequest.findUnique({ where: { ref } });
      if (sr && sr.status !== 'confirmed') {
        await prisma.siteRequest.update({ where: { id: sr.id }, data: { status: 'confirmed', paymentMethod: 'slickpay-paid', paymentRef: String(invoiceId) } });
        await prisma.siteRequestEvent.create({ data: { requestId: sr.id, type: 'payment', message: 'SlickPay deposit received; payment confirmed automatically (webhook).' } }).catch(() => null);
        void sendSiteConfirmation(sr.id).catch((err: any) => console.error('[SlickPay] site confirmation error:', err?.message || err));
      }
      return res.json({ ok: true, siteRef: ref });
    }

    // Template asset purchase: AOS Template <slug> <token> <action>
    const tplMatch = note.match(/AOS Template\s+(\S+)\s+([a-f0-9]{24,64})\s+(prompt|download)/i);
    if (tplMatch?.[2]) {
      const { markUnlockPaidByToken, markUnlockPaidByInvoiceId } = await import('../site-factory/templateAssets');
      const rec = await markUnlockPaidByToken(tplMatch[2]) || await markUnlockPaidByInvoiceId(invoiceId);
      return res.json({ ok: true, template: tplMatch[1], token: tplMatch[2], unlocked: Boolean(rec) });
    }

    // Subscription invoices are noted as: AOS Subscription <plan> <payment reference>
    const subMatch = note.match(/AOS Subscription\s+(\S+)\s+(\S+)/i);
    if (subMatch?.[2]) {
      const reference = subMatch[2];
      const payment =
        (await prisma.subscriptionPayment.findUnique({ where: { reference } })) ||
        (await prisma.subscriptionPayment.findFirst({ where: { method: 'slickpay', providerRef: String(invoiceId) } }));
      if (!payment || payment.method !== 'slickpay') return res.json({ ok: true, ignored: 'unknown_subscription' });
      if (payment.status === 'paid') return res.json({ ok: true, duplicate: true, subscriptionRef: payment.reference });
      const plan = planOf(payment.plan);
      if (!plan) return res.json({ ok: true, ignored: 'unknown_plan' });
      await prisma.subscriptionPayment.update({ where: { id: payment.id }, data: { providerRef: String(invoiceId) } });
      await activateSubscription({ userId: payment.userId, plan: plan.id, paymentId: payment.id, price: payment.amount });
      return res.json({ ok: true, activated: true, subscriptionRef: payment.reference });
    }

    return res.json({ ok: true, ignored: 'unresolved_reference' });
  } catch (err: any) {
    console.error('[SlickPay] webhook failed:', err?.message || err);
    return res.status(500).json({ error: 'Webhook handling failed' });
  }
});
