import { prisma } from '../utils/prisma';
import { fetchWithResilience } from '../utils/resilience';
import { detectLanguage } from './confirmation';
import {
  decisionToken,
  findPendingConfirmationForTarget,
  hasDecisionSigningSecret,
  recordConfirmation,
  setConfirmationCall,
  whatsappNumber,
  type PendingConfirmation,
} from './whatsappConfirmations';

/**
 * Automated phone-call confirmation using Twilio Programmable Voice.
 *
 * Twilio's free trial includes credit and requires no card, which makes it the
 * most practical "free to start" provider for server-initiated calls to real
 * Algerian phones (CallMeBot only calls the API-key owner's own number, Vonage
 * needs a JWT application flow, Telnyx needs Call Control webhooks). The call
 * speaks the order details with Polly voices (Arabic/French/English) and asks
 * the customer to press 1 to confirm or 2 to reject; the keypad answer is
 * handled by routes/voiceWebhook.ts with the same signed pending row used by
 * WhatsApp confirmations, so both channels update the order exactly once.
 *
 * Required Render env vars:
 *   TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER
 * Optional (API key auth): TWILIO_API_KEY_SID, TWILIO_API_KEY_SECRET
 * Optional voice overrides: TWILIO_VOICE_AR / _FR / _EN, TWILIO_VOICE_LANG_*
 */
export type VoiceCallLanguage = 'ar' | 'fr' | 'en';
export type VoiceCallKind = 'product' | 'service' | 'site';
export type VoiceCallProvider = 'twilio' | 'none';

export type VoiceCallMode = {
  configured: boolean;
  provider: VoiceCallProvider;
};

export type VoiceCallResult = {
  placed: boolean;
  provider: VoiceCallProvider;
  callSid?: string;
  status?: string;
  error?: string;
};

type VoiceProfile = { language: string; voice: string };

function voiceProfiles(): Record<VoiceCallLanguage, VoiceProfile> {
  return {
    ar: {
      language: process.env.TWILIO_VOICE_LANG_AR?.trim() || 'arb',
      voice: process.env.TWILIO_VOICE_AR?.trim() || 'Polly.Zeina',
    },
    fr: {
      language: process.env.TWILIO_VOICE_LANG_FR?.trim() || 'fr-FR',
      voice: process.env.TWILIO_VOICE_FR?.trim() || 'Polly.Celine',
    },
    en: {
      language: process.env.TWILIO_VOICE_LANG_EN?.trim() || 'en-US',
      voice: process.env.TWILIO_VOICE_EN?.trim() || 'Polly.Joanna',
    },
  };
}

function twilioCredentials(): { accountSid: string; username: string; password: string; from: string } | null {
  const accountSid = process.env.TWILIO_ACCOUNT_SID?.trim() || '';
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim() || '';
  const apiKeySid = process.env.TWILIO_API_KEY_SID?.trim() || '';
  const apiKeySecret = process.env.TWILIO_API_KEY_SECRET?.trim() || '';
  const from = process.env.TWILIO_FROM_NUMBER?.trim() || '';
  if (!accountSid || !from) return null;
  if (apiKeySid && apiKeySecret) {
    return { accountSid, username: apiKeySid, password: apiKeySecret, from };
  }
  if (authToken) {
    return { accountSid, username: accountSid, password: authToken, from };
  }
  return null;
}

export function getVoiceCallMode(): VoiceCallMode {
  return twilioCredentials()
    ? { configured: true, provider: 'twilio' }
    : { configured: false, provider: 'none' };
}

/** Normalize any Algerian phone spelling (or explicit +international) to E.164. */
export function normalizeCallNumber(phone: string): string {
  const raw = String(phone || '').trim();
  const digits = raw.replace(/[^0-9]/g, '');
  if (!digits) return '';
  if (raw.startsWith('+') && digits.length >= 8) {
    return `+${digits.startsWith('2130') ? `213${digits.slice(4)}` : digits}`;
  }
  if (digits.startsWith('00')) {
    const rest = digits.slice(2);
    return `+${rest.startsWith('2130') ? `213${rest.slice(4)}` : rest}`;
  }
  if (digits.startsWith('2130')) return `+213${digits.slice(4)}`;
  if (digits.startsWith('213')) return `+${digits}`;
  return `+213${digits.replace(/^0+/, '')}`;
}

export function escapeXml(value: string): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

type CallScript = {
  text: string;
  prompt: string;
  noInput: string;
};

const PROMPTS: Record<VoiceCallLanguage, CallScript> = {
  ar: {
    text: '',
    prompt: 'اضغط 1 للتأكيد، أو اضغط 2 للرفض.',
    noInput: 'لم نستلم أي اختيار. شكراً لكم.',
  },
  fr: {
    text: '',
    prompt: 'Appuyez sur 1 pour confirmer, ou sur 2 pour refuser.',
    noInput: 'Nous n’avons reçu aucun choix. Merci.',
  },
  en: {
    text: '',
    prompt: 'Press 1 to confirm, or press 2 to reject.',
    noInput: 'We did not receive a selection. Thank you.',
  },
};

function buildScript(input: {
  kind: VoiceCallKind;
  language: VoiceCallLanguage;
  customer: string;
  reference: string;
  total: number;
  test?: boolean;
}): CallScript {
  const { language, reference, test } = input;
  const customer = String(input.customer || '').trim() || (language === 'fr' ? 'cher client' : language === 'en' ? 'customer' : 'عميلنا');
  const amount = Math.round(Number(input.total) || 0).toLocaleString('en-US');

  if (test) {
    const text =
      language === 'fr'
        ? 'Bonjour. Ceci est un appel de test du magasin AOS Tech Store. Appuyez sur 1 pour confirmer le test, ou sur 2 pour le refuser.'
        : language === 'en'
          ? 'Hello. This is a test call from AOS Tech Store. Press 1 to confirm the test, or press 2 to reject it.'
          : 'مرحباً، هذه مكالمة تجريبية من متجر AOS للتكنولوجيا. اضغط 1 لتأكيد المكالمة، أو اضغط 2 لرفضها.';
    return { ...PROMPTS[language], text };
  }

  if (language === 'fr') {
    const subject =
      input.kind === 'service'
        ? 'votre réservation de service'
        : input.kind === 'site'
          ? 'votre demande de création de site'
          : 'votre commande';
    const amountPart = amount !== '0' ? `, pour un montant de ${amount} dinars algériens` : '';
    return {
      ...PROMPTS.fr,
      text: `Bonjour ${customer}, ici AOS Tech Store. Nous confirmons ${subject} numéro ${reference}${amountPart}. Appuyez sur 1 pour confirmer, ou sur 2 pour refuser.`,
    };
  }

  if (language === 'en') {
    const subject =
      input.kind === 'service'
        ? 'your service booking'
        : input.kind === 'site'
          ? 'your website creation request'
          : 'your order';
    const amountPart = amount !== '0' ? `, for a total of ${amount} Algerian dinars` : '';
    return {
      ...PROMPTS.en,
      text: `Hello ${customer}, this is AOS Tech Store. We are confirming ${subject} number ${reference}${amountPart}. Press 1 to confirm, or press 2 to reject.`,
    };
  }

  const subject =
    input.kind === 'service'
      ? 'حجز الخدمة'
      : input.kind === 'site'
        ? 'طلب إنشاء الموقع'
        : 'الطلب';
  const amountPart = amount !== '0' ? ` بمبلغ ${amount} دينار جزائري` : '';
  return {
    ...PROMPTS.ar,
    text: `مرحباً ${customer}، معك متجر AOS للتكنولوجيا. نؤكد لك ${subject} رقم ${reference}${amountPart}. اضغط 1 لتأكيد الطلب، أو اضغط 2 لرفض الطلب.`,
  };
}

export function simpleSayTwiML(language: VoiceCallLanguage, text: string): string {
  const profile = voiceProfiles()[language];
  const attrs = `language="${escapeXml(profile.language)}" voice="${escapeXml(profile.voice)}"`;
  return `<?xml version="1.0" encoding="UTF-8"?><Response><Say ${attrs}>${escapeXml(text)}</Say><Hangup/></Response>`;
}

function buildConfirmationTwiML(input: {
  language: VoiceCallLanguage;
  script: CallScript;
  actionUrl: string;
}): string {
  const profile = voiceProfiles()[input.language];
  const attrs = `language="${escapeXml(profile.language)}" voice="${escapeXml(profile.voice)}"`;
  return (
    `<?xml version="1.0" encoding="UTF-8"?><Response>` +
    `<Say ${attrs}>${escapeXml(input.script.text)}</Say>` +
    `<Gather input="dtmf" numDigits="1" timeout="8" action="${escapeXml(input.actionUrl)}" method="POST">` +
    `<Say ${attrs}>${escapeXml(input.script.prompt)}</Say>` +
    `</Gather>` +
    `<Say ${attrs}>${escapeXml(input.script.noInput)}</Say>` +
    `</Response>`
  );
}

async function placeOutboundCall(input: {
  to: string;
  twiml: string;
  statusCallback: string;
}): Promise<{ ok: boolean; callSid?: string; status?: string; error?: string }> {
  const creds = twilioCredentials();
  if (!creds) return { ok: false, error: 'Twilio voice is not configured' };

  const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(creds.accountSid)}/Calls.json`;
  const params = new URLSearchParams({
    To: input.to,
    From: normalizeCallNumber(creds.from),
    Twiml: input.twiml,
    StatusCallback: input.statusCallback,
  });
  const auth = Buffer.from(`${creds.username}:${creds.password}`).toString('base64');

  try {
    const res = await fetchWithResilience(
      url,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      },
      {
        label: 'twilio.voice.call',
        timeoutMs: 15_000,
        attempts: 1,
        breaker: 'twilio-voice',
      }
    );
    const payload: any = await res.json().catch(() => ({}));
    if (!res.ok) {
      const message =
        payload?.message ||
        payload?.error?.message ||
        payload?.detail ||
        `Twilio call failed (${res.status})`;
      return { ok: false, error: String(message).slice(0, 300) };
    }
    return {
      ok: true,
      callSid: payload?.sid ? String(payload.sid) : undefined,
      status: payload?.status ? String(payload.status) : 'queued',
    };
  } catch (err: any) {
    return { ok: false, error: String(err?.message || err).slice(0, 300) };
  }
}

async function ensurePendingCallRow(input: {
  orderId?: string;
  siteRequestId?: string;
  phone: string;
  reference: string;
  title: string;
}): Promise<PendingConfirmation> {
  const existing = await findPendingConfirmationForTarget({
    orderId: input.orderId,
    siteRequestId: input.siteRequestId,
  }).catch(() => null);
  if (existing?.code) return existing;

  const normalizedPhone = whatsappNumber(input.phone);
  const created = await recordConfirmation({
    orderId: input.orderId,
    siteRequestId: input.siteRequestId,
    phone: normalizedPhone,
    reference: input.reference,
    title: input.title,
  });
  return {
    id: created.id,
    orderId: input.orderId ?? null,
    siteRequestId: input.siteRequestId ?? null,
    phone: normalizedPhone,
    reference: input.reference,
    code: created.code,
    imageUrl: null,
    title: input.title,
    messageId: null,
    status: 'pending',
  };
}

async function dispatchVoiceCall(input: {
  pending: PendingConfirmation;
  phone: string;
  language: VoiceCallLanguage;
  script: CallScript;
}): Promise<VoiceCallResult> {
  const mode = getVoiceCallMode();
  if (!mode.configured) {
    return { placed: false, provider: mode.provider, error: 'Voice provider is not configured' };
  }
  if (!hasDecisionSigningSecret()) {
    return {
      placed: false,
      provider: 'twilio',
      error: 'Decision signing secret is not configured (WHATSAPP_APP_SECRET or WHATSAPP_DECISION_SECRET)',
    };
  }

  const code = input.pending.code;
  if (!code) {
    return { placed: false, provider: 'twilio', error: 'Pending confirmation has no decision code' };
  }

  let token: string;
  try {
    token = decisionToken(code, 'confirm');
  } catch (err: any) {
    return { placed: false, provider: 'twilio', error: String(err?.message || err) };
  }

  const site = (process.env.PUBLIC_SITE_URL || 'https://aos-tech.store').replace(/\/$/, '');
  const actionUrl = `${site}/api/whatsapp/voice/decision?token=${encodeURIComponent(token)}&lang=${input.language}`;
  const statusCallback = `${site}/api/whatsapp/voice/status?token=${encodeURIComponent(token)}`;
  const twiml = buildConfirmationTwiML({ language: input.language, script: input.script, actionUrl });
  const to = normalizeCallNumber(input.phone);
  if (!to || to.length < 8) {
    await setConfirmationCall(input.pending.id, { callStatus: 'failed' }).catch(() => undefined);
    return { placed: false, provider: 'twilio', error: 'Invalid phone number' };
  }

  const result = await placeOutboundCall({ to, twiml, statusCallback });
  if (result.ok) {
    await setConfirmationCall(input.pending.id, {
      callSid: result.callSid,
      callStatus: result.status || 'queued',
    }).catch((err) => console.error('[Voice] Failed to save call id:', err?.message || err));
    console.log(
      `[Voice] Call queued for ${input.pending.reference} (sid: ${result.callSid || 'n/a'}, status: ${result.status || 'queued'})`
    );
    return {
      placed: true,
      provider: 'twilio',
      callSid: result.callSid,
      status: result.status || 'queued',
    };
  }

  await setConfirmationCall(input.pending.id, { callStatus: 'failed' }).catch(() => undefined);
  console.error(`[Voice] Call failed for ${input.pending.reference}: ${result.error}`);
  return { placed: false, provider: 'twilio', error: result.error };
}

/** Automated phone call for a product/service order. */
export async function sendOrderVoiceCall(orderId: string): Promise<VoiceCallResult | null> {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: true },
  });
  if (!order) return null;

  const isService = order.source === 'service-booking';
  const language = detectLanguage(`${order.customer} ${order.email || ''}`) as VoiceCallLanguage;
  const reference = order.id.slice(0, 8);
  const title =
    order.items
      .map((item) => `${item.name} x ${item.quantity}`)
      .filter(Boolean)
      .join(' / ')
      .slice(0, 180) || reference;
  const pending = await ensurePendingCallRow({
    orderId,
    phone: order.phone,
    reference,
    title,
  });
  const script = buildScript({
    kind: isService ? 'service' : 'product',
    language,
    customer: order.customer,
    reference,
    total: Number(order.total) || 0,
  });
  return dispatchVoiceCall({ pending, phone: order.phone, language, script });
}

/** Automated phone call for a website-factory request. */
export async function sendSiteVoiceCall(requestId: string): Promise<VoiceCallResult | null> {
  const request = await prisma.siteRequest.findUnique({ where: { id: requestId } });
  if (!request) return null;

  const language = (
    ['ar', 'fr', 'en'].includes(request.language) ? request.language : 'ar'
  ) as VoiceCallLanguage;
  const reference = request.ref;
  const customer = request.businessName || request.siteName || request.ref;
  const pending = await ensurePendingCallRow({
    siteRequestId: requestId,
    phone: request.phone,
    reference,
    title: (request.siteName || request.ref).slice(0, 180),
  });
  const script = buildScript({
    kind: 'site',
    language,
    customer,
    reference,
    total: Number(request.price) || 0,
  });
  return dispatchVoiceCall({ pending, phone: request.phone, language, script });
}

/** Admin-triggered test call: speaks a short test prompt and accepts 1/2. */
export async function sendTestVoiceCall(input: {
  phone: string;
  language?: VoiceCallLanguage;
}): Promise<VoiceCallResult> {
  const mode = getVoiceCallMode();
  if (!mode.configured) {
    return { placed: false, provider: mode.provider, error: 'Voice provider is not configured' };
  }
  const language: VoiceCallLanguage = input.language || 'ar';
  const to = normalizeCallNumber(input.phone);
  if (!to || to.length < 8) {
    return { placed: false, provider: 'twilio', error: 'Invalid phone number' };
  }
  const reference = `TEST-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const pending = await ensurePendingCallRow({
    phone: input.phone,
    reference,
    title: 'Test call',
  });
  const script = buildScript({
    kind: 'product',
    language,
    customer: 'AOS',
    reference,
    total: 0,
    test: true,
  });
  return dispatchVoiceCall({ pending, phone: input.phone, language, script });
}
