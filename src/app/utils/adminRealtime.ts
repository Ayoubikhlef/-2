import { io, type Socket } from 'socket.io-client';
import { getAccessToken, refreshToken } from './api';

/**
 * Production frontend (Vercel) proxies /api and /socket.io to the Render API,
 * but a direct connection is more reliable for the admin live feed.
 */
const WS_URL = (() => {
  const apiUrl = import.meta.env.VITE_API_URL as string | undefined;
  if (apiUrl && apiUrl.startsWith('http')) {
    return apiUrl.replace(/\/api\/?$/, '').replace(/\/$/, '');
  }
  if (typeof window !== 'undefined') {
    const { hostname, protocol } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return `${protocol}//${hostname}:3001`;
    }
  }
  return 'https://iueefgma6y.onrender.com';
})();

export interface LiveOrderEvent {
  id: string;
  customer: string;
  phone: string;
  total: number;
  status: string;
  createdAt: string;
}

export type AdminRealtimeEvent =
  | { type: 'new-order'; order: LiveOrderEvent }
  | { type: 'order-updated'; id?: string | null; action?: string }
  | { type: 'data-changed'; key?: string; action?: string }
  | { type: 'stats-update'; stats?: unknown };

interface AdminRealtimeListener {
  onEvent?: (event: AdminRealtimeEvent) => void;
  onConnectionChange?: (connected: boolean) => void;
}

let socket: Socket | null = null;
let refreshingAuth = false;
let lastAuthRetry = 0;
const listeners = new Set<AdminRealtimeListener>();

function notifyConnection(connected: boolean) {
  listeners.forEach((listener) => listener.onConnectionChange?.(connected));
}

function dispatch(event: AdminRealtimeEvent) {
  listeners.forEach((listener) => listener.onEvent?.(event));
}

function ensureSocket(): Socket {
  if (socket) return socket;

  const s = io(WS_URL, {
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    timeout: 15000,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 15000,
    auth: (callback: (data: { token?: string }) => void) => {
      callback({ token: getAccessToken() || undefined });
    },
  });
  socket = s;

  s.on('connect', () => {
    s.emit('join-admin');
    notifyConnection(true);
  });

  s.on('disconnect', () => {
    notifyConnection(false);
  });

  s.on('connect_error', async (err) => {
    if (import.meta.env.DEV) console.warn('[AdminRealtime] connect_error:', err.message);
    // The access token lives in memory only. After a reload, or every 15
    // minutes, the socket can attempt to connect before the REST layer has
    // refreshed it. Refresh once and reconnect with the new token.
    const authError = /token|auth/i.test(err?.message || '');
    const now = Date.now();
    if (!authError || refreshingAuth || now - lastAuthRetry < 5000) return;
    lastAuthRetry = now;
    refreshingAuth = true;
    try {
      const refreshed = await refreshToken();
      if (refreshed && socket === s && !s.connected) s.connect();
    } finally {
      refreshingAuth = false;
    }
  });

  s.on('new-order', (order: LiveOrderEvent) => {
    dispatch({ type: 'new-order', order });
  });
  s.on('order-updated', (payload: { id?: string | null; action?: string } = {}) => {
    dispatch({ type: 'order-updated', id: payload?.id ?? null, action: payload?.action });
  });
  s.on('data-changed', (payload: { key?: string; action?: string } = {}) => {
    dispatch({ type: 'data-changed', key: payload?.key, action: payload?.action });
  });
  s.on('stats-update', (stats: unknown) => {
    dispatch({ type: 'stats-update', stats });
  });

  return s;
}

/**
 * Shared admin realtime connection. All subscribers (Admin panel, LiveFeed)
 * reuse one socket; it closes automatically when the last one unsubscribes.
 */
export function subscribeAdminRealtime(listener: AdminRealtimeListener): () => void {
  listeners.add(listener);
  const s = ensureSocket();
  listener.onConnectionChange?.(s.connected);

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && socket) {
      socket.disconnect();
      socket = null;
    }
  };
}
