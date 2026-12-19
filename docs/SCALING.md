# Scaling and resilience runbook

This document maps the 15 scaling topics to the current deployment:
Cloudflare -> Vercel (static SPA + `/api` rewrite) -> Render web service ->
Render Postgres.

The store is intentionally a modular monolith. Several topics from the list
(load balancing, replication, sharding, consistent hashing) are properties of
the hosting/database layer, not code that belongs in this repository. The
sections below say exactly what is implemented, what the platform provides,
and what remains a deliberate non-goal at the current size.

## 1. Load balancing

- `/api/ready` is the readiness probe; `/api/health` stays a tiny liveness
  probe. A rolling deploy can stop sending traffic to an instance that cannot
  reach Postgres.
- `server.keepAliveTimeout = 65s` and `headersTimeout = 70s` are longer than
  the proxy idle timeout, avoiding sporadic 502s on pooled connections.
- `SIGTERM`/`SIGINT` trigger a graceful drain: stop accepting connections,
  finish in-flight requests (25s hard deadline), disconnect Prisma.
- Cloudflare/Vercel distribute traffic; Render runs the single API instance on
  the free plan. Adding a second Render instance does not require sticky
  sessions because auth uses bearer tokens plus an HttpOnly refresh cookie.

## 2. CDN

- Anonymous `GET /api/products` returns
  `Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=300`
  plus `CDN-Cache-Control` and `Surrogate-Control`. Vercel consumes
  `Vercel-CDN-Cache-Control` for its edge cache and does not echo it back.
- Anonymous `GET /api/data/:key` for site settings/content/services/digital
  catalog uses a 120s shared TTL.
- Responses are always private/no-store when the request carries
  `Authorization` or a session cookie, or when `?fresh=1` / `?v=` is present.
- Express computes a weak ETag for the JSON body, so browsers revalidate with
  `If-None-Match` and get a cheap 304 instead of downloading the full catalog.
- `Vary: Origin, Accept-Encoding` keeps CORS and compression variants apart.
- Verified on production: the first anonymous request to a new URL is
  `x-vercel-cache: MISS`, the next ones are `HIT` with a growing `age` and the
  same `X-Request-Id`; `If-None-Match` returns `304` with a 0-byte body.
  Cloudflare passes the request through (`cf-cache-status: DYNAMIC`), so the
  shared cache that matters is Vercel's edge, not Cloudflare's.

## 3. Caching

- `server/src/utils/cache.ts` keeps a bounded in-memory cache with a stale
  window. `cached()` serves stale data immediately and refreshes in the
  background; `singleFlight` ensures one refresh per key even during a burst.
- Admin saves clear `products` and `data:<key>` in memory. The shared CDN copy
  expires within 60-120 seconds by design (eventual consistency).
- A failed origin serves the stale catalog (`X-Cache-Fallback: stale`) instead
  of an empty storefront.

## 4. Rate limiting

- Per-route limiters already existed (auth, orders, contact, AI, checkout,
  snapshots, visits, video).
- A wide `/api` safety net (1500/min per visitor) covers routes without their
  own limiter.
- Responses use standard `RateLimit-*` headers and `Retry-After: 60`.
- The limiter store is in-process. With several API instances, use Cloudflare
  rate-limiting rules at the edge for a global cap; do not move every request
  to a database-backed limiter, which would add a write per request.

## 5. Horizontal scaling

- App state that matters is in Postgres: sessions are JWT-based, jobs are in
  `BackgroundJob`, scheduler leases are in `SchedulerLock`, replay keys are in
  `IdempotencyKey`.
- `runWithSchedulerLock()` gives one instance the right to run the stale-order
  sweep, WhatsApp confirmation pass and daily backup.
- The job worker claims rows with `FOR UPDATE SKIP LOCKED`, so multiple workers
  can drain the same queue.
- Remaining per-instance state: memory cache and rate-limit counters. Both are
  safe to lose; the CDN/edge absorbs repeated anonymous reads.

## 6. Indexing

Added to `server/prisma/schema.prisma` and created idempotently at boot:

- `Order(createdAt)`, `Order(status, createdAt)`, `OrderItem(orderId)`,
  `OrderItem(catalogProductId)`, `Review(productId, createdAt)`,
  `ProductReview(productId, approved, createdAt)`, `Setting(updatedAt)`.
- `AuditLog(createdAt)`, `AuditLog(userId, createdAt)`,
  `AuditLog(action, createdAt)`, newsletter `createdAt`.

`render.yaml` runs reviewed Prisma migrations through `scripts/db-deploy.mjs`;
the runtime `CREATE INDEX IF NOT EXISTS` statements are a fallback for
databases restored outside that flow.

## 7. Replication

Render Free Postgres does not offer read replicas. The code does not open a
second read-only Prisma client because that would double connection usage and
reintroduce replica-lag bugs without a replica to read from. When moving to a
paid plan, put PgBouncer (or the provider pooler) in front and point
`DATABASE_URL` at it; the application is already read-after-write safe because
orders use a transaction and the catalog cache is invalidated on writes.

## 8. Sharding

There is one merchant and one catalog. Sharding by tenant would add routing,
cross-shard order queries and migration cost with no benefit. The job queue and
idempotency keys are scoped (`scope`, `dedupeKey`) so the same tables can later
hold rows for more than one store without a schema rewrite.

## 9. Consistent hashing

Only needed when a cache or queue is distributed across nodes by key. This
deployment uses one Postgres queue and per-instance caches that do not need key
ownership. If Redis is introduced later, use its cluster client (which already
implements consistent hashing) instead of a custom ring.

## 10. Eventual consistency

- Public catalog/settings reads may be up to 60-120 seconds old; admin and
  authenticated reads are always fresh.
- Orders remain strongly consistent: price, coupon, delivery and stock are
  recomputed inside one transaction with `FOR UPDATE`, and the response is the
  committed row.
- Owner notifications are eventually consistent through the job queue; a
  provider outage retries with exponential backoff instead of blocking the
  customer.

## 11. Message queues

- `BackgroundJob` is a durable Postgres queue (`server/src/utils/jobs.ts`).
- Order alerts for Telegram, Discord and WhatsApp are enqueued with a dedupe
  key per order/channel. If the queue table is unavailable, the route falls
  back to the old direct send.
- The worker runs every 5 seconds, recovers jobs stuck in `processing` for
  five minutes, retries with exponential backoff up to `maxAttempts`, and
  deletes completed rows.
- Housekeeping removes failed jobs older than seven days and expired
  idempotency keys hourly.

## 12. Idempotency

- `Idempotency-Key` is supported on `POST /api/orders`, `/api/contact`,
  `/api/newsletter` and `/api/reviews` (`server/src/middleware/idempotency.ts`).
- First response is stored for 24 hours. A retry with the same key and body
  replays it; a different body gets 422; a concurrent retry gets 409 with
  `Retry-After: 2`.
- Orders additionally remain idempotent through the client-supplied order id
  and the recent-duplicate window, including the `P2002` race path.

## 13. Microservices

The store, admin, AI studio, website factory and payments share one Prisma
schema and one deployment. Splitting them now would add network hops, partial
failures and duplicate auth without relieving the real bottleneck (the full
catalog row). The new modules keep boundaries clean: `utils/jobs.ts`,
`utils/resilience.ts`, `utils/metrics.ts`, `middleware/httpCache.ts` and
`middleware/idempotency.ts` can move to a worker/service later without touching
route logic.

## 14. Circuit breakers and timeouts

`server/src/utils/resilience.ts` provides:

- `fetchWithResilience()` with a per-attempt timeout, bounded retries, jitter
  and an optional circuit breaker.
- `CircuitOpenError` / `UpstreamTimeoutError`, plus `circuitSnapshots()` for
  admin/metrics.
- `singleFlight()` and a small retry helper.

Applied to Telegram, Discord, Resend, PayPal, WhatsApp, Turnstile, Chargily and
the keep-alive ping. Payment POSTs use one attempt to avoid duplicate charges;
read-only/token calls may retry.

## 15. Observability

- Every response gets `X-Request-Id` (incoming id is preserved when it looks
  safe).
- `server/src/utils/metrics.ts` keeps bounded per-route counters Latency
  buckets (5ms..30s), 4xx/5xx counts, slow-request logs, memory and event-loop
  delay.
- `GET /api/health` stays public and minimal.
- `GET /api/health/details` and `GET /api/metrics` require
  `Authorization: Bearer $METRICS_TOKEN` (or `?token=`). With no token they
  return 404, so nothing is exposed by accident.
- `GET /api/security/status` (admin) now includes `runtime`, top `routes`,
  `circuits` and `cache` stats.

## Operational notes

- Set `METRICS_TOKEN` in Render to enable the metrics endpoints.
- Production start runs `scripts/db-deploy.mjs` (reviewed Prisma migrations,
  baselining legacy `db push` databases once) before seeding and booting.
- After a direct database import, refresh the admin tab before saving; the
  panel still sends a whole-array catalog snapshot.
- The complete catalog invariant is: 466 unique CSV images (row `APL-564` is
  intentionally deleted) plus 8 legacy store products = 474 products, with no
  duplicate image groups and no product without an image. Verified on
  2026-12-10 after restoring 18 CSV groups that a stale admin save had dropped.
- The CDN copy cannot be purged from the app. A catalog change becomes visible
  to anonymous visitors within the configured shared TTL (60-120s); admin
  reads and `?fresh=1` bypass it immediately.
- `POST /api/data/save` now rejects a suspicious products-catalog shrink
  (more than 5 items and more than 2% of the catalog) unless the request sets
  `confirmShrink: true`. This blocks stale admin tabs from replacing a newer
  catalog with an older smaller snapshot while still allowing normal edits and
  small deletions.
