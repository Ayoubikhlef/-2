import { Router, type Response } from 'express';
import { z } from 'zod';
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth';
import {
  getConfirmationConfig,
  sendOrderConfirmation,
  sendSiteConfirmation,
} from '../services/confirmation';

export const whatsappRouter = Router();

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
      ? await sendOrderConfirmation(id)
      : await sendSiteConfirmation(id);
    if (!result) return res.status(404).json({ error: 'Not found' });
    res.json(result);
  }
);
