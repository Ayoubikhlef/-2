import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { monitorEventLoopDelay } from 'perf_hooks';

/**
 * Lightweight in-process observability.
 *
 * The server has no APM agent and Render's free plan offers limited metrics,
 * so this module keeps bounded route counters, latency buckets and runtime
 * gauges. `GET /api/health` exposes a small safe summary; the Prometheus text
 * endpoint is opt-in through METRICS_TOKEN and is never public by default.
 */

type RouteStats = {
  count: number;
  errors: number;
  totalMs: number;
  maxMs: number;
  buckets: number[];
};

const BUCKETS_MS = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10_000, 30_000];
const MAX_ROUTES = 400;
const startedAt = Date.now();
const routes = new Map<string, RouteStats>();
const eventLoop = monitorEventLoopDelay({ resolution: 20 });
eventLoop.enable();

let requests = 0;
let responses5xx = 0;
let responses4xx = 0;
let slowRequests = 0;

function emptyStats(): RouteStats {
  return {
    count: 0,
    errors: 0,
    totalMs: 0,
    maxMs: 0,
    buckets: BUCKETS_MS.map(() => 0),
  };
}

/**
 * Keep metric cardinality bounded: numeric ids, uuids and long tokens become
 * placeholders instead of creating a new series for every order/product.
 */
export function normalizeRoutePath(path: string): string {
  return String(path || '/')
    .split('?')[0]
    .replace(/\/[0-9a-f]{8}-[0-9a-f-]{27,}/gi, '/:id')
    .replace(/\/[0-9a-f]{24,}/gi, '/:id')
    .replace(/\/\d{2,}/g, '/:id')
    .slice(0, 160);
}

function bucketIndex(durationMs: number): number {
  for (let i = 0; i < BUCKETS_MS.length; i += 1) {
    if (durationMs <= BUCKETS_MS[i]) return i;
  }
  return BUCKETS_MS.length;
}

function record(method: string, route: string, status: number, durationMs: number) {
  requests += 1;
  if (status >= 500) responses5xx += 1;
  else if (status >= 400) responses4xx += 1;
  if (durationMs >= 1000) slowRequests += 1;

  const key = `${method} ${route}`;
  let stats = routes.get(key);
  if (!stats) {
    if (routes.size >= MAX_ROUTES) {
      // Drop the coldest entry rather than grow without bound under a scan.
      let coldestKey = '';
      let coldestCount = Infinity;
      for (const [candidate, value] of routes) {
        if (value.count < coldestCount) {
          coldestCount = value.count;
          coldestKey = candidate;
        }
      }
      if (coldestKey) routes.delete(coldestKey);
    }
    stats = emptyStats();
    routes.set(key, stats);
  }

  stats.count += 1;
  stats.totalMs += durationMs;
  stats.maxMs = Math.max(stats.maxMs, durationMs);
  if (status >= 500) stats.errors += 1;

  const idx = bucketIndex(durationMs);
  for (let i = idx; i < stats.buckets.length; i += 1) {
    stats.buckets[i] += 1;
  }
}

function requestIdFor(req: Request): string {
  const incoming = String(req.headers['x-request-id'] || '').trim();
  if (/^[A-Za-z0-9._:-]{8,120}$/.test(incoming)) return incoming;
  return crypto.randomUUID();
}

export function requestObservability(req: Request, res: Response, next: NextFunction) {
  const requestId = requestIdFor(req);
  (req as any).requestId = requestId;
  res.setHeader('X-Request-Id', requestId);

  const started = process.hrtime.bigint();
  let finished = false;

  const finalize = () => {
    if (finished) return;
    finished = true;
    const durationMs = Number(process.hrtime.bigint() - started) / 1_000_000;
    const route = normalizeRoutePath(
      `${req.baseUrl || ''}${req.route?.path || req.path || '/'}`
    );
    record(req.method, route, res.statusCode, durationMs);

    if (res.statusCode >= 500 || durationMs >= 1500) {
      const line = {
        level: res.statusCode >= 500 ? 'error' : 'warn',
        msg: 'request',
        requestId,
        method: req.method,
        path: route,
        status: res.statusCode,
        durationMs: Math.round(durationMs),
      };
      // Structured single-line logs are easier to search in Render's log view.
      console.warn(JSON.stringify(line));
    }
  };

  res.on('finish', finalize);
  res.on('close', finalize);
  next();
}

export type RuntimeSummary = {
  uptimeSeconds: number;
  memory: { rssMb: number; heapUsedMb: number; heapTotalMb: number; externalMb: number };
  eventLoop: { meanMs: number; p95Ms: number; p99Ms: number; maxMs: number };
  http: {
    requests: number;
    responses4xx: number;
    responses5xx: number;
    slowRequests: number;
  };
  routes: number;
};

export function runtimeSummary(): RuntimeSummary {
  const memory = process.memoryUsage();
  const round = (value: number) => Math.round(value * 10) / 10;
  return {
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    memory: {
      rssMb: round(memory.rss / 1024 / 1024),
      heapUsedMb: round(memory.heapUsed / 1024 / 1024),
      heapTotalMb: round(memory.heapTotal / 1024 / 1024),
      externalMb: round(memory.external / 1024 / 1024),
    },
    eventLoop: {
      meanMs: round(eventLoop.mean / 1e6),
      p95Ms: round(eventLoop.percentile(95) / 1e6),
      p99Ms: round(eventLoop.percentile(99) / 1e6),
      maxMs: round(eventLoop.max / 1e6),
    },
    http: {
      requests,
      responses4xx,
      responses5xx,
      slowRequests,
    },
    routes: routes.size,
  };
}

/** Top routes by request count, used by the admin health card. */
export function routeSummary(limit = 20): Array<{
  route: string;
  count: number;
  errors: number;
  avgMs: number;
  maxMs: number;
}> {
  return [...routes.entries()]
    .map(([route, stats]) => ({
      route,
      count: stats.count,
      errors: stats.errors,
      avgMs: stats.count ? Math.round((stats.totalMs / stats.count) * 10) / 10 : 0,
      maxMs: Math.round(stats.maxMs * 10) / 10,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function escapeLabel(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n');
}

/** Prometheus text exposition. */
export function renderPrometheus(extra: Record<string, number | string> = {}): string {
  const lines: string[] = [];
  const runtime = runtimeSummary();

  lines.push('# HELP aos_uptime_seconds Process uptime in seconds.');
  lines.push('# TYPE aos_uptime_seconds gauge');
  lines.push(`aos_uptime_seconds ${runtime.uptimeSeconds}`);

  lines.push('# HELP aos_process_memory_bytes Process memory usage.');
  lines.push('# TYPE aos_process_memory_bytes gauge');
  lines.push(`aos_process_memory_bytes{kind="rss"} ${Math.round(runtime.memory.rssMb * 1024 * 1024)}`);
  lines.push(`aos_process_memory_bytes{kind="heap_used"} ${Math.round(runtime.memory.heapUsedMb * 1024 * 1024)}`);
  lines.push(`aos_process_memory_bytes{kind="heap_total"} ${Math.round(runtime.memory.heapTotalMb * 1024 * 1024)}`);

  lines.push('# HELP aos_event_loop_delay_ms Event loop delay in milliseconds.');
  lines.push('# TYPE aos_event_loop_delay_ms gauge');
  lines.push(`aos_event_loop_delay_ms{quantile="mean"} ${runtime.eventLoop.meanMs}`);
  lines.push(`aos_event_loop_delay_ms{quantile="p95"} ${runtime.eventLoop.p95Ms}`);
  lines.push(`aos_event_loop_delay_ms{quantile="p99"} ${runtime.eventLoop.p99Ms}`);

  lines.push('# HELP aos_http_requests_total HTTP requests by method, route and status.');
  lines.push('# TYPE aos_http_requests_total counter');
  for (const [route, stats] of routes) {
    const [method, ...rest] = route.split(' ');
    const path = rest.join(' ') || '/';
    lines.push(
      `aos_http_requests_total{method="${escapeLabel(method)}",route="${escapeLabel(path)}",status="all"} ${stats.count}`
    );
    if (stats.errors) {
      lines.push(
        `aos_http_requests_total{method="${escapeLabel(method)}",route="${escapeLabel(path)}",status="5xx"} ${stats.errors}`
      );
    }
  }

  lines.push('# HELP aos_http_request_duration_ms Request latency histogram.');
  lines.push('# TYPE aos_http_request_duration_ms histogram');
  for (const [route, stats] of routes) {
    const [method, ...rest] = route.split(' ');
    const path = rest.join(' ') || '/';
    for (let i = 0; i < BUCKETS_MS.length; i += 1) {
      lines.push(
        `aos_http_request_duration_ms_bucket{method="${escapeLabel(method)}",route="${escapeLabel(path)}",le="${BUCKETS_MS[i]}"} ${stats.buckets[i]}`
      );
    }
    lines.push(
      `aos_http_request_duration_ms_bucket{method="${escapeLabel(method)}",route="${escapeLabel(path)}",le="+Inf"} ${stats.count}`
    );
    lines.push(
      `aos_http_request_duration_ms_sum{method="${escapeLabel(method)}",route="${escapeLabel(path)}"} ${stats.totalMs}`
    );
    lines.push(
      `aos_http_request_duration_ms_count{method="${escapeLabel(method)}",route="${escapeLabel(path)}"} ${stats.count}`
    );
  }

  for (const [name, value] of Object.entries(extra)) {
    const metric = name.replace(/[^a-zA-Z0-9_]/g, '_');
    lines.push(`# TYPE aos_${metric} gauge`);
    lines.push(`aos_${metric} ${value}`);
  }

  return `${lines.join('\n')}\n`;
}

export function metricsToken(): string {
  return (process.env.METRICS_TOKEN || '').trim();
}

export function isMetricsAuthorized(req: Request): boolean {
  const token = metricsToken();
  if (!token) return false;
  const header = String(req.headers.authorization || '');
  const bearer = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  const query = typeof req.query.token === 'string' ? req.query.token : '';
  return bearer === token || query === token;
}
