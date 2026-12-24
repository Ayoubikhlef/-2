import { Router, type Response } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth';
import {
  getConfirmationConfig,
  sendOrderConfirmation,
  sendSiteConfirmation,
} from '../services/confirmation';
import {
  findConfirmationByCodeAny,
  hasDecisionSigningSecret,
} from '../services/whatsappConfirmations';
import {
  AUTO_CONFIRM_SETTING_KEY,
  envDelayMinutes,
  getAutoConfirmCounts,
  getAutoConfirmSettings,
  saveAutoConfirmSettings,
} from '../services/autoConfirm';
import { getWhatsAppMode } from '../services/whatsapp';
import { logAction } from '../services/audit';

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

const autoConfirmSchema = z.object({
  enabled: z.boolean(),
  orders: z.boolean(),
  services: z.boolean(),
  sites: z.boolean(),
  delayMinutes: z.number().int().min(0).max(1440),
});

/**
 * Admin: automatic reply/confirmation settings for all order types (product
 * orders, service bookings, website-factory requests). Admin/Owner only.
 */
whatsappRouter.get(
  '/admin/auto-confirm',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  async (_req: AuthRequest, res: Response) => {
    try {
      const [settings, counts] = await Promise.all([
        getAutoConfirmSettings(),
        getAutoConfirmCounts(),
      ]);
      res.json({
        settings,
        counts,
        config: {
          ...getWhatsAppMode(),
          decisionLinks: hasDecisionSigningSecret(),
          envDelayMinutes: envDelayMinutes(),
        },
      });
    } catch (err) {
      console.error('[WhatsApp] Auto-confirm settings read failed:', err);
      res.status(500).json({ error: 'Failed to load auto-confirmation settings' });
    }
  }
);

whatsappRouter.put(
  '/admin/auto-confirm',
  requireAuth,
  requireRole('SUPER_ADMIN', 'ADMIN'),
  async (req: AuthRequest, res: Response) => {
    try {
      const input = autoConfirmSchema.parse(req.body);
      const settings = await saveAutoConfirmSettings(input);
      await logAction(
        req.userId,
        'whatsapp.auto_confirm.update',
        AUTO_CONFIRM_SETTING_KEY,
        {
          enabled: settings.enabled,
          orders: settings.orders,
          services: settings.services,
          sites: settings.sites,
          delayMinutes: settings.delayMinutes,
        },
        req.ip
      );
      console.log(
        `[WhatsApp] Auto-confirm updated: ${settings.enabled ? 'ON' : 'OFF'} ` +
        `(products:${settings.orders} services:${settings.services} sites:${settings.sites}, delay:${settings.delayMinutes}m)`
      );
      res.json({ ok: true, settings });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ error: 'Invalid settings', details: err.issues });
      }
      console.error('[WhatsApp] Auto-confirm settings save failed:', err);
      res.status(500).json({ error: 'Failed to save auto-confirmation settings' });
    }
  }
);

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
