import { Router, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth';
import {
  ACCOUNT_FREE_PREVIEWS,
  PLANS,
  activateSubscription,
  createChargilyCheckout,
  getActiveSubscription,
  isChargilyConfigured,
  makeReference,
  manualPaymentDetails,
  planList,
  planOf,
  previewsUsed,
  publicSubscription,
  verifyChargilySignature,
} from '../services/subscription';
import {
  capturePaypalOrder,
  createPaypalOrder,
  isPaypalConfigured,
  paypalAmountDzdToUsd,
  verifyPaypalWebhook,
} from '../services/paypal';
import {
  ORDER_PREFIX,
  SITE_PREFIX,
  completeOrderCheckout,
  completeSiteCheckout,
} from '../services/paypalCheckout';

import { isSlickpayConfigured, createSlickpayInvoice, getSlickpayInvoice, slickpayPaidStatus } from '../services/slickpay';
import {
  createLemonSqueezyCheckout,
  isLemonSqueezyConfigured,
  isLemonSqueezyPaid,
  lemonSqueezyCustomData,
  verifyLemonSqueezySignature,
} from '../services/lemonsqueezy';
import {
  createPaddleCheckout,
  isPaddleConfigured,
  isPaddleFailed,
  isPaddlePaid,
  paddleCustomData,
  verifyPaddleSignature,
} from '../services/paddle';

export const subscriptionRouter = Router();

const planSchema = z.enum(['monthly', 'quarterly', 'yearly']);
const methodSchema = z.enum(['chargily', 'paypal', 'slickpay', 'lemonsqueezy', 'paddle', 'ccp', 'baridimob']);

function paymentView(payment: any) {
  return {
    id: payment.id,
    plan: payment.plan,
    amount: payment.amount,
    method: payment.method,
    status: payment.status,
    reference: payment.reference,
    checkoutUrl: payment.checkoutUrl || null,
    note: payment.note || null,
    hasProof: Boolean(payment.proofUrl),
    paidAt: payment.paidAt,
    createdAt: payment.createdAt,
  };
}

function publicBaseUrl(): string {
  const configured = (process.env.PUBLIC_SITE_URL || '').trim().replace(/\/+$/, '');
  return configured || 'https://aos-tech.store';
}

/** Finalize a PayPal order: capture it, check the amount, then grant access. */
async function completePaypalPayment(payment: any, orderId: string) {
  if (payment.status === 'paid') return { duplicate: true };
  const captured = await capturePaypalOrder(orderId);
  if (captured.status !== 'COMPLETED') {
    throw new Error(`PayPal capture status ${captured.status || 'unknown'}`);
  }
  const expected = Number(paypalAmountDzdToUsd(payment.amount));
  if (expected && Math.abs(Number(captured.amountUsd) - expected) > 0.02) {
    throw new Error('PayPal capture amount does not match the payment');
  }
  const plan = planOf(payment.plan);
  if (!plan) throw new Error('Unknown plan');
  await prisma.subscriptionPayment.update({
    where: { id: payment.id },
    data: { providerRef: orderId },
  });
  await activateSubscription({
    userId: payment.userId,
    plan: plan.id,
    paymentId: payment.id,
    price: payment.amount,
  });
  return { activated: true };
}

/* -------------------------------------------------------------------------
 * Public plans
 * ---------------------------------------------------------------------- */

subscriptionRouter.get('/plans', (_req, res: Response) => {
  res.json({
    plans: planList(),
    currency: 'DZD',
    chargily: isChargilyConfigured(),
    paypal: isPaypalConfigured(),
    slickpay: isSlickpayConfigured(),
    lemonsqueezy: isLemonSqueezyConfigured(),
    paddle: isPaddleConfigured(),
    previews: { limit: ACCOUNT_FREE_PREVIEWS },
  });
});

/* -------------------------------------------------------------------------
 * Customer endpoints
 * ---------------------------------------------------------------------- */

subscriptionRouter.get('/me', requireAuth, async (req: AuthRequest, res: Response) => {
  const userId = req.userId!;
  const [subscription, used, payments] = await Promise.all([
    getActiveSubscription(userId),
    previewsUsed(userId),
    prisma.subscriptionPayment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  ]);

  res.json({
    subscription: publicSubscription(subscription),
    previews: {
      limit: ACCOUNT_FREE_PREVIEWS,
      used,
      remaining: subscription ? null : Math.max(0, ACCOUNT_FREE_PREVIEWS - used),
    },
    payments: payments.map(paymentView),
    chargily: isChargilyConfigured(),
    // The subscription page also reads this flag from /me; without it, a
    // signed-in customer would lose the PayPal option after the plans request.
    paypal: isPaypalConfigured(),
    slickpay: isSlickpayConfigured(),
    lemonsqueezy: isLemonSqueezyConfigured(),
    paddle: isPaddleConfigured(),
    plans: planList(),
  });
});

subscriptionRouter.post('/checkout', requireAuth, async (req: AuthRequest, res: Response) => {
  const parsed = z
    .object({ plan: planSchema, method: methodSchema })
    .safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: 'Invalid plan or payment method',
      code: 'invalid_checkout',
      details: parsed.error.issues,
    });
  }

  const { plan: planId, method } = parsed.data;
  const plan = PLANS[planId];
  const userId = req.userId!;

  if (method === 'chargily' && !isChargilyConfigured()) {
    return res.status(400).json({
      error: 'Card payment is not configured yet',
      code: 'chargily_not_configured',
    });
  }
  if (method === 'paypal' && !isPaypalConfigured()) {
    return res.status(400).json({
      error: 'PayPal is not configured yet',
      code: 'paypal_not_configured',
    });
  }

  if (method === 'slickpay' && !isSlickpayConfigured()) {
    return res.status(400).json({
      error: 'SlickPay is not configured yet',
      code: 'slickpay_not_configured',
    });
  }

  if (method === 'lemonsqueezy' && !isLemonSqueezyConfigured()) {
    return res.status(400).json({
      error: 'Lemon Squeezy is not configured yet',
      code: 'lemonsqueezy_not_configured',
    });
  }

  if (method === 'paddle' && !isPaddleConfigured()) {
    return res.status(400).json({
      error: 'Paddle is not configured yet',
      code: 'paddle_not_configured',
    });
  }

  // Reuse a recent pending manual payment so refreshing the page does not
  // create a new reference every time.
  if (method !== 'chargily' && method !== 'paypal' && method !== 'slickpay' && method !== 'lemonsqueezy' && method !== 'paddle') {
    const existing = await prisma.subscriptionPayment.findFirst({
      where: {
        userId,
        plan: planId,
        method,
        status: 'pending',
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (existing) {
      return res.json({
        mode: 'manual',
        payment: paymentView(existing),
        instructions: await manualPaymentDetails(),
      });
    }
  }

  const reference = makeReference();
  const payment = await prisma.subscriptionPayment.create({
    data: {
      userId,
      plan: planId,
      amount: plan.price,
      method,
      status: 'pending',
      reference,
    },
  });

  if (method === 'chargily') {
    try {
      const checkout = await createChargilyCheckout({
        amount: plan.price,
        reference,
        paymentId: payment.id,
        userId,
        plan: planId,
        successUrl: `${publicBaseUrl()}/subscription?status=success&payment=${encodeURIComponent(reference)}`,
        failureUrl: `${publicBaseUrl()}/subscription?status=failed&payment=${encodeURIComponent(reference)}`,
      });
      const updated = await prisma.subscriptionPayment.update({
        where: { id: payment.id },
        data: {
          providerRef: checkout.id || null,
          checkoutUrl: checkout.checkoutUrl,
        },
      });
      return res.json({
        mode: 'redirect',
        checkoutUrl: checkout.checkoutUrl,
        payment: paymentView(updated),
      });
    } catch (err: any) {
      await prisma.subscriptionPayment
        .update({ where: { id: payment.id }, data: { status: 'failed', note: 'Chargily checkout failed' } })
        .catch(() => null);
      console.error('[Subscription] Chargily checkout failed:', err?.message || err);
      return res.status(502).json({
        error: 'Card payment could not be started. Choose CCP or BaridiMob.',
        code: 'chargily_error',
      });
    }
  }

  if (method === 'paypal') {
    const amountUsd = paypalAmountDzdToUsd(plan.price);
    if (!amountUsd) {
      await prisma.subscriptionPayment
        .update({ where: { id: payment.id }, data: { status: 'failed', note: 'PAYPAL_USD_RATE is missing or invalid' } })
        .catch(() => null);
      return res.status(500).json({ error: 'PayPal conversion rate is not configured', code: 'paypal_rate_invalid' });
    }
    try {
      const order = await createPaypalOrder({
        amountUsd,
        reference,
        paymentId: payment.id,
        returnUrl: `${publicBaseUrl()}/api/subscription/paypal/return?reference=${encodeURIComponent(reference)}`,
        cancelUrl: `${publicBaseUrl()}/api/subscription/paypal/cancel?reference=${encodeURIComponent(reference)}`,
      });
      const updated = await prisma.subscriptionPayment.update({
        where: { id: payment.id },
        data: { providerRef: order.id, checkoutUrl: order.approveUrl },
      });
      return res.json({
        mode: 'redirect',
        checkoutUrl: order.approveUrl,
        payment: paymentView(updated),
      });
    } catch (err: any) {
      await prisma.subscriptionPayment
        .update({ where: { id: payment.id }, data: { status: 'failed', note: String(err?.message || err).slice(0, 300) } })
        .catch(() => null);
      console.error('[Subscription] PayPal order failed:', err?.message || err);
      return res.status(502).json({ error: 'PayPal checkout could not be started', code: 'paypal_error' });
    }
  }

  if (method === 'slickpay') {
    try {
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true } });
      const parts = (user?.name || 'Client AOS').trim().split(/\s+/).filter(Boolean);
      const inv = await createSlickpayInvoice({
        amount: plan.price,
        firstname: parts[0] || 'Client',
        lastname: parts.slice(1).join(' ') || 'AOS',
        email: user?.email || undefined,
        url: `${publicBaseUrl()}/api/subscription/slickpay/return?reference=${encodeURIComponent(reference)}`,
        note: `AOS Subscription ${plan.id} ${reference}`,
        webhookUrl: `${publicBaseUrl()}/api/slickpay/webhook`,
        items: [{ name: `Abonnement ${plan.name.fr}`, price: Math.round(plan.price), quantity: 1 }],
      });
      const updated = await prisma.subscriptionPayment.update({
        where: { id: payment.id },
        data: { providerRef: String(inv.id || ''), checkoutUrl: inv.paymentUrl },
      });
      return res.json({
        mode: 'redirect',
        checkoutUrl: inv.paymentUrl,
        payment: paymentView(updated),
      });
    } catch (err: any) {
      await prisma.subscriptionPayment
        .update({ where: { id: payment.id }, data: { status: 'failed', note: String(err?.message || err).slice(0, 300) } })
        .catch(() => null);
      console.error('[Subscription] SlickPay invoice failed:', err?.message || err);
      return res.status(502).json({ error: 'SlickPay checkout could not be started', code: 'slickpay_error' });
    }
  }

  if (method === 'lemonsqueezy') {
    try {
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true } });
      const checkout = await createLemonSqueezyCheckout({
        plan: planId,
        reference,
        paymentId: payment.id,
        userId,
        email: user?.email || undefined,
        name: user?.name || undefined,
        redirectUrl: `${publicBaseUrl()}/api/subscription/lemonsqueezy/return?reference=${encodeURIComponent(reference)}`,
      });
      const updated = await prisma.subscriptionPayment.update({
        where: { id: payment.id },
        data: { providerRef: checkout.id, checkoutUrl: checkout.checkoutUrl },
      });
      return res.json({
        mode: 'redirect',
        checkoutUrl: checkout.checkoutUrl,
        payment: paymentView(updated),
      });
    } catch (err: any) {
      await prisma.subscriptionPayment
        .update({ where: { id: payment.id }, data: { status: 'failed', note: String(err?.message || err).slice(0, 300) } })
        .catch(() => null);
      console.error('[Subscription] Lemon Squeezy checkout failed:', err?.message || err);
      return res.status(502).json({ error: 'Lemon Squeezy checkout could not be started', code: 'lemonsqueezy_error' });
    }
  }

  if (method === 'paddle') {
    try {
      const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true, email: true } });
      const checkout = await createPaddleCheckout({
        plan: planId,
        reference,
        paymentId: payment.id,
        userId,
        email: user?.email || undefined,
      });
      const updated = await prisma.subscriptionPayment.update({
        where: { id: payment.id },
        data: { providerRef: checkout.id, checkoutUrl: checkout.checkoutUrl },
      });
      return res.json({
        mode: 'redirect',
        checkoutUrl: checkout.checkoutUrl,
        payment: paymentView(updated),
      });
    } catch (err: any) {
      await prisma.subscriptionPayment
        .update({ where: { id: payment.id }, data: { status: 'failed', note: String(err?.message || err).slice(0, 300) } })
        .catch(() => null);
      console.error('[Subscription] Paddle checkout failed:', err?.message || err);
      return res.status(502).json({ error: 'Paddle checkout could not be started', code: 'paddle_error' });
    }
  }

  res.json({
    mode: 'manual',
    payment: paymentView(payment),
    instructions: await manualPaymentDetails(),
  });
});

/* -------------------------------------------------------------------------
 * SlickPay return (subscription)
 * ---------------------------------------------------------------------- */

subscriptionRouter.get('/slickpay/return', async (req, res: Response) => {
  let invoiceId = String(req.query.invoice || req.query.invoice_id || req.query.id || '').trim();
  if (invoiceId === '{invoice_id}' || invoiceId === '{id}') invoiceId = '';
  const reference = String(req.query.reference || '');
  const payment = reference
    ? await prisma.subscriptionPayment.findUnique({ where: { reference } })
    : null;
  if (!payment || payment.method !== 'slickpay') {
    return res.redirect(303, `${publicBaseUrl()}/subscription?status=failed&payment=slickpay_invalid`);
  }
  // Fallback: use the invoice id stored at checkout when SlickPay redirects
  // back without an invoice id in the query string.
  if (!invoiceId) {
    const stored = String(payment.providerRef || '').trim();
    if (/^\d+$/.test(stored)) invoiceId = stored;
  }
  if (payment.status === 'paid') {
    return res.redirect(303, `${publicBaseUrl()}/subscription?status=success&payment=${encodeURIComponent(payment.reference)}&provider=slickpay`);
  }
  try {
    if (invoiceId) {
      const inv = await getSlickpayInvoice(invoiceId);
      if (slickpayPaidStatus(inv)) {
        if (payment.status !== 'paid') {
          const plan = planOf(payment.plan);
          if (plan) {
            await prisma.subscriptionPayment.update({ where: { id: payment.id }, data: { providerRef: String(invoiceId) } });
            await activateSubscription({ userId: payment.userId, plan: plan.id, paymentId: payment.id, price: payment.amount });
          }
        }
        return res.redirect(303, `${publicBaseUrl()}/subscription?status=success&payment=${encodeURIComponent(payment.reference)}&provider=slickpay`);
      }
      return res.redirect(303, `${publicBaseUrl()}/subscription?status=failed&payment=${encodeURIComponent(payment.reference)}&provider=slickpay`);
    }
    return res.redirect(303, `${publicBaseUrl()}/subscription?status=failed&payment=${encodeURIComponent(payment.reference)}&provider=slickpay`);
  } catch (err: any) {
    console.error('[Subscription] SlickPay return failed:', err?.message || err);
    return res.redirect(303, `${publicBaseUrl()}/subscription?status=failed&payment=${encodeURIComponent(payment.reference)}&provider=slickpay`);
  }
});

/* -------------------------------------------------------------------------
 * Lemon Squeezy return + webhook
 * ---------------------------------------------------------------------- */

subscriptionRouter.get('/lemonsqueezy/return', async (req, res: Response) => {
  const reference = String(req.query.reference || '');
  const payment = reference
    ? await prisma.subscriptionPayment.findUnique({ where: { reference } })
    : null;
  if (!payment || payment.method !== 'lemonsqueezy') {
    return res.redirect(303, `${publicBaseUrl()}/subscription?status=failed&payment=lemonsqueezy_invalid`);
  }
  // Activation is finalized by webhook; return just brings the user back.
  const status = payment.status === 'paid' ? 'success' : 'pending';
  return res.redirect(303, `${publicBaseUrl()}/subscription?status=${status}&payment=${encodeURIComponent(payment.reference)}&provider=lemonsqueezy`);
});

subscriptionRouter.post('/lemonsqueezy/webhook', async (req, res: Response) => {
  const signature = Array.isArray(req.headers['x-signature']) ? req.headers['x-signature'][0] : req.headers['x-signature'];
  const raw = (req as any).rawBody;
  if (!verifyLemonSqueezySignature(raw, signature as string | undefined)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const event = req.body || {};
  const custom = lemonSqueezyCustomData(event);
  const providerRef = String(event?.data?.id || '');

  const payment = custom.paymentId
    ? await prisma.subscriptionPayment.findUnique({ where: { id: custom.paymentId } })
    : custom.reference
      ? await prisma.subscriptionPayment.findUnique({ where: { reference: custom.reference } })
      : providerRef
        ? await prisma.subscriptionPayment.findFirst({ where: { providerRef, method: 'lemonsqueezy' } })
        : null;

  if (!payment) return res.json({ ok: true, ignored: 'unknown_payment' });
  if (payment.status === 'paid') return res.json({ ok: true, duplicate: true });

  if (isLemonSqueezyPaid(event)) {
    const plan = planOf(payment.plan);
    if (!plan) return res.status(400).json({ error: 'Unknown plan' });
    await prisma.subscriptionPayment.update({ where: { id: payment.id }, data: { providerRef: providerRef || payment.providerRef } });
    await activateSubscription({ userId: payment.userId, plan: plan.id, paymentId: payment.id, price: payment.amount });
    return res.json({ ok: true, activated: true });
  }

  // For non-paid events (e.g. refunded/failed) mark as failed when pending.
  const name = String(event?.meta?.event_name || '').toLowerCase();
  if (name.includes('refunded') || name.includes('failed') || name.includes('expired')) {
    await prisma.subscriptionPayment.update({ where: { id: payment.id }, data: { status: 'failed', note: `Lemon Squeezy: ${name || 'failed'}` } }).catch(() => null);
  }
  return res.json({ ok: true, ignored: name || 'event' });
});

/* -------------------------------------------------------------------------
 * Paddle return + webhook
 * ---------------------------------------------------------------------- */

subscriptionRouter.get('/paddle/return', async (req, res: Response) => {
  const reference = String(req.query.reference || '');
  const payment = reference
    ? await prisma.subscriptionPayment.findUnique({ where: { reference } })
    : null;
  if (!payment || payment.method !== 'paddle') {
    return res.redirect(303, `${publicBaseUrl()}/subscription?status=failed&payment=paddle_invalid`);
  }
  const status = payment.status === 'paid' ? 'success' : 'pending';
  return res.redirect(303, `${publicBaseUrl()}/subscription?status=${status}&payment=${encodeURIComponent(payment.reference)}&provider=paddle`);
});

subscriptionRouter.post('/paddle/webhook', async (req, res: Response) => {
  const signature = Array.isArray(req.headers['paddle-signature']) ? req.headers['paddle-signature'][0] : req.headers['paddle-signature'];
  const raw = (req as any).rawBody;
  if (!verifyPaddleSignature(raw, signature as string | undefined)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const event = req.body || {};
  const custom = paddleCustomData(event);
  const providerRef = String(event?.data?.id || '');

  const payment = custom.paymentId
    ? await prisma.subscriptionPayment.findUnique({ where: { id: custom.paymentId } })
    : custom.reference
      ? await prisma.subscriptionPayment.findUnique({ where: { reference: custom.reference } })
      : providerRef
        ? await prisma.subscriptionPayment.findFirst({ where: { providerRef, method: 'paddle' } })
        : null;

  if (!payment) return res.json({ ok: true, ignored: 'unknown_payment' });
  if (payment.status === 'paid') return res.json({ ok: true, duplicate: true });

  if (isPaddlePaid(event)) {
    const plan = planOf(payment.plan);
    if (!plan) return res.status(400).json({ error: 'Unknown plan' });
    await prisma.subscriptionPayment.update({ where: { id: payment.id }, data: { providerRef: providerRef || payment.providerRef } });
    await activateSubscription({ userId: payment.userId, plan: plan.id, paymentId: payment.id, price: payment.amount });
    return res.json({ ok: true, activated: true });
  }

  if (isPaddleFailed(event)) {
    await prisma.subscriptionPayment.update({ where: { id: payment.id }, data: { status: 'failed', note: `Paddle: ${String(event?.event_type || 'failed')}` } }).catch(() => null);
  }
  return res.json({ ok: true, ignored: String(event?.event_type || 'event') });
});

/* -------------------------------------------------------------------------
 * PayPal return + webhook
 * ---------------------------------------------------------------------- */

subscriptionRouter.get('/paypal/return', async (req, res: Response) => {
  const orderId = String(req.query.token || '');
  const reference = String(req.query.reference || '');
  const payment = reference
    ? await prisma.subscriptionPayment.findUnique({ where: { reference } })
    : orderId
      ? await prisma.subscriptionPayment.findFirst({ where: { providerRef: orderId } })
      : null;
  if (!payment || payment.method !== 'paypal' || (orderId && payment.providerRef !== orderId)) {
    return res.redirect(303, `${publicBaseUrl()}/subscription?status=failed&payment=paypal_invalid`);
  }
  try {
    await completePaypalPayment(payment, orderId || String(payment.providerRef || ''));
    return res.redirect(303, `${publicBaseUrl()}/subscription?status=success&payment=${encodeURIComponent(payment.reference)}&provider=paypal`);
  } catch (err: any) {
    console.error('[Subscription] PayPal return failed:', err?.message || err);
    return res.redirect(303, `${publicBaseUrl()}/subscription?status=failed&payment=${encodeURIComponent(payment.reference)}&provider=paypal`);
  }
});

subscriptionRouter.get('/paypal/cancel', async (req, res: Response) => {
  const reference = String(req.query.reference || '');
  const payment = reference
    ? await prisma.subscriptionPayment.findUnique({ where: { reference } })
    : null;
  if (payment && payment.method === 'paypal' && payment.status === 'pending') {
    await prisma.subscriptionPayment.update({ where: { id: payment.id }, data: { status: 'failed', note: 'PayPal checkout cancelled' } });
  }
  return res.redirect(303, `${publicBaseUrl()}/subscription?status=failed&payment=${encodeURIComponent(reference || 'paypal')}&provider=paypal`);
});

subscriptionRouter.post('/paypal/webhook', async (req, res: Response) => {
  const raw = (req as any).rawBody;
  if (!(await verifyPaypalWebhook(req.headers, raw || JSON.stringify(req.body || {})))) {
    return res.status(401).json({ error: 'Invalid webhook signature' });
  }
  const event = req.body || {};
  const type = String(event.type || '');
  const resource = event.resource || {};

  // One webhook serves subscriptions, store orders and site deposits. The
  // custom_id prefix decides which confirmation path owns the capture.
  const customId = String(resource?.custom_id || '');
  if (customId.startsWith(ORDER_PREFIX) || customId.startsWith(SITE_PREFIX)) {
    const paypalOrderId = String(
      resource?.supplementary_data?.related_ids?.order_id ||
        (type.startsWith('CHECKOUT.ORDER.') ? resource?.id : '') ||
        '',
    );
    if (!paypalOrderId) return res.json({ ok: true, ignored: 'missing_order_id' });
    const ref = customId.slice(customId.indexOf(':') + 1);
    try {
      const result = customId.startsWith(ORDER_PREFIX)
        ? await completeOrderCheckout(ref, paypalOrderId)
        : await completeSiteCheckout(ref, paypalOrderId);
      return res.json({ ok: true, ...result });
    } catch (err: any) {
      console.error('[PayPal] generic webhook failed:', err?.message || err);
      return res.status(500).json({ error: 'Could not complete payment' });
    }
  }

  const orderId = String(
    resource?.supplementary_data?.related_ids?.order_id ||
      resource?.custom_id ||
      resource?.id ||
      '',
  );

  if (type === 'PAYMENT.CAPTURE.COMPLETED' || type === 'CHECKOUT.ORDER.APPROVED') {
    const payment = orderId
      ? await prisma.subscriptionPayment.findFirst({ where: { providerRef: orderId, method: 'paypal' } })
      : null;
    if (!payment) return res.json({ ok: true, ignored: 'unknown_payment' });
    if (payment.status === 'paid') return res.json({ ok: true, duplicate: true });
    try {
      const result = await completePaypalPayment(payment, orderId);
      return res.json({ ok: true, ...result });
    } catch (err: any) {
      console.error('[Subscription] PayPal webhook failed:', err?.message || err);
      return res.status(500).json({ error: 'Could not complete payment' });
    }
  }
  return res.json({ ok: true, ignored: type || 'unknown_event' });
});

// Receipts are compressed to a JPEG data URL in the browser. Keeping the
// column limited to image data URLs stops an uploaded string from becoming a
// `data:text/html` page that an admin would open from the payments table.
const receiptSchema = z
  .string()
  .max(900_000)
  .refine(
    (value) => /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value),
    'Receipt must be an image',
  );

subscriptionRouter.post('/payments/:id/proof', requireAuth, async (req: AuthRequest, res: Response) => {
  const parsed = z
    .object({
      proof: receiptSchema.optional(),
      note: z.string().max(600).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid receipt', code: 'invalid_proof' });
  }

  const payment = await prisma.subscriptionPayment.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!payment) return res.status(404).json({ error: 'Payment not found', code: 'not_found' });
  if (['chargily', 'paypal', 'slickpay', 'lemonsqueezy', 'paddle'].includes(payment.method)) {
    return res.status(400).json({ error: 'Online payments confirm automatically', code: 'auto_payment' });
  }
  if (payment.status === 'paid') {
    return res.status(409).json({ error: 'Payment already confirmed', code: 'already_paid' });
  }

  const updated = await prisma.subscriptionPayment.update({
    where: { id: payment.id },
    data: {
      ...(parsed.data.proof ? { proofUrl: parsed.data.proof } : {}),
      ...(parsed.data.note ? { note: parsed.data.note } : {}),
    },
  });

  res.json({ ok: true, payment: paymentView(updated) });
});

/* -------------------------------------------------------------------------
 * Chargily webhook
 * ---------------------------------------------------------------------- */

subscriptionRouter.post('/chargily/webhook', async (req, res: Response) => {
  const signature = Array.isArray(req.headers.signature)
    ? req.headers.signature[0]
    : req.headers.signature;
  const raw = (req as any).rawBody;
  if (!verifyChargilySignature(raw, signature)) {
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const event = req.body || {};
  const type = String(event.type || '');
  const data = event.data || {};
  const metadata: Array<{ key: string; value: string }> = Array.isArray(data.metadata) ? data.metadata : [];
  const byKey = (key: string) => metadata.find((entry) => entry?.key === key)?.value || '';
  const paymentId = byKey('paymentId');
  const reference = byKey('reference') || '';
  const providerRef = String(data.id || '');

  if (type === 'checkout.paid') {
    const payment = paymentId
      ? await prisma.subscriptionPayment.findUnique({ where: { id: paymentId } })
      : reference
        ? await prisma.subscriptionPayment.findUnique({ where: { reference } })
        : providerRef
          ? await prisma.subscriptionPayment.findFirst({ where: { providerRef } })
          : null;

    if (!payment) return res.json({ ok: true, ignored: 'unknown_payment' });
    if (payment.status === 'paid') return res.json({ ok: true, duplicate: true });

    const plan = planOf(payment.plan);
    if (!plan) return res.json({ ok: true, ignored: 'unknown_plan' });

    await prisma.subscriptionPayment.update({
      where: { id: payment.id },
      data: { providerRef: providerRef || payment.providerRef },
    });
    await activateSubscription({
      userId: payment.userId,
      plan: plan.id,
      paymentId: payment.id,
      price: payment.amount,
    });
    return res.json({ ok: true, activated: true });
  }

  if (type === 'checkout.failed' || type === 'checkout.expired' || type === 'checkout.canceled') {
    const payment = paymentId
      ? await prisma.subscriptionPayment.findUnique({ where: { id: paymentId } })
      : null;
    if (payment && payment.status === 'pending') {
      await prisma.subscriptionPayment.update({
        where: { id: payment.id },
        data: { status: type === 'checkout.expired' ? 'expired' : 'failed' },
      });
    }
    return res.json({ ok: true });
  }

  res.json({ ok: true, ignored: type || 'unknown_event' });
});

/* -------------------------------------------------------------------------
 * Admin endpoints
 * ---------------------------------------------------------------------- */

subscriptionRouter.get(
  '/admin/payments',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  async (req: AuthRequest, res: Response) => {
    const status = ['pending', 'paid', 'failed', 'rejected', 'expired'].includes(String(req.query.status))
      ? String(req.query.status)
      : undefined;
    const payments = await prisma.subscriptionPayment.findMany({
      where: status ? { status } : {},
      orderBy: { createdAt: 'desc' },
      take: 150,
      include: { user: { select: { id: true, email: true, name: true } } },
    });
    res.json({
      payments: payments.map((payment) => ({
        ...paymentView(payment),
        proofUrl: payment.proofUrl || null,
        user: payment.user,
      })),
    });
  },
);

subscriptionRouter.post(
  '/admin/payments/:id/confirm',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  async (req: AuthRequest, res: Response) => {
    const payment = await prisma.subscriptionPayment.findUnique({ where: { id: req.params.id } });
    if (!payment) return res.status(404).json({ error: 'Payment not found', code: 'not_found' });
    if (payment.status === 'paid') {
      return res.status(409).json({ error: 'Payment already confirmed', code: 'already_paid' });
    }
    const plan = planOf(payment.plan);
    if (!plan) return res.status(400).json({ error: 'Unknown plan', code: 'unknown_plan' });

    const subscription = await activateSubscription({
      userId: payment.userId,
      plan: plan.id,
      paymentId: payment.id,
      price: payment.amount,
    });
    res.json({
      ok: true,
      subscription: {
        plan: subscription.plan,
        status: subscription.status,
        startsAt: subscription.startsAt,
        endsAt: subscription.endsAt,
      },
    });
  },
);

subscriptionRouter.post(
  '/admin/payments/:id/reject',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  async (req: AuthRequest, res: Response) => {
    const payment = await prisma.subscriptionPayment.findUnique({ where: { id: req.params.id } });
    if (!payment) return res.status(404).json({ error: 'Payment not found', code: 'not_found' });
    const updated = await prisma.subscriptionPayment.update({
      where: { id: payment.id },
      data: { status: 'rejected' },
    });
    res.json({ ok: true, payment: paymentView(updated) });
  },
);

subscriptionRouter.post(
  '/admin/grant',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  async (req: AuthRequest, res: Response) => {
    const parsed = z
      .object({ email: z.string().email(), plan: planSchema })
      .safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Email and plan are required', code: 'invalid_grant' });
    }
    const email = parsed.data.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(404).json({ error: 'No account with that email', code: 'no_account' });

    const plan = PLANS[parsed.data.plan];
    await prisma.subscriptionPayment.create({
      data: {
        userId: user.id,
        plan: plan.id,
        amount: plan.price,
        method: 'admin',
        status: 'paid',
        reference: makeReference('AOS-GRANT'),
        paidAt: new Date(),
      },
    });
    const subscription = await activateSubscription({
      userId: user.id,
      plan: plan.id,
      price: plan.price,
    });
    res.json({
      ok: true,
      user: { email: user.email, name: user.name },
      subscription: {
        plan: subscription.plan,
        status: subscription.status,
        endsAt: subscription.endsAt,
      },
    });
  },
);

subscriptionRouter.get(
  '/admin/subscriptions',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  async (_req: AuthRequest, res: Response) => {
    const subscriptions = await prisma.subscription.findMany({
      orderBy: { updatedAt: 'desc' },
      take: 150,
      include: { user: { select: { id: true, email: true, name: true } } },
    });
    res.json({
      subscriptions: subscriptions.map((subscription) => ({
        id: subscription.id,
        plan: subscription.plan,
        status: subscription.status,
        price: subscription.price,
        startsAt: subscription.startsAt,
        endsAt: subscription.endsAt,
        user: subscription.user,
      })),
    });
  },
);

subscriptionRouter.post(
  '/admin/subscriptions/:userId/cancel',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  async (req: AuthRequest, res: Response) => {
    const subscription = await prisma.subscription.findUnique({
      where: { userId: req.params.userId },
    });
    if (!subscription) return res.status(404).json({ error: 'Subscription not found', code: 'not_found' });
    const updated = await prisma.subscription.update({
      where: { id: subscription.id },
      data: { status: 'cancelled', endsAt: new Date() },
    });
    res.json({ ok: true, subscription: { status: updated.status, endsAt: updated.endsAt } });
  },
);
