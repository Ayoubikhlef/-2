import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { isOriginAllowed } from '../utils/cors';

const CSRF_COOKIE = 'aos_csrf';
const CSRF_HEADER = 'x-csrf-token';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

const EXEMPT_PATHS = new Set([
  '/api/slickpay/webhook',
  '/api/subscription/paypal/webhook',
  '/api/subscription/chargily/webhook',
  '/api/whatsapp/webhook',
  '/api/whatsapp/decision',
  // HTML form POSTs protected by one-time tokens (no SPA header available).
  '/api/auth/verify-email',
  '/api/auth/reset-password',
  '/api/site-admin/login',
]);

function isExempt(req: Request): boolean {
  if (EXEMPT_PATHS.has(req.path)) return true;
  // Twilio posts form-encoded callbacks with no CSRF cookie/header; they are
  // protected by the signed decision token and X-Twilio-Signature instead.
  const fullPath = String(req.originalUrl || '').split('?')[0];
  if (fullPath.startsWith('/api/whatsapp/voice/')) return true;
  // Public factory endpoints are intentionally cross-origin and credentialless.
  if (req.path.startsWith('/api/site-factory/public') || req.path.startsWith('/api/site-factory/preview')) return true;
  // OAuth callbacks are browser redirects (GET) and are already safe-method exempt.
  return false;
}

function issueToken(req: Request, res: Response): string {
  const token = crypto.randomBytes(32).toString('base64url');
  res.cookie(CSRF_COOKIE, token, {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  (req.cookies as any)[CSRF_COOKIE] = token;
  return token;
}

export function csrfProtection(req: Request, res: Response, next: NextFunction) {
  const method = req.method.toUpperCase();

  // Always ensure a CSRF token exists for browser clients.
  if (!req.cookies?.[CSRF_COOKIE] && (SAFE_METHODS.has(method) || method === 'POST')) {
    issueToken(req, res);
  }

  if (SAFE_METHODS.has(method) || isExempt(req)) return next();

  const origin = typeof req.headers.origin === 'string' ? req.headers.origin : '';
  if (origin && !isOriginAllowed(origin)) {
    return res.status(403).json({ error: 'Invalid origin', code: 'csrf_origin' });
  }

  // For non-browser machine clients there is no cookie/origin; keep bearer-only
  // API calls working. CSRF is required when cookies are present or when a
  // browser origin is present.
  const cookieToken = typeof req.cookies?.[CSRF_COOKIE] === 'string' ? req.cookies[CSRF_COOKIE] : '';
  const hasAuthCookie = Boolean(req.cookies?.refreshToken || req.cookies?.aos_session || req.cookies?.[CSRF_COOKIE]);
  const hasOrigin = Boolean(origin);
  if (!hasAuthCookie && !hasOrigin) return next();

  const header = req.headers[CSRF_HEADER];
  const headerToken = Array.isArray(header) ? header[0] : header;
  if (!cookieToken || !headerToken || headerToken !== cookieToken) {
    return res.status(403).json({ error: 'Invalid CSRF token', code: 'csrf_invalid' });
  }

  return next();
}
