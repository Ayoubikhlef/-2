import type { Request, Response } from 'express';

/**
 * Cache policy helpers for the public API.
 *
 * The API sits behind Cloudflare -> Vercel -> Render. Setting all three
 * headers lets each layer cache the anonymous catalog and settings reads while
 * keeping every authenticated/admin response private.
 */

export type PublicCacheOptions = {
  /** Browser cache lifetime. Keep short so stock changes show up quickly. */
  browserMaxAge?: number;
  /** Shared cache (CDN/proxy) lifetime. */
  edgeMaxAge?: number;
  /** Serve stale while the CDN revalidates in the background. */
  staleWhileRevalidate?: number;
  /** Serve stale when the origin is down or slow. */
  staleIfError?: number;
};

export function appendVary(res: Response, value: string) {
  const current = String(res.getHeader('Vary') || '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
  for (const part of value.split(',').map((entry) => entry.trim()).filter(Boolean)) {
    if (!current.some((entry) => entry.toLowerCase() === part.toLowerCase())) {
      current.push(part);
    }
  }
  res.setHeader('Vary', current.join(', '));
}

export function setNoStore(res: Response) {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  res.setHeader('Surrogate-Control', 'no-store');
}

/**
 * True when the request carries a bearer token or session cookie. Such
 * responses may contain user-specific data and must never reach a shared cache.
 */
export function isPrivateRequest(req: Request): boolean {
  if (req.headers.authorization) return true;
  const cookie = String(req.headers.cookie || '');
  return /(?:^|;\s*)(?:refreshToken|aos_refresh|aos_session|token)=/.test(cookie);
}

/**
 * Apply a public cache policy. Returns false (and sets no-store) when the
 * request is authenticated, so callers can skip shared-cache work.
 */
export function setPublicApiCache(
  req: Request,
  res: Response,
  options: PublicCacheOptions = {}
): boolean {
  if (isPrivateRequest(req)) {
    setNoStore(res);
    return false;
  }

  const browser = Math.max(0, options.browserMaxAge ?? 30);
  const edge = Math.max(browser, options.edgeMaxAge ?? 60);
  const swr = Math.max(0, options.staleWhileRevalidate ?? 300);
  const sie = Math.max(0, options.staleIfError ?? 3600);

  const shared = `public, max-age=${edge}, stale-while-revalidate=${swr}, stale-if-error=${sie}`;
  res.setHeader(
    'Cache-Control',
    `public, max-age=${browser}, s-maxage=${edge}, stale-while-revalidate=${swr}, stale-if-error=${sie}`
  );
  res.setHeader('CDN-Cache-Control', shared);
  res.setHeader('Vercel-CDN-Cache-Control', shared);
  res.setHeader('Surrogate-Control', `max-age=${edge}, stale-while-revalidate=${swr}`);
  // Keep authenticated admin reads out of the anonymous CDN entry. Without
  // this, a shared cache can return a stale public catalogue to the admin
  // panel right after a delete or edit.
  appendVary(res, 'Origin, Accept-Encoding, Authorization');
  return true;
}
