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

  const phoneClean = phone.replace(/[^0-9]/g, '');
  const country = phoneClean.startsWith('213') ? phoneClean : `213${phoneClean.replace(/^0/, '')}`;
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
      await fetch(webhookUrl, {
        method: 'POST',
        headers: getWebhookHeaders(),
        body: JSON.stringify(body),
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
};

export type ConfirmationResult = {
  waUrl: string;
  message: string;
  imageUrl?: string;
  sent: boolean;
  provider: 'graph' | 'webhook' | 'link';
  error?: string;
};

const KIND_LABELS: Record<ConfirmationKind, Record<ConfirmationLanguage, string>> = {
  product: { ar: 'طلبك', fr: 'Votre commande', en: 'Your order' },
  service: { ar: 'حجز خدمتك', fr: 'Votre réservation', en: 'Your service booking' },
  site: { ar: 'طلب موقعك', fr: 'Votre demande de site', en: 'Your website request' },
};

const messageFor = (input: ConfirmationInput): string => {
  const label = KIND_LABELS[input.kind][input.language];
  const amount = Number(input.total || 0).toLocaleString(
    input.language === 'fr' ? 'fr-FR' : input.language === 'en' ? 'en-US' : 'ar-DZ'
  );
  const lines = input.itemLines.filter(Boolean).join('\n');
  const note = input.note?.trim() ? `\n${input.note.trim()}\n` : '\n';
  const image = input.imageUrl ? `\n${input.imageUrl}\n` : '\n';

  if (input.language === 'fr') {
    return `Bonjour ${input.customer} 👋\n${label} #${input.reference} est confirmé ✅\n${lines}\nMontant : ${amount} DZD\n${note}${image}Merci de votre confiance en AOS Tech Store ❤️`;
  }
  if (input.language === 'en') {
    return `Hello ${input.customer} 👋\n${label} #${input.reference} is confirmed ✅\n${lines}\nTotal: ${amount} DZD\n${note}${image}Thank you for trusting AOS Tech Store ❤️`;
  }
  return `مرحباً ${input.customer} 👋\nتم تأكيد ${label} رقم #${input.reference} ✅\n${lines}\nالمجموع: ${amount} د.ج\n${note}${image}شكراً لثقتك بـ AOS Tech Store ❤️`;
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

export async function sendConfirmation(input: ConfirmationInput): Promise<ConfirmationResult> {
  const message = messageFor(input);
  const digits = input.phone.replace(/[^0-9]/g, '');
  const to = digits.startsWith('213') ? digits : `213${digits.replace(/^0/, '')}`;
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
    // Official Cloud API: an approved template is required outside the 24h
    // window. The image goes in the HEADER so the customer sees the actual
    // product/service picture inside the chat, not just a link preview.
    const graph = endpoint.includes('graph.facebook.com') && token;
    const body = graph
      ? (input.imageUrl
          ? {
              messaging_product: 'whatsapp',
              to,
              type: 'template',
              template: {
                name: `order_confirmation_${input.language}`,
                language: { code: input.language },
                components: [
                  { type: 'header', parameters: [{ type: 'image', image: { link: input.imageUrl } }] },
                  {
                    type: 'body',
                    parameters: [
                      { type: 'text', text: input.customer },
                      { type: 'text', text: KIND_LABELS[input.kind][input.language] },
                      { type: 'text', text: input.reference },
                      { type: 'text', text: input.itemLines.filter(Boolean).join('\n') },
                      { type: 'text', text: `${Number(input.total || 0).toLocaleString('en-US')} DZD` },
                    ],
                  },
                ],
              },
            }
          : { messaging_product: 'whatsapp', to, type: 'text', text: { body: message } })
      : ({
          messaging_product: 'whatsapp',
          to,
          type: input.imageUrl ? 'image' : 'text',
          ...(input.imageUrl
            ? { image: { link: input.imageUrl, caption: message } }
            : { text: { body: message } }),
          waUrl,
        } as Record<string, unknown>);

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: getWebhookHeaders(),
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const detail = (await res.text().catch(() => '')).slice(0, 240);
      console.error(`[WhatsApp] Confirmation failed (${res.status}): ${detail}`);
      return { ...base, provider: graph ? 'graph' : 'webhook', error: `${res.status}: ${detail}` };
    }
    console.log(`[WhatsApp] Confirmation sent for ${input.reference} via ${graph ? 'graph' : 'webhook'}`);
    return { ...base, sent: true, provider: graph ? 'graph' : 'webhook' };
  } catch (err: any) {
    console.error('[WhatsApp] Confirmation error:', err?.message || err);
    return { ...base, error: err?.message || String(err) };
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
    const phoneClean = adminPhone.replace(/[^0-9]/g, '');
    const to = phoneClean.startsWith('213') ? phoneClean : `213${phoneClean.replace(/^0/, '')}`;

    await fetch(webhookUrl, {
      method: 'POST',
      headers: getWebhookHeaders(),
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: message },
      }),
    });
  } catch (err) {
    console.error('[WhatsApp] Admin alert error:', err);
  }
}
