import { registerJobHandler } from '../utils/jobs';
import { sendNewOrderTelegramAlert, sendNewOrderDiscordAlert } from './telegram';
import { sendNewOrderAlert } from './whatsapp';

export type OrderAlertPayload = {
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
};

/**
 * Handlers for the durable queue. Registering them here keeps the order route
 * free of provider details and lets a failed alert retry after a deploy or a
 * provider outage without holding the customer's request open.
 */
export function registerJobHandlers() {
  registerJobHandler('order.notify.telegram', async (payload: OrderAlertPayload) => {
    const ok = await sendNewOrderTelegramAlert(payload);
    if (!ok) throw new Error('Telegram did not accept the order alert');
  });

  registerJobHandler('order.notify.discord', async (payload: OrderAlertPayload) => {
    const ok = await sendNewOrderDiscordAlert(payload);
    if (!ok) throw new Error('Discord did not accept the order alert');
  });

  registerJobHandler('order.notify.whatsapp', async (payload: OrderAlertPayload) => {
    await sendNewOrderAlert(payload);
  });
}
