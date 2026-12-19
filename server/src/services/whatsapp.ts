import { decisionToken, forgetConfirmation, hasDecisionSigningSecret, recordConfirmation, setConfirmationMessageId, whatsappNumber } from './whatsappConfirmations';
import { fetchWithResilience } from '../utils/resilience';

const STATUS_TRANSLATIONS: Record<string, { ar: string; fr: string; en: string }> = {
  new: { ar: 'جديد', fr: 'Nouveau', en: 'New' },
  processing: { ar: 'قيد المعالجة', fr: 'En cours', en: 'Processing' },
  completed: { ar: 'مكتمل', fr: 'Complété', en: 'Completed' },
  cancelled: { ar: 'ملغي', fr: 'Annulé', en: 'Cancelled' },
};

function getWebhookHeaders() {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

export async function sendWhatsAppNotification(phone: string, customer: string, orderId: string, status: string, total?: number) {
  const s = STATUS_TRANSLATIONS[status] || { ar: status, fr: status, en: status };

  const arMsg = `مرحباً ${customer} 🙏\nطلبك رقم #${orderId.slice(0, 8)}: ${s.ar}${total ? `\nالمبلغ: ${total.toLocaleString()} د.ج` : ''}\nشكراً لتسوقك مع AOS Tech Store ❤️`;
  const frMsg = `Bonjour ${customer} 🙏\nVotre commande #${orderId.slice(0, 8)}: ${s.fr}${total ? `\nMontant: ${total.toLocaleString()} DZD` : ''}\nMerci d'avoir choisi AOS Tech Store ❤️`;
  const enMsg = `Hello ${customer} 🙏\nYour order #${orderId.slice(0, 8)}: ${s.en}${total ? `\nAmount: ${total.toLocaleString()} DZD` : ''}\nThank you for shopping at AOS Tech Store ❤️`;

  const country = whatsappNumber(phone);
  const waUrl = `https://wa.me/${country}?text=${encodeURIComponent(arMsg)}`;

  console.log(`[WhatsApp] Notification for ${phone.slice(0, 4)}****: order ${orderId.slice(0, 8)} → ${status}`);

  try {
    const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
    if (webhookUrl) {
      const body = webhookUrl.includes('graph.facebook.com')
        ? {
            messaging_product: 'whatsapp',
            to: country,
            type: 'text',
            text: { body: arMsg },
          }
        : {
            messaging_product: 'whatsapp',
            to: country,
            type: 'template',
            template: {
              name: 'order_status',
              language: { code: 'ar' },
              components: [{
                type: 'body',
                parameters: [
                  { type: 'text', text: customer },
                  { type: 'text', text: orderId.slice(0, 8) },
                  { type: 'text', text: s.ar },
                  { type: 'text', text: total ? `${total.toLocaleString()} DZD` : '' },
                ],
              }],
            },
          };
      await fetchWithResilience(webhookUrl, {
        method: 'POST',
        headers: getWebhookHeaders(),
        body: JSON.stringify(body),
      }, {
        label: 'whatsapp.webhook',
        timeoutMs: 10_000,
        breaker: 'whatsapp',
      });
    }
  } catch (err) {
    console.error('[WhatsApp] Webhook error:', err);
  }

  return waUrl;
}

/* -------------------------------------------------------------------------- */
/* Order / service confirmation (2026-11-29)                                  */
/*                                                                            */
/* The store already had a WhatsApp webhook for admin alerts. Confirmations   */
/* reuse that channel so no new account or paid provider is needed:           */
/*   1. Graph API  -> approved template with the product/service image header */
/*   2. Any other webhook -> image + caption message                          */
/*   3. No webhook at all -> wa.me link with the image URL, so WhatsApp shows */
/*      a real image preview and the seller sends with one tap (no phone call)*/
/* -------------------------------------------------------------------------- */

export type ConfirmationLanguage = 'ar' | 'fr' | 'en';
export type ConfirmationKind = 'product' | 'service' | 'site';

export type ConfirmationInput = {
  phone: string;
  customer: string;
  reference: string;
  language: ConfirmationLanguage;
  kind: ConfirmationKind;
  itemLines: string[];
  total: number;
  imageUrl?: string;
  note?: string;
  orderId?: string;
  siteRequestId?: string;
};

export type ConfirmationResult = {
  waUrl: string;
  message: string;
  imageUrl?: string;
  sent: boolean;
  provider: 'graph' | 'webhook' | 'link';
  messageId?: string;
  error?: string;
};

const KIND_LABELS: Record<ConfirmationKind, Record<ConfirmationLanguage, string>> = {
  product: { ar: 'هذا المنتج من متجرنا', fr: 'Ce produit vient de notre boutique', en: 'This product is from our store' },
  service: { ar: 'هذه الخدمة من مكتبنا', fr: 'Ce service vient de notre bureau', en: 'This service is from our office' },
  site: { ar: 'هذا الموقع من مصنعنا', fr: 'Ce site vient de notre atelier', en: 'This website is from our factory' },
};

/**
 * Same shape as the reference screenshot: product picture on top, a short
 * Arabic description with the price and order number, then two quick replies.
 * No emoji — several WhatsApp desktop clients render them as empty squares.
 */
export const messageFor = (input: ConfirmationInput, links?: { confirm: string; reject: string; preview?: string }): string => {
  const label = KIND_LABELS[input.kind][input.language];
  const amount = Number(input.total || 0).toLocaleString('en-US');
  const lines = input.itemLines.filter(Boolean).join('\n');
  // wa.me cannot attach media. A page with og:image makes WhatsApp render the
  // product photo as a real preview card above the text (like the reference).
  const imageUrl = links?.preview || input.imageUrl;
  const image = imageUrl ? `\n${imageUrl}\n` : '\n';

  // Clickable decision links are always included: until Meta approves a WABA
  // there are no native quick-reply buttons, so these are the only way a
  // customer can answer without typing a WhatsApp message.
  const choice = links
    ? input.language === 'fr'
      ? `\nConfirmer la commande : ${links.confirm}\nRefuser la commande : ${links.reject}\n(Sinon, répondez par «confirmer» ou «refuser».)`
      : input.language === 'en'
        ? `\nConfirm the order: ${links.confirm}\nReject the order: ${links.reject}\n(Or reply with "confirm" or "reject".)`
        : `\nاضغط لتأكيد الطلب: ${links.confirm}\nأو اضغط لرفض الطلب: ${links.reject}\n(أو ردّ بـ «تأكيد» أو «رفض».)`
    : input.language === 'fr'
      ? '\nRépondez par «confirmer» ou «refuser».'
      : input.language === 'en'
        ? '\nReply with "confirm" or "reject".'
        : '\nردّ بـ «تأكيد» أو «رفض».';

  if (input.language === 'fr') {
    return `Bonjour ${input.customer},\n${label} AOS Tech Store, réservé à la vente au détail.\n${lines}\nPrix : ${amount} DA TTC.\nCommande : #${input.reference}\n${image}${choice}\nMerci de votre confiance.`;
  }
  if (input.language === 'en') {
    return `Hello ${input.customer},\n${label} AOS Tech Store, for retail sale.\n${lines}\nPrice: ${amount} DZD incl. tax.\nOrder: #${input.reference}\n${image}${choice}\nThank you for your trust.`;
  }
  return `مرحباً ${input.customer}،\n${label} AOS Tech Store، مخصص للبيع بالتجزئة.\n${lines}\nالسعر: ${amount} د.ج شامل الضريبة.\nرقم الطلب: #${input.reference}\n${image}${choice}\nشكراً لثقتك بنا.`;
};

/** `configured` is true when a message can leave the server by itself. */
export function getWhatsAppMode(): { configured: boolean; provider: 'graph' | 'webhook' | 'link' } {
  const webhook = process.env.WHATSAPP_WEBHOOK_URL?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const token = (process.env.WHATSAPP_CLOUD_TOKEN || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  if (phoneId && token) return { configured: true, provider: 'graph' };
  if (webhook) return { configured: true, provider: 'webhook' };
  return { configured: false, provider: 'link' };
}

export async function sendConfirmation(
  input: ConfirmationInput,
  options?: { keepRowOnTemplateError?: boolean },
): Promise<ConfirmationResult> {
  const to = whatsappNumber(input.phone);
  // Record the pending answer *before* building the message: even the plain
  // wa.me fallback needs a signed decision link the customer can tap.
  const pending = await recordConfirmation({
    orderId: input.orderId,
    siteRequestId: input.siteRequestId,
    phone: to,
    reference: input.reference,
    imageUrl: input.imageUrl,
    title: input.itemLines.filter(Boolean).join(' / ').replace(/^•\s*/, '') || input.reference,
  }).catch((err) => {
    console.error('[WhatsApp] Failed to record pending confirmation:', err?.message || err);
    return null;
  });
  const site = (process.env.PUBLIC_SITE_URL || 'https://aos-tech.store').replace(/\/$/, '');
  let links: { confirm: string; reject: string; preview: string } | undefined;
  if (pending) {
    if (hasDecisionSigningSecret()) {
      links = {
        confirm: `${site}/api/whatsapp/c/${decisionToken(pending.code, 'confirm')}`,
        reject: `${site}/api/whatsapp/c/${decisionToken(pending.code, 'reject')}`,
        // Carry the image in the link too: even if the pending row is gone or
        // already answered, WhatsApp still shows the real product photo.
        preview: `${site}/api/whatsapp/preview/${encodeURIComponent(pending.code)}?img=${encodeURIComponent(input.imageUrl || '')}`,
      };
    } else {
      console.error('[WhatsApp] Decision links skipped: WHATSAPP_APP_SECRET/WHATSAPP_DECISION_SECRET is not configured');
    }
  }
  const message = messageFor(input, links);
  const waUrl = `https://wa.me/${to}?text=${encodeURIComponent(message)}`;
  const base: ConfirmationResult = {
    waUrl,
    message,
    imageUrl: input.imageUrl,
    sent: false,
    provider: 'link',
  };

  const webhook = process.env.WHATSAPP_WEBHOOK_URL?.trim();
  const token = (process.env.WHATSAPP_CLOUD_TOKEN || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const isGraph = !!webhook && webhook.includes('graph.facebook.com');
  const endpoint = phoneId && token
    ? `https://graph.facebook.com/v21.0/${phoneId}/messages`
    : isGraph ? webhook! : webhook;

  if (!endpoint) {
    console.log(`[WhatsApp] Confirmation prepared for ${input.reference} (link fallback, no webhook)`);
    return base;
  }

  try {
    // Image header + caption + two quick replies = the same chat card as the
    // reference screenshot. The buttons carry fixed payloads (Meta templates
    // cannot take a dynamic quick-reply payload); the pending row is matched
    // by the message id and by phone in the webhook.
    const graph = endpoint.includes('graph.facebook.com') && token;
    // Meta rejects button components for templates whose buttons are
    // QUICK_REPLY (they carry no dynamic parameter). The customer's tap comes
    // back as the button text, which the webhook already turns into a decision.
    const templateComponents = [
      { type: 'header', parameters: [{ type: 'image', image: { link: input.imageUrl || `${process.env.PUBLIC_SITE_URL || 'https://aos-tech.store'}/aos-logo.png` } }] },
      {
        type: 'body',
        parameters: [
          { type: 'text', text: input.customer },
          { type: 'text', text: KIND_LABELS[input.kind][input.language] },
          { type: 'text', text: input.itemLines.filter(Boolean).join('\n') },
          { type: 'text', text: Number(input.total || 0).toLocaleString('en-US') },
          { type: 'text', text: input.reference },
        ],
      },
    ];

    const body = graph
      ? {
          messaging_product: 'whatsapp',
          to,
          type: 'template',
          template: {
            name: `order_confirmation_${input.language}`,
            language: { code: input.language },
            components: templateComponents,
          },
        }
      : {
          messaging_product: 'whatsapp',
          to,
          type: input.imageUrl ? 'image' : 'text',
          ...(input.imageUrl ? { image: { link: input.imageUrl, caption: message } } : { text: { body: message } }),
          // Gateways that support interactive messages show the two buttons;
          // others simply send the caption above.
          interactive: {
            type: 'button',
            body: { text: message.slice(0, 1024) },
            action: {
              buttons: [
                { type: 'reply', reply: { id: `CONFIRM:${input.reference}`, title: 'تأكيد الطلب' } },
                { type: 'reply', reply: { id: `REJECT:${input.reference}`, title: 'رفض الطلب' } },
              ],
            },
          },
          waUrl,
        };

    const res = await fetchWithResilience(endpoint, {
      method: 'POST',
      headers: getWebhookHeaders(),
      body: JSON.stringify(body),
    }, {
      label: 'whatsapp.confirmation',
      timeoutMs: 10_000,
      breaker: 'whatsapp',
    });
    const payload: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = JSON.stringify(payload).slice(0, 240);
      console.error(`[WhatsApp] Confirmation failed (${res.status}): ${detail}`);
      // Template still in review (132001) or parameter mismatch (132000):
      // forget the pending row so the DB-driven scheduler retries the order
      // once Meta approves (or the payload) instead of blocking it forever.
      const code = Number(payload?.error?.code || 0);
      if (graph && pending && !options?.keepRowOnTemplateError && (code === 132001 || code === 132000)) {
        await forgetConfirmation(pending.id)
          .catch((err) => console.error('[WhatsApp] Failed to clear retryable confirmation:', err?.message || err));
      }
      return { ...base, provider: graph ? 'graph' : 'webhook', error: `${res.status}: ${detail}` };
    }
    const messageId: string | undefined = payload?.messages?.[0]?.id || payload?.messageId;
    if (pending && messageId) {
      await setConfirmationMessageId(pending.id, messageId)
        .catch((err) => console.error('[WhatsApp] Failed to save message id:', err?.message || err));
    }
    console.log(`[WhatsApp] Confirmation sent for ${input.reference} via ${graph ? 'graph' : 'webhook'}`);
    return { ...base, sent: true, provider: graph ? 'graph' : 'webhook', messageId };
  } catch (err: any) {
    console.error('[WhatsApp] Confirmation error:', err?.message || err);
    return { ...base, error: err?.message || String(err) };
  }
}

/** Simple follow-up after the customer answers (no template needed inside 24h). */
export async function sendPlainWhatsApp(phone: string, text: string): Promise<boolean> {
  const to = whatsappNumber(phone);
  const webhook = process.env.WHATSAPP_WEBHOOK_URL?.trim();
  const token = (process.env.WHATSAPP_CLOUD_TOKEN || process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const endpoint = phoneId && token
    ? `https://graph.facebook.com/v21.0/${phoneId}/messages`
    : webhook;
  if (!endpoint) {
    console.log(`[WhatsApp] Follow-up link only for ${to.slice(0, 6)}****`);
    return false;
  }
  try {
    const res = await fetchWithResilience(endpoint, {
      method: 'POST',
      headers: getWebhookHeaders(),
      body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: text } }),
    }, {
      label: 'whatsapp.followup',
      timeoutMs: 10_000,
      breaker: 'whatsapp',
    });
    if (!res.ok) console.error(`[WhatsApp] Follow-up failed (${res.status})`);
    return res.ok;
  } catch (err: any) {
    console.error('[WhatsApp] Follow-up error:', err?.message || err);
    return false;
  }
}

export async function sendNewOrderAlert(order: {
  id: string;
  customer: string;
  phone: string;
  wilaya: string;
  municipality: string;
  address: string;
  total: number;
  subtotal?: number | null;
  deliveryFee?: number;
  deliveryMethod?: string | null;
  items: { name: string; quantity: number }[];
}) {
  const itemsText = order.items
    .map(item => `• ${item.name} × ${item.quantity}`)
    .join('\n');

  const deliveryLine = order.deliveryMethod
    ? `🚚 التوصيل: ${(order.deliveryFee || 0).toLocaleString()} د.ج` +
      ` (${order.deliveryMethod === 'desk' ? 'مكتب' : 'منزل'})\n`
    : '';

  const message = `🛒 *طلب جديد!*
━━━━━━━━━━━━
👤 ${order.customer} | ${order.phone}
📍 ${order.wilaya} - ${order.municipality}
📌 ${order.address}
━━━━━━━━━━━━
${itemsText}
━━━━━━━━━━━━
${deliveryLine}💰 المجموع: ${order.total.toLocaleString()} د.ج
🆔 #${order.id.slice(0, 8)}`;

  console.log(`[WhatsApp] New order alert for admin: ${order.id.slice(0, 8)}`);

  try {
    const webhookUrl = process.env.WHATSAPP_WEBHOOK_URL;
    if (!webhookUrl) {
      console.warn('[WhatsApp] No WHATSAPP_WEBHOOK_URL set - admin alert skipped');
      return;
    }

    const adminPhone = process.env.ADMIN_WHATSAPP || '213674113290';
    const to = whatsappNumber(adminPhone);

    await fetchWithResilience(webhookUrl, {
      method: 'POST',
      headers: getWebhookHeaders(),
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: message },
      }),
    }, {
      label: 'whatsapp.order-alert',
      timeoutMs: 10_000,
      breaker: 'whatsapp',
    });
  } catch (err) {
    console.error('[WhatsApp] Admin alert error:', err);
  }
}
