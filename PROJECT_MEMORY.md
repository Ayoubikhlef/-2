# PROJECT MEMORY

> Compact state file (updated 2026-12-17). Full history is archived at
> `docs/archive/PROJECT_MEMORY_full_2026-12-17.md` (sessions 2026-10-28 to 2026-12-16).
> Read this file first; open the archive only when a specific old decision is needed.

## Project
AyoubWorkTechStore (AOS) — Algérie Office Services Tech Store.
Online IT/office-equipment store for Algeria plus a website-factory builder that generates custom business sites.

## Technology stack
- Frontend: React 18.3, Vite 6, Tailwind CSS 4.1, shadcn/ui + Radix, GSAP/Motion/Three.js, react-router, lucide-react.
- Backend: Node.js + Express, Prisma ORM + PostgreSQL, Socket.io, Helmet/CORS/rate limiting.
- AI: provider chain in `server/src/services/aiProvider.ts` (OpenRouter, Gemini, Groq/OpenAI, keyless free fallback); Transformers.js RAG.
- Deploy: Cloudflare -> Vercel SPA -> Render API `https://iueefgma6y.onrender.com` -> Render Postgres. Site: `https://aos-tech.store`. Timezone: Africa/Algiers.
- Render free tier sleeps after 15 min; keep-alive pings run during business hours.

## Key pages and files
- Routes: `/` storefront, `/create-website` site factory, `/ai-tools` (14 seller tools), `/ai-tools/calculator`, `/premium-services`, `/subscription`, `/security-checklist`.
- `src/app/App.tsx`: routing, maintenance gate, runtime titles.
- `index.html`: homepage SEO meta, JSON-LD, no-JS fallback.
- `vite.config.ts`: `SEO_ROUTES` prerendered shells (includes `/create-website`).
- `vercel.json`: rewrites; `/create-website` targets `/create-website/index.html`.
- `scripts/generate-sitemap.mjs`: builds sitemap with absolute image URLs; runs via `prebuild`.
- Maintenance page: `src/app/components/MaintenancePage.tsx` + `MaintenancePage.css`; production maintenance remains OFF.

## Catalog and data rules
- Catalog: 452 visible products (455 total, 3 hidden).
- `POST /api/data/save` rejects suspicious shrinks (>5 and >2%) with `409` unless `confirmShrink: true`.
- `APL-564` stays deleted.
- 17 products (`742-757`, `759`) are missing; owner confirmed these belong to customers, not the store catalogue — do not restore.
- Data quality: category filled 452/452, SKU 451/452, brand 8/452; warranty/weight/dimensions/barcode empty for all. 441/452 products have <80-char descriptions and no specs; only 11 have real content.
- Newsletter stores subscribers only; admin sends broadcasts manually.

## SEO state (as of 2026-12-14)
- Search Console domain property `sc-domain:aos-tech.store` verified via meta tag; account `ayoubikhlef112@gmail.com`.
- Sitemap: Success, 459 URLs, 0 errors (image URLs absolute).
- Pages report: 36 indexed, 35 not indexed (23 crawled-not-indexed, 8 discovered, 3 redirects, 1 alternate canonical).
- Indexed: `/`, `/create-website`, `/ai-tools`, `/subscription`, `/security-checklist`, plus product pages.
- Root cause of rejections: thin product pages, not code.
- Indexing requests sent for 6 content-rich products (IDs 7, 11, 12, 13, 116, 119); a 7th hit the daily quota.
- CSP allows the Cloudflare Web Analytics beacon (`static.cloudflareinsights.com` script, `cloudflareinsights.com` connect) in `vercel.json` and server Helmet.
- Business priority: website-creation services (25k/45k/75k DZD) over low-margin product volume.

## Recent completed work
- 2026-12-13: maintenance page rebuilt (`388d962`); sitemap image URLs fixed and `/create-website` given its own canonical/shell (`9f24b62`).
- 2026-12-14: indexing diagnosis documented (`94221e2`).
- 2026-12-15: template gallery thumbnails regenerated and photo matching fixed for all 92 cards (`d7a5714`).
- 2026-12-16: three CC0 photos bundled (`b8f7fed`, `36a5952`); build-breaking CSS experiment reverted; all 92 templates audited; female portraits and team wording fixed (`5742a28`).
- 2026-12-17: template-gallery content dedup finished: 36 distinct demo identities added in `demo.ts` for the 18 duplicated slug groups (names, taglines, Arabic copy, hours, services, products, teams), `addDemoIdentities` overlays them on the 18 base seeds, product photos mixed via `mixProducts` (`handcrafts` gets design+estate pool, `cleaning-service` office-only with office cover). `sections.ts` now renders `config.services`/`config.products` in agency, cleaning, clinic, boutique, medical, saas, education, digital, lawyer, hotel room types and showroom categories; Arabic hero badges come from `config.category` via `badgeLabel` (incl. company + portfolio layouts); removed conflicting fixed Arabic copy (home-only cleaning, dental-only clinic, IT-only education, luxury-car wording, civil-law list, hotel/amenity titles). All 92 titles unique, tsc + build pass, automated + Playwright checks clean (0 console errors, 0 overflow, 0 broken images).
- 2026-12-19: admin dashboard realtime auto-refresh added: shared Socket.io connection in `src/app/utils/adminRealtime.ts` (token refresh on auth errors, shared by `Admin.tsx` and `LiveFeed.tsx`), `Admin.tsx` waits for auth token restore, refreshes orders on `new-order`/`order-updated`/`data-changed`/`stats-update`, shows new-order toast, polls 15s while visible, refreshes on focus/visibility/online; server emits `data-changed`/`order-updated` from orders, data, maintenance, payment and WhatsApp webhook routes. `loadOrdersFromServer` now restores expired in-memory token via refresh cookie before local fallback. Frontend and server builds pass.
- 2026-12-19: security remediation: JSON-LD `<`/`>`/`&`/U+2028/U+2029 escaping in product page and landing template; WhatsApp decision tokens fail closed without configured secret (no fallback HMAC); CSP allows Cloudflare Insights; root and server `npm audit` report 0 vulnerabilities (Prisma 6.12.0, `@huggingface/transformers` 4.3.2, overrides for `engine.io`/`ws`/`socket.io-adapter`/`ip-address`/`tar`); Prisma production start now uses reviewed PostgreSQL baseline migration + `scripts/db-deploy.mjs` (legacy SQLite migrations archived); builds/tests pass. Root `package.json`/`package-lock.json` changes remain uncommitted per owner instruction.

## Current uncommitted work (leave untouched unless asked)
- `package.json`, `package-lock.json`.
- `public/404.html`, `public/offline.html`, `public/privacy.html`, `public/sitemap.xml`.
- `src/app/components/Header.tsx`, `src/app/components/Hero.tsx`, `src/styles/tailwind.css`.
- Untracked: `opencode.jsonc` (token-saving config), `server/scripts/wa-*.mjs`, `server/uploads/`, `.agents/skills/`, `docs/archive/`. Root `*.tmp.mjs` analysis scripts were removed after the 2026-12-17 gallery dedup session.

## Agent and token workflow (2026-12-17)
- Free model quotas are set by the provider; there is no unlimited mode. Avoid one giant session: open a new session per task.
- `opencode.jsonc` hides unused skills and keeps 10 relevant ones (saves ~6k tokens per step).
- Use the default reasoning variant, not `#max`. For routine work prefer local Ollama `qwen3.5:9b` if running.
- Avoid dumping whole files or database tables into context; read targeted sections only.
- Keep this file compact. Append only short session notes; move detail to `docs/archive/` when it grows.

## Free Claude Code on this PC (2026-12-17)
- Claude Code CLI v2.1.351 + VS Code extension `anthropic.claude-code@2.1.351`, pointed at local Ollama via `~/.claude/settings.json` `env` (`ANTHROPIC_BASE_URL=http://127.0.0.1:11434`, `ANTHROPIC_AUTH_TOKEN=ollama`). No Anthropic subscription or API key.
- Models: `qwen3.5-cc:latest` (default, 64K ctx) and `mimo-v2.6-cc:latest` (alternative, MIT, 64K ctx). Both run 100% GPU on the RTX 3060 (~7.7GB).
- Launchers on Desktop: `Claude-Code-Free.bat` (Qwen) and `Claude-Code-Mimo.bat` (MiMo). `claude --model <id>` switches per session.
- Restore official Anthropic: copy `~/.claude/settings.json.backup-anthropic` over `~/.claude/settings.json`.
- Quality caveat: a 9B local model is far weaker than real Claude; use it for small, well-scoped edits, not large refactors.

## Pending decisions
1. Product content enrichment: owner to choose source and first 20-30 products; needs margin/cost data.
2. Mobile/tablet product-order page redesign: blocked on four reference screenshots.
3. Missing 17 products resolved: owner confirmed they are customers' data, not store products; do not restore.
4. Security remediations from the 2026-12-01 audit: completed 2026-12-19 (audits 0, JSON-LD/WhatsApp/CSP/migrations fixed); deployment/live verification pending.

## Verification notes
- `npx vite build` passes.
- `npx tsc --noEmit` fails only on pre-existing `src/lib/capture-error.ts` errors.
- Server `npx tsc --noEmit` and `npm run build` pass.
