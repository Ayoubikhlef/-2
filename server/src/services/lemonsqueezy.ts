import crypto from 'crypto';
import { fetchWithResilience } from '../utils/resilience';

const API = 'https://api.lemonsqueezy.com/v1';

const apiKey = () => (process.env.LEMONSQUEEZY_API_KEY || '').trim();
const storeId = () => (process.env.LEMONSQUEEZY_STORE_ID || '').trim();
const webhookSecret = () => (process.env.LEMONSQUEEZY_WEBHOOK_SECRET || '').trim();

const VARIANT_ENV: Record<string, string> = {
  monthly: 'LEMONSQUEEZY_VARIANT_MONTHLY',
  quarterly: 'LEMONSQUEEZY_VARIANT_QUARTERLY',
  yearly: 'LEMONSQUEEZY_VARIANT_YEARLY',
};

export function isLemonSqueezyConfigured(): boolean {
  return Boolean(apiKey() && storeId() && process.env.LEMONSQUEEZY_VARIANT_MONTHLY && process.env.LEMONSQUEEZY_VARIANT_QUARTERLY && process.env.LEMONSQUEEZY_VARIANT_YEARLY);
}

function variantIdForPlan(plan: string): string {
  const env = VARIANT_ENV[plan];
  const value = env ? (process.env[env] || '').trim() : '';
  return value;
}

async function ls<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetchWithResilience(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      Accept: 'application/vnd.api+json',
      'Content-Type': 'application/vnd.api+json',
      ...(init.headers as Record<string, string> | undefined),
    },
  }, {
    label: `lemonsqueezy.${path}`,
    timeoutMs: 15_000,
    breaker: 'lemonsqueezy',
  });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = body?.errors?.[0]?.detail || body?.errors?.[0]?.title || JSON.stringify(body).slice(0, 200);
    throw new Error(`LemonSqueezy ${res.status}: ${msg}`);
  }
  return body as T;
}

export async function createLemonSqueezyCheckout(input: {
  plan: string;
  reference: string;
  paymentId: string;
  userId: string;
  email?: string;
  name?: string;
  redirectUrl: string;
}): Promise<{ id: string; checkoutUrl: string }> {
  const variantId = variantIdForPlan(input.plan);
  if (!variantId) throw new Error(`No LemonSqueezy variant configured for plan ${input.plan}`);

  const payload = {
    data: {
      type: 'checkouts',
      attributes: {
        checkout_data: {
          email: input.email || undefined,
          name: input.name || undefined,
          custom: {
            payment_id: input.paymentId,
            reference: input.reference,
            user_id: input.userId,
            plan: input.plan,
          },
        },
        product_options: {
          redirect_url: input.redirectUrl,
          receipt_button_text: 'Return to AOS Tech Store',
          receipt_thank_you_note: 'Thank you for subscribing to AOS Tech Store.',
        },
        checkout_options: {
          embed: false,
          media: false,
          button_color: '#2E90FA',
        },
      },
      relationships: {
        store: { data: { type: 'stores', id: storeId() } },
        variant: { data: { type: 'variants', id: String(variantId) } },
      },
    },
  };

  const body: any = await ls('/checkouts', { method: 'POST', body: JSON.stringify(payload) });
  const id = String(body?.data?.id || '');
  const checkoutUrl = String(body?.data?.attributes?.url || '');
  if (!id || !checkoutUrl) throw new Error('LemonSqueezy checkout response missing url');
  return { id, checkoutUrl };
}

export function verifyLemonSqueezySignature(rawBody: Buffer | string | undefined, signature: string | undefined): boolean {
  const secret = webhookSecret();
  if (!secret || !rawBody || !signature) return false;
  const raw = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(String(rawBody), 'utf8');
  const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex');
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(String(signature), 'utf8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function lemonSqueezyCustomData(payload: any): { paymentId: string; reference: string; userId: string; plan: string } {
  // Webhook payload: meta.custom_data or data.attributes.first_order_item.custom_data depending on event.
  const meta = payload?.meta?.custom_data || {};
  const attr = payload?.data?.attributes || {};
  const orderItem = attr?.first_order_item || {};
  const custom = { ...orderItem.custom_data, ...attr.custom_data, ...meta };
  return {
    paymentId: String(custom.payment_id || custom.paymentId || ''),
    reference: String(custom.reference || ''),
    userId: String(custom.user_id || custom.userId || ''),
    plan: String(custom.plan || ''),
  };
}

export function isLemonSqueezyPaid(payload: any): boolean {
  const event = String(payload?.meta?.event_name || '');
  const status = String(payload?.data?.attributes?.status || '').toLowerCase();
  if (event === 'order_created') return status === 'paid';
  if (event === 'subscription_payment_success') return true;
  if (event === 'order_refunded') return false;
  return status === 'paid' || status === 'active';
}
