import { prisma } from '../utils/prisma';

/**
 * Admin-controlled automatic order confirmation.
 *
 * A single Setting row stores the master switch, the order types it covers
 * (product orders, service bookings and website-factory requests), the delay
 * before the confirmation is sent, and whether the automated phone-call
 * channel (Twilio Voice) is enabled alongside WhatsApp.
 *
 * When the row does not exist yet the WhatsApp behaviour matches the original
 * always-on scheduler (enabled, all types, WHATSAPP_CONFIRM_DELAY_MINUTES or
 * 15 min). Voice calls default to off until an admin enables them after the
 * Twilio env vars are configured.
 */
export const AUTO_CONFIRM_SETTING_KEY = 'aos_whatsapp_auto_confirm';

export type AutoConfirmKind = 'orders' | 'services' | 'sites';

export type AutoConfirmSettings = {
  enabled: boolean;
  orders: boolean;
  services: boolean;
  sites: boolean;
  /** Automated phone calls (Twilio Voice) for the same enabled types/delay. */
  voiceEnabled: boolean;
  delayMinutes: number;
  /** Start time per order type: orders created before it are not auto-sent. */
  since: Record<AutoConfirmKind, string | null>;
  /** Start time for voice when the voice channel is enabled. */
  voiceSince: string | null;
  updatedAt: string | null;
};

export type AutoConfirmInput = {
  enabled: boolean;
  orders: boolean;
  services: boolean;
  sites: boolean;
  voiceEnabled?: boolean;
  delayMinutes?: number;
};

const KINDS: AutoConfirmKind[] = ['orders', 'services', 'sites'];
const MAX_DELAY_MINUTES = 1440;
const DEFAULT_DELAY_MINUTES = 15;

function clampDelay(value: unknown, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.min(MAX_DELAY_MINUTES, Math.floor(n));
}

export function envDelayMinutes(): number {
  const raw = process.env.WHATSAPP_CONFIRM_DELAY_MINUTES;
  if (raw === undefined || raw === '') return DEFAULT_DELAY_MINUTES;
  return clampDelay(raw, DEFAULT_DELAY_MINUTES);
}

function defaultSettings(): AutoConfirmSettings {
  return {
    enabled: true,
    orders: true,
    services: true,
    sites: true,
    voiceEnabled: false,
    delayMinutes: envDelayMinutes(),
    since: { orders: null, services: null, sites: null },
    voiceSince: null,
    updatedAt: null,
  };
}

function isoOrNull(value: unknown): string | null {
  if (typeof value !== 'string' || !value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}

function normalizeStored(raw: unknown): AutoConfirmSettings {
  const fallback = defaultSettings();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, any>;
  const sinceRaw = obj.since && typeof obj.since === 'object' ? obj.since : {};
  return {
    enabled: typeof obj.enabled === 'boolean' ? obj.enabled : fallback.enabled,
    orders: typeof obj.orders === 'boolean' ? obj.orders : fallback.orders,
    services: typeof obj.services === 'boolean' ? obj.services : fallback.services,
    sites: typeof obj.sites === 'boolean' ? obj.sites : fallback.sites,
    voiceEnabled: typeof obj.voiceEnabled === 'boolean' ? obj.voiceEnabled : fallback.voiceEnabled,
    delayMinutes: clampDelay(obj.delayMinutes, fallback.delayMinutes),
    since: {
      orders: isoOrNull(sinceRaw.orders),
      services: isoOrNull(sinceRaw.services),
      sites: isoOrNull(sinceRaw.sites),
    },
    voiceSince: isoOrNull(obj.voiceSince),
    updatedAt: isoOrNull(obj.updatedAt),
  };
}

export async function getAutoConfirmSettings(): Promise<AutoConfirmSettings> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: AUTO_CONFIRM_SETTING_KEY } });
    if (!row) return defaultSettings();
    return normalizeStored(JSON.parse(row.value));
  } catch (err) {
    console.error('[WhatsApp] Failed to read auto-confirm settings, using defaults:', err);
    return defaultSettings();
  }
}

/**
 * Persist the toggles. Whenever a type (or the voice channel) becomes active
 * after being inactive its `since` timestamp is reset to now, so turning the
 * feature back on does not blast every older pending order with a late
 * confirmation or phone call.
 */
export async function saveAutoConfirmSettings(input: AutoConfirmInput): Promise<AutoConfirmSettings> {
  const current = await getAutoConfirmSettings();
  const now = new Date().toISOString();
  const voiceEnabled =
    typeof input.voiceEnabled === 'boolean' ? input.voiceEnabled : current.voiceEnabled;
  const next: AutoConfirmSettings = {
    enabled: input.enabled,
    orders: input.orders,
    services: input.services,
    sites: input.sites,
    voiceEnabled,
    delayMinutes: clampDelay(input.delayMinutes ?? current.delayMinutes, current.delayMinutes),
    since: { ...current.since },
    voiceSince: current.voiceSince,
    updatedAt: now,
  };

  for (const kind of KINDS) {
    const wasActive = current.enabled && current[kind];
    const isActive = next.enabled && next[kind];
    if (!isActive) {
      next.since[kind] = null;
    } else if (!wasActive) {
      next.since[kind] = now;
    }
  }

  const wasVoiceActive = current.enabled && current.voiceEnabled;
  const isVoiceActive = next.enabled && next.voiceEnabled;
  if (!isVoiceActive) {
    next.voiceSince = null;
  } else if (!wasVoiceActive) {
    next.voiceSince = now;
  }

  const value = JSON.stringify(next);
  await prisma.setting.upsert({
    where: { key: AUTO_CONFIRM_SETTING_KEY },
    update: { value },
    create: { key: AUTO_CONFIRM_SETTING_KEY, value },
  });
  return next;
}

export type AutoConfirmCounts = { orders: number; services: number; sites: number };

/** New orders/requests that still have no confirmation row at all. */
export async function getAutoConfirmCounts(): Promise<AutoConfirmCounts> {
  try {
    const orderRows = await prisma.$queryRaw<Array<{ orders: number; services: number }>>`
      SELECT
        COUNT(*) FILTER (WHERE o."source" IS NULL OR o."source" <> 'service-booking')::int AS "orders",
        COUNT(*) FILTER (WHERE o."source" = 'service-booking')::int AS "services"
      FROM "Order" o
      WHERE o."status" = 'new'
        AND NOT EXISTS (
          SELECT 1 FROM "WhatsAppConfirmation" w WHERE w."orderId" = o."id"
        )
    `;
    const siteRows = await prisma.$queryRaw<Array<{ sites: number }>>`
      SELECT COUNT(*)::int AS "sites"
      FROM "SiteRequest" r
      WHERE r."status" = 'new'
        AND NOT EXISTS (
          SELECT 1 FROM "WhatsAppConfirmation" w WHERE w."siteRequestId" = r."id"
        )
    `;
    return {
      orders: Number(orderRows[0]?.orders || 0),
      services: Number(orderRows[0]?.services || 0),
      sites: Number(siteRows[0]?.sites || 0),
    };
  } catch (err) {
    console.error('[WhatsApp] Failed to count pending confirmations:', err);
    return { orders: 0, services: 0, sites: 0 };
  }
}
