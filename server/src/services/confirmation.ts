import { prisma } from '../utils/prisma';
import { fixMojibakeData } from '../utils/encoding';
import {
  sendConfirmation,
  getWhatsAppMode,
  type ConfirmationInput,
  type ConfirmationLanguage,
  type ConfirmationResult,
} from './whatsapp';

const SITE_URL = (process.env.PUBLIC_SITE_URL || 'https://aos-tech.store').replace(/\/$/, '');
const PRODUCTS_KEY = 'aos_products';

type CatalogProduct = {
  id?: number;
  nameAr?: string;
  nameFr?: string;
  nameEn?: string;
  name?: string;
  image?: string;
  images?: string[];
};

/** Public https URL for a WhatsApp image message (relative paths need a base). */
function absoluteUrl(url?: string | null): string | undefined {
  const value = url?.trim();
  if (!value || value.startsWith('data:')) return undefined;
  if (/^https?:\/\//i.test(value)) return value.replace(/^http:\/\//i, 'https://');
  return `${SITE_URL}/${value.replace(/^\//, '')}`;
}

/** Arabic is the store's default; only an unmistakably French name switches. */
export function detectLanguage(value?: string | null): ConfirmationLanguage {
  const text = value || '';
  if (/[àâäçéèêëîïöùûüÿœ]/i.test(text)) return 'fr';
  return 'ar';
}

async function loadCatalog(): Promise<CatalogProduct[]> {
  try {
    const setting = await prisma.setting.findUnique({ where: { key: PRODUCTS_KEY } });
    if (!setting) return [];
    const parsed = fixMojibakeData(JSON.parse(setting.value));
    return Array.isArray(parsed) ? (parsed as CatalogProduct[]) : [];
  } catch {
    return [];
  }
}

function productImage(catalog: CatalogProduct[], item: { catalogProductId: number | null; name: string }): string | undefined {
  const byId = item.catalogProductId != null
    ? catalog.find((p) => Number(p.id) === Number(item.catalogProductId))
    : undefined;
  const byName = catalog.find((p) => {
    const names = [p.nameAr, p.nameFr, p.nameEn, p.name].filter(Boolean).map((n) => String(n).toLowerCase());
    return names.includes(item.name.trim().toLowerCase());
  });
  const product = byId || byName;
  return absoluteUrl(product?.image || product?.images?.[0]);
}

async function dispatch(
  input: ConfirmationInput,
  ids: { orderId?: string; siteRequestId?: string },
  options?: { keepRowOnTemplateError?: boolean },
): Promise<ConfirmationResult> {
  const result = await sendConfirmation({ ...input, ...ids }, options);
  if (!result.sent) {
    // The wa.me link is the zero-setup safety net: the seller confirms with
    // one tap in Admin and WhatsApp opens the message with the image preview.
    console.log(`[WhatsApp] Link fallback ready for ${input.reference}`);
  }
  return result;
}

/** Product / digital-service order confirmation. */
export async function sendOrderConfirmation(
  orderId: string,
  options?: { keepRowOnTemplateError?: boolean },
): Promise<ConfirmationResult | null> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) return null;

  const isSite = order.source === 'service-booking';
  const catalog = isSite ? [] : await loadCatalog();
  const firstImage = !isSite
    ? order.items.map((item) => productImage(catalog, item)).find(Boolean)
    : undefined;

  return dispatch({
    phone: order.phone,
    customer: order.customer,
    reference: order.id.slice(0, 8),
    language: detectLanguage(`${order.customer} ${order.email || ''}`),
    kind: isSite ? 'service' : 'product',
    itemLines: order.items.map((item) => `• ${item.name} × ${item.quantity}`),
    total: Number(order.total) || 0,
    imageUrl: firstImage || absoluteUrl('/aos-logo.png'),
  }, { orderId }, options);
}

/** Website-factory request confirmation (admin or PayPal deposit). */
export async function sendSiteConfirmation(
  requestId: string,
  options?: { keepRowOnTemplateError?: boolean },
): Promise<ConfirmationResult | null> {
  const request = await prisma.siteRequest.findUnique({ where: { id: requestId } });
  if (!request) return null;

  // The template thumbnail is a real hosted image of the site the customer
  // ordered, so the confirmation shows the service they bought, not a logo.
  const thumb = absoluteUrl(`/thumbs/${request.templateSlug}.webp`);
  const cover = absoluteUrl(request.coverUrl);

  return dispatch({
    phone: request.phone,
    customer: request.businessName || request.siteName || request.ref,
    reference: request.ref,
    language: (['ar', 'fr', 'en'].includes(request.language) ? request.language : 'ar') as ConfirmationLanguage,
    kind: 'site',
    itemLines: [
      `• ${request.siteName}${request.packageSlug ? ` — ${request.packageSlug}` : ''}`,
    ],
    total: Number(request.price) || 0,
    imageUrl: thumb || cover || absoluteUrl('/aos-logo.png'),
  }, { siteRequestId: requestId }, options);
}

export function getConfirmationConfig() {
  return getWhatsAppMode();
}
