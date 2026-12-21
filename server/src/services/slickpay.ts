const BASE = (process.env.SLICKPAY_BASE_URL || 'https://prodapi.slick-pay.com/api/v2').replace(/\/+$/, '');
const DEV_BASE = (process.env.SLICKPAY_DEV_BASE_URL || 'https://devapi.slick-pay.com/api/v2').replace(/\/+$/, '');

export function slickpayMode(): 'sandbox' | 'live' {
  return (process.env.SLICKPAY_MODE || '').toLowerCase() === 'live' ? 'live' : 'sandbox';
}

function apiBase() {
  return slickpayMode() === 'live' ? BASE : DEV_BASE;
}

export function isSlickpayConfigured(): boolean {
  return Boolean((process.env.SLICKPAY_PUBLIC_KEY || '').trim());
}

function authHeader() {
  const key = (process.env.SLICKPAY_PUBLIC_KEY || '').trim();
  return { Authorization: `Bearer ${key}`, Accept: 'application/json', 'Content-Type': 'application/json' };
}

async function spFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${apiBase()}${path}`, {
    ...init,
    headers: { ...authHeader(), ...(init?.headers || {}) },
  });
  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = { raw: text }; }
  if (!res.ok) {
    const msg = data?.message || data?.error || `SlickPay HTTP ${res.status}`;
    const err: any = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data as T;
}

export type SlickpayInvoiceInput = {
  amount: number;
  firstname?: string;
  lastname?: string;
  phone?: string;
  email?: string;
  address?: string;
  url?: string;
  note?: string;
  items?: Array<{ name: string; price: number; quantity: number }>;
  qrcode?: boolean;
  webhookUrl?: string;
  webhookSignature?: string;
};

export type SlickpayInvoice = {
  success?: number;
  message?: string;
  id?: number;
  url?: string;
  data?: any;
};

export async function createSlickpayInvoice(input: SlickpayInvoiceInput): Promise<{ id: number | null; paymentUrl: string; raw: any }> {
  const body: any = {
    amount: Math.round(Number(input.amount)),
    url: input.url,
    qrcode: input.qrcode ?? false,
    firstname: input.firstname || 'Client',
    lastname: input.lastname || 'AOS',
    phone: (input.phone || '').replace(/\s+/g, '') || '0000000000',
    email: input.email || undefined,
    address: input.address || 'Algeria',
    note: input.note,
    items: (input.items && input.items.length ? input.items : [{ name: input.note || 'Order', price: Math.round(Number(input.amount)), quantity: 1 }]),
  };
  if (input.webhookUrl) body.webhook_url = input.webhookUrl;
  if (input.webhookSignature) body.webhook_signature = input.webhookSignature;
  Object.keys(body).forEach((k) => (body[k] === undefined || body[k] === null || body[k] === '') && delete body[k]);

  const data = await spFetch<SlickpayInvoice>('/users/invoices', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  const paymentUrl = data?.url || data?.data?.url || data?.data?.payment_url;
  if (!paymentUrl) throw new Error('SlickPay did not return a payment URL');
  return { id: data?.id ?? data?.data?.id ?? null, paymentUrl, raw: data };
}

export async function getSlickpayInvoice(invoiceId: number | string): Promise<any> {
  const data = await spFetch<any>(`/users/invoices/${encodeURIComponent(String(invoiceId))}`);
  return data?.data ?? data;
}

export function slickpayPaidStatus(inv: any): boolean {
  const s = String(inv?.payment_status || inv?.status || '').toLowerCase();
  return s === 'paid' || s === 'completed' || s === 'success' || inv?.paid === true || inv?.is_paid === true;
}
