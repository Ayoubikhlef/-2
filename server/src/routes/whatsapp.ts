import { Router, type Response } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth';
import {
  getConfirmationConfig,
  sendOrderConfirmation,
  sendSiteConfirmation,
} from '../services/confirmation';
import { findConfirmationByCodeAny } from '../services/whatsappConfirmations';

export const whatsappRouter = Router();

/**
 * wa.me cannot attach a picture. WhatsApp reads og:image from a link in the
 * message, so this small page makes the product photo appear as a real preview
 * card on top of the Arabic confirmation text. One unique URL per order.
 */
whatsappRouter.get('/preview/:code', async (req, res: Response) => {
  const site = (process.env.PUBLIC_SITE_URL || 'https://aos-tech.store').replace(/\/$/, '');
  const row = await findConfirmationByCodeAny(String(req.params.code || '')).catch(() => null);
  const attr = (value: string) => String(value)
    .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const requestedImage = String(req.query.img || '');
  const imageFromLink = /^https:\/\//i.test(requestedImage) ? requestedImage : '';
  const title = attr(row?.title || 'AOS Tech Store');
  const image = attr(row?.imageUrl || imageFromLink || `${site}/aos-logo.png`);
  const description = attr(`رقم الطلب #${row?.reference || ''} - AOS Tech Store`);
  return res.status(200).type('html').send(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta property="og:type" content="website">
<meta property="og:site_name" content="AOS Tech Store">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${image}">
<meta property="og:image:secure_url" content="${image}">
<meta property="og:image:width" content="800">
<meta property="og:image:height" content="800">
<meta property="og:url" content="${site}/api/whatsapp/preview/${encodeURIComponent(String(req.params.code || ''))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${image}">
</head>
<body style="margin:0;background:#0d1a2d;color:#fff;font-family:Arial,sans-serif;text-align:center;direction:rtl">
<div style="max-width:560px;margin:32px auto">
<div style="font-size:26px;font-weight:700;margin-bottom:16px">${title}</div>
<img src="${image}" alt="${title}" style="max-width:100%;max-height:420px;border-radius:12px">
<div style="margin-top:16px;color:#9fb4d0">${description}</div>
</div>
</body>
</html>`);
});

/** Public: tells the Admin UI whether confirmations leave the server by themselves. */
whatsappRouter.get('/config', (_req, res: Response) => {
  res.json(getConfirmationConfig());
});

/**
 * Admin: build (and try to send) a WhatsApp confirmation with the real
 * product/service image. When no provider is configured the response still
 * carries `waUrl`, so the UI opens WhatsApp with the image preview and the
 * seller sends it with one tap instead of calling the customer.
 */
whatsappRouter.post(
  '/confirmation',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  async (req: AuthRequest, res: Response) => {
    const { kind, id } = z
      .object({ kind: z.enum(['order', 'site-request']), id: z.string().min(1) })
      .parse(req.body);
    const result = kind === 'order'
      ? await sendOrderConfirmation(id, { keepRowOnTemplateError: true })
      : await sendSiteConfirmation(id, { keepRowOnTemplateError: true });
    if (!result) return res.status(404).json({ error: 'Not found' });
    res.json(result);
  }
);
