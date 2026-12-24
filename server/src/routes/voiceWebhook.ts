import crypto from 'crypto';
import express, { Router, type Request, type Response } from 'express';
import {
  findConfirmationByCode,
  markConfirmation,
  readDecisionToken,
  setCallStatusByCode,
} from '../services/whatsappConfirmations';
import { simpleSayTwiML, type VoiceCallLanguage } from '../services/voiceCall';
import { applyDecision } from './whatsappWebhook';

/**
 * Twilio Programmable Voice callbacks.
 *
 * The outbound call carries a signed decision token in the <Gather> action
 * URL and StatusCallback URL. Twilio POSTs form-encoded data here:
 *   POST /api/whatsapp/voice/decision?token=...&lang=ar   (Digits=1|2)
 *   POST /api/whatsapp/voice/status?token=...             (CallStatus=...)
 *
 * The action URL can confirm/reject an order, so when TWILIO_AUTH_TOKEN is
 * configured we require Twilio's X-Twilio-Signature. If the account uses an
 * API key without an Auth Token, the HMAC-signed decision token still fails
 * closed on forgery/expiry.
 */
export const voiceWebhookRouter = Router();
voiceWebhookRouter.use(express.urlencoded({ extended: false, limit: '16kb' }));

function asLanguage(value: unknown): VoiceCallLanguage {
  return value === 'fr' || value === 'en' ? value : 'ar';
}

function publicOrigin(): string {
  return (process.env.PUBLIC_SITE_URL || 'https://aos-tech.store').replace(/\/$/, '');
}

function candidateRequestUrls(req: Request): string[] {
  const original = req.originalUrl || req.url || '';
  const urls = new Set<string>();
  if (/^https?:\/\//i.test(original)) {
    urls.add(original);
  } else {
    const path = original.startsWith('/') ? original : `/${original}`;
    urls.add(`${publicOrigin()}${path}`);
    const host = String(req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
    const proto = String(req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
    if (host) urls.add(`${proto}://${host}${path}`);
  }
  return [...urls];
}

/**
 * Validate Twilio's X-Twilio-Signature (HMAC-SHA1 over URL + sorted POST
 * params, keyed with the account Auth Token). When no Auth Token is present
 * (API-key-only setup), keep working with the signed capability token.
 */
function validTwilioRequest(req: Request): boolean {
  const authToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  if (!authToken) return true;
  const signature = req.header('x-twilio-signature') || '';
  if (!signature) return false;

  const params: Record<string, string> = {};
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  for (const [key, raw] of Object.entries(body)) {
    if (raw === undefined || raw === null) continue;
    if (Array.isArray(raw)) params[key] = raw.map((v) => String(v)).join('');
    else if (typeof raw === 'object') params[key] = JSON.stringify(raw);
    else params[key] = String(raw);
  }
  const keys = Object.keys(params).sort();

  for (const url of candidateRequestUrls(req)) {
    let data = url;
    for (const key of keys) data += key + params[key];
    const expected = crypto.createHmac('sha1', authToken).update(data).digest('base64');
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) return true;
  }
  return false;
}

function sendTwiML(res: Response, language: VoiceCallLanguage, text: string) {
  res.status(200).type('text/xml').send(simpleSayTwiML(language, text));
}

const TEXTS = {
  invalid: {
    ar: 'تعذر التحقق من الطلب. شكراً لكم.',
    fr: 'Impossible de vérifier cette demande. Merci.',
    en: 'We could not verify this request. Thank you.',
  },
  already: {
    ar: 'تمت معالجة هذا الطلب مسبقاً أو انتهت صلاحيته. شكراً لكم.',
    fr: 'Cette demande a déjà été traitée ou a expiré. Merci.',
    en: 'This request was already handled or has expired. Thank you.',
  },
  noChoice: {
    ar: 'لم نستلم أي اختيار. يمكنكم تأكيد الطلب عبر رسالة واتساب أو التواصل مع المتجر. شكراً لكم.',
    fr: 'Nous n’avons reçu aucun choix. Vous pouvez confirmer la commande par WhatsApp ou contacter la boutique. Merci.',
    en: 'We did not receive a selection. You can confirm the order on WhatsApp or contact the store. Thank you.',
  },
  failed: {
    ar: 'تعذر تحديث الطلب. يرجى التواصل مع المتجر. شكراً لكم.',
    fr: 'Impossible de mettre à jour la commande. Veuillez contacter la boutique. Merci.',
    en: 'We could not update the order. Please contact the store. Thank you.',
  },
  confirmed: {
    ar: (ref: string) => `شكراً لكم. تم تأكيد الطلب رقم ${ref}. سنبدأ بتجهيزه قريباً.`,
    fr: (ref: string) => `Merci. La commande numéro ${ref} est confirmée. Nous commencerons sa préparation bientôt.`,
    en: (ref: string) => `Thank you. Order number ${ref} is confirmed. We will start preparing it soon.`,
  },
  rejected: {
    ar: (ref: string) => `تم إلغاء الطلب رقم ${ref}. يمكنكم تقديم طلب جديد في أي وقت. شكراً لكم.`,
    fr: (ref: string) => `La commande numéro ${ref} a été annulée. Vous pouvez passer une nouvelle commande à tout moment. Merci.`,
    en: (ref: string) => `Order number ${ref} has been cancelled. You can place a new order at any time. Thank you.`,
  },
  testConfirmed: {
    ar: 'شكراً لكم. المكالمة التجريبية تعمل بنجاح وتم استلام زر التأكيد.',
    fr: 'Merci. L’appel de test fonctionne et la touche de confirmation a bien été reçue.',
    en: 'Thank you. The test call works and the confirm key was received.',
  },
  testRejected: {
    ar: 'شكراً لكم. المكالمة التجريبية تعمل بنجاح وتم استلام زر الرفض.',
    fr: 'Merci. L’appel de test fonctionne et la touche de refus a bien été reçue.',
    en: 'Thank you. The test call works and the reject key was received.',
  },
} as const;

voiceWebhookRouter.post('/decision', async (req: Request, res: Response) => {
  const language = asLanguage(req.query.lang);
  if (!validTwilioRequest(req)) {
    console.warn('[Voice] Rejected decision callback with invalid Twilio signature');
    return res.sendStatus(403);
  }

  const parsed = readDecisionToken(String(req.query.token || ''));
  if (!parsed) {
    console.warn('[Voice] Decision callback with invalid token');
    return sendTwiML(res, language, TEXTS.invalid[language]);
  }

  try {
    const row = await findConfirmationByCode(parsed.code);
    if (!row) return sendTwiML(res, language, TEXTS.already[language]);

    const digits = String((req.body && req.body.Digits) || '').trim();
    if (digits !== '1' && digits !== '2') {
      return sendTwiML(res, language, TEXTS.noChoice[language]);
    }
    const choice = digits === '1' ? 'confirm' : 'reject';

    // Test calls have no order/site target; pressing 1/2 verifies the keypad path.
    if (!row.orderId && !row.siteRequestId) {
      await markConfirmation(row.id, choice === 'confirm' ? 'confirmed' : 'rejected');
      console.log(`[Voice] Test call ${choice} for ${row.reference}`);
      return sendTwiML(
        res,
        language,
        choice === 'confirm' ? TEXTS.testConfirmed[language] : TEXTS.testRejected[language]
      );
    }

    const applied = await applyDecision(row, choice, 'voice');
    if (!applied) return sendTwiML(res, language, TEXTS.failed[language]);

    await markConfirmation(row.id, choice === 'confirm' ? 'confirmed' : 'rejected');
    console.log(`[Voice] ${choice} via phone keypad for ${row.reference}`);
    return sendTwiML(
      res,
      language,
      choice === 'confirm'
        ? TEXTS.confirmed[language](row.reference)
        : TEXTS.rejected[language](row.reference)
    );
  } catch (err: any) {
    console.error('[Voice] Decision callback failed:', err?.message || err);
    return sendTwiML(res, language, TEXTS.failed[language]);
  }
});

voiceWebhookRouter.post('/status', async (req: Request, res: Response) => {
  if (!validTwilioRequest(req)) {
    console.warn('[Voice] Rejected status callback with invalid Twilio signature');
    return res.sendStatus(403);
  }

  const parsed = readDecisionToken(String(req.query.token || ''));
  if (!parsed) {
    console.warn('[Voice] Status callback with invalid token');
    return res.sendStatus(400);
  }

  const status = String((req.body && req.body.CallStatus) || '').trim().toLowerCase().slice(0, 32);
  const callSid =
    req.body && typeof req.body.CallSid === 'string' ? req.body.CallSid.slice(0, 64) : null;
  if (!status) return res.sendStatus(204);

  try {
    await setCallStatusByCode(parsed.code, callSid, status);
    console.log(`[Voice] Call status ${status} for ${callSid || 'unknown sid'}`);
  } catch (err: any) {
    console.error('[Voice] Failed to save call status:', err?.message || err);
  }
  return res.sendStatus(204);
});
