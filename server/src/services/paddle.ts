import crypto from 'crypto';
import { fetchWithResilience } from '../utils/resilience';

const LIVE_API = 'https://api.paddle.com';
const SANDBOX_API = 'https://sandbox-api.paddle.com';

const apiKey = () => (process.env.PADDLE_API_KEY || '').trim();
const webhookSecret = () => (process.env.PADDLE_WEBHOOK_SECRET || '').trim();
const env = () => ((process.env.PADDLE_ENV || 'sandbox').trim().toLowerCase() === 'live' ? 'live' : 'sandbox');
const base = () => (env() === 'live' ? LIVE_API : SANDBOX_API);

const PRICE_ENV: Record<string, string> = {
  monthly: 'PADDLE_PRICE_MONTHLY',
  quarterly: 'PADDLE_PRICE_QUARTERLY',
  yearly: 'PADDLE_PRICE_YEARLY',
};

export function isPaddleConfigured(): boolean {
  return Boolean(apiKey() && process.env.PADDLE_PRICE_MONTHLY && process.env.PADDLE_PRICE_QUARTERLY && process.env.PADDLE_PRICE_YEARLY);
}

function priceIdForPlan(plan: string): string {
  const key = PRICE_ENV[plan];
  return key ? (process.env[key] || '').trim() : '';
}

async function paddle<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetchWithResilience(`${base()}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(init.headers as Record<string, string> | undefined),
    },
  }, {
    label: `paddle.${path}`,
    timeoutMs: 15_000,
    breaker: 'paddle',
  });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = body?.error?.detail || body?.error?.code || JSON.stringify(body).slice(0, 200);
    throw new Error(`Paddle ${res.status}: ${msg}`);
  }
  return body as T;
}

export async function createPaddleCheckout(input: {
  plan: string;
  reference: string;
  paymentId: string;
  userId: string;
  email?: string;
}): Promise<{ id: string; checkoutUrl: string }> {
  const priceId = priceIdForPlan(input.plan);
  if (!priceId) throw new Error(`No Paddle price configured for plan ${input.plan}`);

  const body: any = await paddle('/transactions', {
    method: 'POST',
    body: JSON.stringify({
      items: [{ price_id: priceId, quantity: 1 }],
      collection_mode: 'automatic',
      custom_data: {
        payment_id: input.paymentId,
        reference: input.reference,
        user_id: input.userId,
        plan: input.plan,
      },
      ...(input.email ? { customer: { email: input.email } } : {}),
    }),
  });

  const data = body?.data || body;
  const id = String(data?.id || '');
  const checkoutUrl = String(data?.checkout?.url || '');
  if (!id || !checkoutUrl) {
    throw new Error('Paddle transaction response missing checkout url');
  }
  return { id, checkoutUrl };
}

export function verifyPaddleSignature(rawBody: Buffer | string | undefined, signatureHeader: string | undefined): boolean {
  const secret = webhookSecret();
  if (!secret || !rawBody || !signatureHeader) return false;
  // Paddle-Signature: ts=...;h1=...
  const parts = Object.fromEntries(String(signatureHeader).split(';').map((p) => {
    const i = p.indexOf('=');
    return i > -1 ? [p.slice(0, i), p.slice(i + 1)] : [p, ''];
  }));
  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1) return false;
  const raw = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : String(rawBody);
  const signedPayload = `${ts}:${raw}`;
  const expected = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(h1), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function paddleCustomData(payload: any): { paymentId: string; reference: string; userId: string; plan: string } {
  const custom = payload?.data?.custom_data || payload?.custom_data || {};
  return {
    paymentId: String(custom.payment_id || custom.paymentId || ''),
    reference: String(custom.reference || ''),
    userId: String(custom.user_id || custom.userId || ''),
    plan: String(custom.plan || ''),
  };
}

export function isPaddlePaid(payload: any): boolean {
  const event = String(payload?.event_type || payload?.type || '').toLowerCase();
  const status = String(payload?.data?.status || '').toLowerCase();
  if (event === 'transaction.completed' || event === 'transaction.paid') return true;
  if (status === 'completed' || status === 'paid') return true;
  return false;
}

export function isPaddleFailed(payload: any): boolean {
  const event = String(payload?.event_type || payload?.type || '').toLowerCase();
  const status = String(payload?.data?.status || '').toLowerCase();
  return event.includes('payment_failed') || status === 'canceled' || status === 'past_due';
}
