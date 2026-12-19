# TASKS

> Compact task list (updated 2026-12-17). Full history is archived at
> `docs/archive/TASKS_full_2026-12-17.md`.

## P1 — Product content and SEO (owner decision needed)
- [ ] Choose enrichment source: owner-approved AI drafts, supplier copy, or manual writing.
- [ ] Enrich top 20-30 high-value products first: description, specs, brand, warranty.
- [ ] Optional: `noindex` products with no description/specs until they are filled.
- [x] Cloudflare Web Analytics CSP allowed in `vercel.json` and server Helmet (2026-12-19).
- Exact next step: owner picks the first products and supplies margin/cost data.

## P1 — Mobile/tablet product-order page redesign (blocked)
- [ ] Obtain the four Desktop reference screenshots again (files are missing).
- [ ] Redesign `src/app/components/ProductPage.tsx` and `src/styles/theme.css` for mobile/tablet only.
- [ ] Include the fixed purchase bar and the order page.
- [ ] Keep existing content, functionality, desktop design, and CSV products/images intact.
- Exact next step: screenshots from the owner.

## P2 — Missing products decision (resolved 2026-12-19)
- [x] Owner confirmed IDs `742-757`, `759` (17 products) belong to customers, not the store catalogue. Do not restore.
- Note: catalog is 452 visible (455 total, 3 hidden); `POST /api/data/save` shrink guard is active.

## P2 — Security remediations (2026-12-01 audit) — completed 2026-12-19
- [x] Dependency audits: root and server `npm audit` = 0 vulnerabilities; upgraded Prisma 6.12.0 and `@huggingface/transformers` 4.3.2, overrides for `engine.io` 6.6.13, `ws` 8.23.4, `socket.io-adapter` 2.5.9, `ip-address` 10.7.7, `tar` 8.1.10; removed root `vercel`.
- [x] WhatsApp decision links fail closed without `WHATSAPP_APP_SECRET`/`WHATSAPP_DECISION_SECRET`; token format validation added; fallback HMAC removed.
- [x] Product-page/landing JSON-LD escapes `<`, `>`, `&`, U+2028/U+2029.
- [x] Deployment configs replaced `prisma db push --accept-data-loss` with reviewed Prisma PostgreSQL baseline migration and safe `server/scripts/db-deploy.mjs`; legacy SQLite migrations archived.
- [x] CSP allows `https://static.cloudflareinsights.com` and `https://cloudflareinsights.com` in `vercel.json` and Helmet.
- [ ] Deployment/live verification: push, Render migrate baseline on existing DB (no data loss), verify admin realtime new order appears without refresh.
- Note: root `package.json`/`package-lock.json` changes are applied locally but left uncommitted per owner instruction; server package files are committed.
- Exact next step: deploy and verify Render DB baseline + live admin realtime; if owner permits, commit root package files.

## P3 — Template gallery polish (optional)
- [x] Differentiate the 18 duplicated slug groups (same brand/copy/photos): 36 new identities in `demo.ts` + data-driven Arabic sections/badges in `sections.ts`; all 92 titles unique, teams/images/services/products match each business.
- [ ] Remaining limitation: `handcrafts` still uses verified `design` + `estate` image pools (no reliable local-crafts Unsplash IDs verified yet); add a `crafts` photo group only after checking IDs return HTTP 200.
- [ ] Any new local template photo must live in `public/photos/` and be referenced as `/photos/<name>.webp`.
- Exact next step: optional deeper visual copy polish of portfolio/store layouts; otherwise no open gallery issues.

## Verification backlog
- [ ] Admin: delete a product, reload, refresh catalog, confirm it stays deleted.
- [ ] Admin: a normal edit saves; a stale smaller snapshot is rejected with `409`.
- [ ] Live `/create-website` step 4 shows full package cards and the "اختر الباقة" button without clipping.
- [ ] Maintenance page: enable briefly only with owner permission, verify live, then disable.

## Recently completed (context)
- 2026-12-13: maintenance page (`388d962`); sitemap image fix + `/create-website` shell (`9f24b62`).
- 2026-12-14: 36 indexed pages + thin-product diagnosis (`94221e2`).
- 2026-12-15: 92 template thumbnails matched to their businesses (`d7a5714`).
- 2026-12-16: CC0 photos for plumbing/dental/travel (`b8f7fed`, `36a5952`); 92-template audit; team portraits and wording (`5742a28`).
- 2026-12-17: 18 duplicated template groups differentiated with 36 identities, data-driven services/products/rooms/categories/teams, unique Arabic badges, office cover for `cleaning-service`, corrected fixed copy; build + Playwright checks pass.
- 2026-12-17: free Claude Code set up on this PC (CLI + VS Code extension) backed by local Ollama models `qwen3.5-cc` / `mimo-v2.6-cc`, 64K context, 100% GPU; desktop launchers added.
- 2026-12-19: admin dashboard auto-refreshes in real time (Socket.io events + 15s visible-tab poll + focus/visibility/online refresh, shared realtime client, server emits for orders/catalog/settings/maintenance/payment/WhatsApp decisions); `npx vite build` and server `npx tsc --noEmit` pass.
- Next step (owner): deploy/push these changes, then verify live that a new order appears in admin without pressing refresh. Pending blocked items remain redesign screenshots and product-enrichment selection/margin data.

## P3 — Local Claude Code verification (owner action)
- [ ] Open a folder in VS Code and start the Claude Code panel; confirm it connects without a login prompt (the extension reuses `~/.claude/settings.json`).
- [ ] If it still asks to log in, run `claude` once in the VS Code terminal, then reopen the panel.
- Exact next step: owner opens VS Code and starts one session.
