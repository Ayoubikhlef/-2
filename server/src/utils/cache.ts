import { singleFlight } from './resilience';

/**
 * In-memory cache with a stale window.
 *
 * The catalog is one large JSON row. Serving a slightly old copy while a
 * single background task refreshes it is far cheaper than making every request
 * wait for Postgres, and singleFlight guarantees only one refresh runs even
 * when hundreds of visitors arrive on a cold cache.
 */

type CacheEntry = {
  data: any;
  expiry: number;
  staleUntil: number;
  createdAt: number;
};

const cache = new Map<string, CacheEntry>();
const refreshBackoff = new Map<string, number>();
const MAX_ENTRIES = 600;
const DEFAULT_TTL = 60_000; // 1 minute
const DEFAULT_STALE_TTL = 10 * 60_000; // keep for background revalidation
const REFRESH_RETRY_MS = 15_000;

let hits = 0;
let misses = 0;
let staleHits = 0;
let sets = 0;
let evictions = 0;

function prune() {
  if (cache.size <= MAX_ENTRIES) return;
  const now = Date.now();
  for (const [key, entry] of cache) {
    if (entry.staleUntil <= now) {
      cache.delete(key);
      refreshBackoff.delete(key);
      evictions += 1;
    }
  }
  while (cache.size > MAX_ENTRIES) {
    const oldest = cache.keys().next();
    if (oldest.done) break;
    cache.delete(oldest.value);
    refreshBackoff.delete(oldest.value);
    evictions += 1;
  }
}

function peek<T>(key: string): T | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.staleUntil) {
    cache.delete(key);
    refreshBackoff.delete(key);
    return undefined;
  }
  return entry.data as T;
}

export function getCached<T>(key: string): T | undefined {
  const entry = cache.get(key);
  if (!entry) {
    misses += 1;
    return undefined;
  }
  if (Date.now() > entry.expiry) {
    // Expired but possibly still inside the stale window.
    misses += 1;
    if (Date.now() > entry.staleUntil) {
      cache.delete(key);
      refreshBackoff.delete(key);
    }
    return undefined;
  }
  hits += 1;
  return entry.data as T;
}

/** Return a value even if its fresh TTL expired, while inside the stale window. */
export function getStaleCached<T>(key: string): T | undefined {
  const value = peek<T>(key);
  if (value !== undefined) staleHits += 1;
  return value;
}

export function setCache(
  key: string,
  data: any,
  ttl = DEFAULT_TTL,
  staleTtl = Math.max(ttl, DEFAULT_STALE_TTL)
) {
  const now = Date.now();
  cache.set(key, {
    data,
    expiry: now + Math.max(0, ttl),
    staleUntil: now + Math.max(ttl, staleTtl),
    createdAt: now,
  });
  refreshBackoff.delete(key);
  sets += 1;
  prune();
}

export function clearCache(pattern?: string) {
  if (!pattern) {
    cache.clear();
    refreshBackoff.clear();
    return;
  }
  for (const key of cache.keys()) {
    if (key.startsWith(pattern)) {
      cache.delete(key);
      refreshBackoff.delete(key);
    }
  }
}

/**
 * Serve a fresh value, a stale value with a background refresh, or wait for
 * the loader. The loader runs at most once per key at a time.
 */
export async function cached<T>(
  key: string,
  ttl: number,
  loader: () => Promise<T>,
  options: { staleTtl?: number; allowStale?: boolean } = {}
): Promise<T> {
  const fresh = getCached<T>(key);
  if (fresh !== undefined) return fresh;

  const allowStale = options.allowStale !== false;
  const stale = allowStale ? peek<T>(key) : undefined;
  const now = Date.now();

  if (
    stale !== undefined &&
    allowStale &&
    (refreshBackoff.get(key) || 0) <= now
  ) {
    staleHits += 1;
    // Refresh in the background; the visitor gets the old copy immediately.
    void singleFlight(`cache:${key}`, async () => {
      try {
        const value = await loader();
        setCache(key, value, ttl, options.staleTtl);
        return value;
      } catch (err) {
        refreshBackoff.set(key, Date.now() + REFRESH_RETRY_MS);
        console.warn(`[Cache] Background refresh failed for ${key}:`, (err as Error)?.message || err);
        return undefined;
      }
    }).catch(() => undefined);
    return stale;
  }

  misses += 1;
  return singleFlight(`cache:${key}`, async () => {
    const value = await loader();
    setCache(key, value, ttl, options.staleTtl);
    return value;
  });
}

export function cacheStats() {
  let live = 0;
  let stale = 0;
  const now = Date.now();
  for (const entry of cache.values()) {
    if (entry.expiry > now) live += 1;
    else if (entry.staleUntil > now) stale += 1;
  }
  const requests = hits + misses + staleHits;
  return {
    entries: cache.size,
    live,
    stale,
    hits,
    misses,
    staleHits,
    sets,
    evictions,
    hitRate: requests ? Math.round((hits / requests) * 1000) / 10 : 0,
  };
}
