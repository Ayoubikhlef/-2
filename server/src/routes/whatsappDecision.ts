import { Router, type Response } from 'express';
import {
  findConfirmationByCode,
  markConfirmation,
  readDecisionToken,
} from '../services/whatsappConfirmations';
import { applyDecision } from './whatsappWebhook';

export const whatsappDecisionRouter = Router();

/**
 * Tap-to-confirm links for the wa.me fallback. Meta's quick-reply buttons are
 * only available after a WABA is approved, so the Arabic/FR/EN messages carry
 * signed links instead. A GET only renders a confirmation screen (link scanners
 * must never change an order); the state change happens on the POST.
 */
function page(res: Response, title: string, body: string, tone: 'neutral' | 'good' | 'bad' = 'neutral') {
  const color = tone === 'good' ? '#07883b' : tone === 'bad' ? '#b3261e' : '#0d1a2d';
  return res.status(200).type('html').send(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | AOS Tech Store</title>
</head>
<body style="margin:0;background:#f4f6fa;color:${color};font-family:Arial,'Segoe UI',Tahoma,sans-serif;direction:rtl">
<div style="max-width:520px;margin:48px auto;padding:32px 24px;background:#fff;border:2px solid ${color};border-radius:14px;text-align:center;box-shadow:0 8px 28px rgba(13,26,45,.10)">
<div style="font-size:34px;font-weight:700;margin-bottom:8px">AOS Tech Store</div>
<div style="font-size:20px;line-height:1.9">${body}</div>
</div>
</body>
</html>`);
}

whatsappDecisionRouter.get('/:token', async (req, res) => {
  const parsed = readDecisionToken(String(req.params.token || ''));
  if (!parsed) return page(res, 'رابط غير صالح', 'هذا الرابط غير صالح. افتح الرابط الموجود في رسالة واتساب.', 'bad');

  const row = await findConfirmationByCode(parsed.code);
  if (!row) {
    return page(res, 'تمت المعالجة', 'تمت معالجة هذا الطلب سابقاً أو انتهت صلاحية الرابط.', 'neutral');
  }

  const isConfirm = parsed.action === 'confirm';
  const label = isConfirm ? 'تأكيد الطلب' : 'رفض الطلب';
  const body = `طلبكم رقم #${row.reference}<br>هل تريد <strong>${label}</strong>؟`;
  return res.status(200).type('html').send(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${label} | AOS Tech Store</title>
</head>
<body style="margin:0;background:#f4f6fa;color:#0d1a2d;font-family:Arial,'Segoe UI',Tahoma,sans-serif;direction:rtl">
<div style="max-width:520px;margin:48px auto;padding:32px 24px;background:#fff;border:2px solid #0d1a2d;border-radius:14px;text-align:center;box-shadow:0 8px 28px rgba(13,26,45,.10)">
<div style="font-size:30px;font-weight:700;margin-bottom:8px">AOS Tech Store</div>
<div style="font-size:19px;line-height:1.9;margin-bottom:24px">${body}</div>
<form method="post" action="/api/whatsapp/c/${encodeURIComponent(String(req.params.token))}">
<button type="submit" style="background:${isConfirm ? '#07883b' : '#b3261e'};color:#fff;border:0;border-radius:10px;padding:14px 28px;font-size:18px;font-weight:700;cursor:pointer">${label}</button>
</form>
</div>
</body>
</html>`);
});

whatsappDecisionRouter.post('/:token', async (req, res) => {
  const parsed = readDecisionToken(String(req.params.token || ''));
  if (!parsed) return page(res, 'رابط غير صالح', 'هذا الرابط غير صالح. افتح الرابط الموجود في رسالة واتساب.', 'bad');

  const row = await findConfirmationByCode(parsed.code);
  if (!row) {
    return page(res, 'تمت المعالجة', 'تمت معالجة هذا الطلب سابقاً أو انتهت صلاحية الرابط.', 'neutral');
  }

  const applied = await applyDecision(row, parsed.action);
  if (applied) {
    await markConfirmation(row.id, parsed.action === 'confirm' ? 'confirmed' : 'rejected');
    console.log(`[WhatsApp] ${parsed.action} via decision link for ${row.reference}`);
  }

  if (parsed.action === 'confirm') {
    return page(
      res,
      'تم تأكيد الطلب',
      applied
        ? `تم تأكيد طلبكم رقم #${row.reference} وسيتم تجهيزه.<br>شكراً لثقتك بنا.`
        : 'تعذر تحديث الطلب. تواصل مع المتجر.',
      applied ? 'good' : 'bad'
    );
  }
  return page(
    res,
    'تم رفض الطلب',
    applied
      ? `تم إلغاء طلبكم رقم #${row.reference}.<br>يمكنكم تقديم طلب جديد في أي وقت.`
      : 'تعذر تحديث الطلب. تواصل مع المتجر.',
    applied ? 'bad' : 'bad'
  );
});
