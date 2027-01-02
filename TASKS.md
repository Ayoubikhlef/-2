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


## P2 - Template asset pricing (done 2026-12-28)
- [x] Set per-template `templateAssetPrices` in `server/src/site-factory/defaults.ts` (521 slugs) by kind: sections/heroes 1000-1500, landing/pricing 2000-3000, dashboards 3000-5000, games 4000-6000, complex/showcase or >=20 files 5000-6500.
- [x] `getTemplateAssetPrice` and `getFactorySettings` fall back to code-default per-slug prices (DB per-slug override wins).
- [x] Server tsc clean; root tsc only pre-existing `src/lib/capture-error.ts` errors.
- [ ] Re-run `vite build` + Playwright smoke to confirm prices show in UI and no regressions.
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
- [x] Generated thumbs for the 6 new AOS 3D templates (aos-devices-orbit, aos-circuit-city, aos-delivery-globe, aos-neural, aos-paper-to-pixels, aos-workshop-diorama) via scripts/generate-thumbs.mjs (800px wide, quality 0.8); aos-workshop-diorama thumb replaced with the provided Modern Blue-Lit Office Showroom.png (800x362 webp).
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
- 2026-12-19: Ascend SaaS template from getlayers.ai added to website-factory gallery (defaults.ts TEMPLATES array, demo.ts DEMO.saas.ascend with services/products, ACCENTS mapping); ready for verification at `/templates/ascend`.
- 2026-12-19: thumbs for the 6 new AOS 3D templates generated via scripts/generate-thumbs.mjs; aos-workshop-diorama thumb replaced with the provided Modern Blue-Lit Office Showroom.png (800x362 webp).

## P1 - Catalog enrichment + /login sitelink (2026-12-19, code ready)
- [x] Add one-time safe product copy enrichment (`server/src/services/productEnrichment.ts`) + seed hook marker `aos_product_enrichment_v1`; skips hidden 528/529/532, preserves rich 8 products, preserves stock/price/images/names/IDs/categories.
- [x] Add `/login` prerender route (`vite.config.ts`), Vercel rewrite to `/login/index.html`, footer crawlable login link, sitemap `/login` entry.
- [ ] Commit intended files only, push `origin/main`, verify Render deploy + seed log shows enrichment applied.
- [ ] Verify live `/api/products` shows enriched desc/specs (spot check) and hidden 528/529/532 unchanged.
- [x] Superseded for `/login`: `/login` is now `noindex` (`vercel.json`) and disallowed (`public/robots.txt`, removed from `scripts/generate-sitemap.mjs`). Resubmit/inspect `https://aos-tech.store/sitemap.xml` once products are visible again (currently 7 URLs).
- [ ] Owner still decides deeper manual enrichment source + first 20-30 high-margin products (separate from automatic name-based fill).

## P3 - Local Claude Code verification (owner action)
- [ ] Open a folder in VS Code and start the Claude Code panel; confirm it connects without a login prompt (the extension reuses `~/.claude/settings.json`).
- [ ] If it still asks to log in, run `claude` once in the VS Code terminal, then reopen the panel.
- Exact next step: owner opens VS Code and starts one session.

## 2027-01-02 - Template motion previews (done)
- [x] Fixed `TemplatePreviewMedia` playback for desktop, mobile, and hybrid touch laptops: lazy mount/unmount, real viewport visibility for mobile autoplay (not rootMargin), max 2 concurrent videos with slot resume, AbortError/rapid-hover recovery, fullpage CSS scroll fallback, reduced-motion poster fallback.
- [x] Added compact batch preview generation to `scripts/generate-previews.mjs` (`--compact --slugs-file --shard --manifest-out`), fixed VFR end-trim, documented in `README.md`.
- [x] Generated compact MP4 + settled poster for all 412 previously static/missing templates (321 CUI + 90 generic + oat-ember); merged 505 manifest entries, 0 `staticOnly`, removed 90 stale compact fullpage placeholders.
- [x] Verified `npx vite build` (505 templates / 6906 files), root tsc only pre-existing capture-error errors, Playwright desktop+mobile gallery playback/recovery/lazy-loading/reduced-motion/no-overflow/no-errors, and live mobile template motion.
- [x] Committed as `eced3d58` and pushed to `origin/main` (intended files only; owner-dirty files untouched); live Vercel verified: manifest 505 entries / 412 compact / 0 staticOnly, `agency` and `cui-barber` compact previews present, `/previews/agency/preview.mp4` 200.
- [ ] Before owner starts ads: cap Neon to 0.25 CU + limited ad hours or migrate to Supabase free Postgres; keep Neon as fallback; Render `aos-db` expires 2027-01-21 (not used by production).
- Exact next step: monitor Neon compute usage; before ads execute the pre-ad Neon/Supabase plan.

## Recently completed (2026-12-21)
- Slhtte 3D liquid-ripple template added to website-factory gallery: single-file demo `server/src/site-factory/render/slhtte-demo.html` (copied from `C:\Users\PC\Desktop\liquid-ripple-agency\liquid-ripple-agency.html`), `static-demo.ts` slug, `demo.ts` custom slug/accents, `defaults.ts` template seed (category `agency`, sortOrder 13), 3D category/icon, preview generator `is3d`; thumbnail + preview video/poster/fullpage generated. Audits 60/60 core, 45/45 interaction, 287/287 layout, 12/12 production-CSP/iframe. Commit `9c25dbb` pushed; live verified: `/templates/slhtte/` 200 clean under production CSP (11/11), API lists 105 templates incl. slhtte, gallery 3D filter (14) shows Slhtte card with 3D badge + loaded poster/preview assets.
- Oat & Ember single-file page (`C:\Users\PC\Desktop\coffee-spiral-scroll\index.html`) brief-alignment: ring drops stay until splash end; nav link hit targets ≥24px and bell/search buttons ≥24px (geometry preserved); outline letter-spacing removed; small-tier Sign In padding restored; orbit pulse time accumulates only while section 2 is visible. Full Playwright audit 63/63 + 9-viewport responsive/touch/text audit clean.
- Oat & Ember template deployed to Vercel (preview): https://coffee-spiral-scroll-36msiit0h-ayoubikhlefs-projects.vercel.app.
- Admin Hide-all/Show-all now one atomic server call (`POST /api/data/products/visibility-all`, returns full updated catalogue); one click works even with a stale local admin copy.
- Fixed catalogue save 413 (payload ~1.07 MB > 1 MB parser limit) by giving `/api/data` a 6 MB JSON parser and returning proper 413/400 errors; admin Hide-all and product edits now save correctly.
- Admin "Hide all / Show all" products one-click button (`ManageProductsTab.tsx` + `setAllProductsVisibility` in `productStorage.ts`), confirmation dialog, visible count, syncs to server and rolls back on failure. Commit `8d7f769`.
- Portale 3D template built (`portale/`) and added to website-factory gallery: single-file demo `server/src/site-factory/render/portale-demo.html`, template seed (`defaults.ts` sortOrder 12), `demo.ts` slugs/accents, 3D category/icon, previews + thumbnail generated, Vercel CSP updated for `assets.uberdesigner.ai`. Verified desktop/mobile/iframe under production CSP.

## Open — Slhtte, Portale and catalog follow-ups
- [ ] After push/deploy: open `/templates/portale/` live and gallery card, confirm Render seeds template row + previews/thumb serve from Vercel.
- [ ] Catalogue is 455 hidden / 0 visible in production; use admin «إظهار الكل» when storefront should show products.
- [ ] 447/455 product images still use dead APL URLs (`www.apltech.dz/uploads/...` 404); re-import catalog from new APL storage host (`https://api.apltech.191-45-1-178.sslip.io/storage/...`) with local image download when source data is available.

## Recently completed (2026-12-20)
- Animated scrolling previews for template gallery cards: generator script + card UI (poster at rest, hover/touch lazy video play, max 2 concurrent, poster/fullpage fallbacks), posters/fullpages for all 104 template slugs, store/restaurant videos regenerated (< 1.5 MB each), 3D category filter with icons for all 12 3D slugs, template card icons completed, 3D demo reveal patches.
- Restored readable Arabic labels in `templateCategories.ts` CATEGORY_LABELS (property/travel label is now `سياحة وعقارية`); category mapping verified: `3d` = 12 3D slugs, fashion/clothes slugs under `trade`, travel/real-estate under `property`.

## 2026-03-17 - SlickPay
- [x] Extract SlickPay API keys from dashboard (stored in server/.env, gitignored).
- [x] Add SlickPay service + routes (checkout/return/webhook) for orders + subscriptions + site-factory deposits.
- [x] Add SlickPay option in SubscriptionPage, OrderForm, Factory wizard/config.
- [x] KYC approved 2026-12-21; Algérie Poste bank account linked; live prod key verified 2026-12-22.
- [x] Remove `{invoice_id}` URL placeholder (SlickPay returns 422), add `webhook_url`, webhook subscription activation + confirmations, paid-status handling (`completed=1`/`pay_status=1`/French statuses), sandbox→live 401 retry (2026-12-22).
- [x] Fix frontend SlickPay build break (`factoryUtils.ts` extra `},` + missing `slickpay` in FactoryConfig/Draft) — root Vite build passes (2026-12-22).
- [x] Set `SLICKPAY_MODE=live` in Render dashboard; `/api/slickpay/config` returns `mode:"live"` (2026-12-22).
- [x] Confirm Render deploy succeeds for the factoryUtils fix; deploy `298a7a3` is live and `/api/health` returns 200 (2026-12-22).
- [ ] Test a real 100+ DZD payment end-to-end (order, subscription, site deposit).
- [ ] Confirm SlickPay return URL / webhook behavior in live mode (invoice id substitution is no longer used; verify stored-ref fallback + webhook delivery).

## 2026-12-22 - production API outage / database switch
- [x] Diagnose Render restart loop: Neon project `aos` hit Free-plan 100 CU-hrs quota (`110.13` used); compute suspended, so `prisma db push` failed with P1001/53000 and no port opened.
- [x] Create free Render Postgres `aos-db` (Oregon, PG18, expires 2027-01-21), point Render `DATABASE_URL` at its internal URL, set `SLICKPAY_MODE=live` and production `CORS_ORIGIN`, redeploy.
- [x] Verify live: `/api/health` 200, `/api/subscription/plans` 200, `/api/slickpay/config` `{slickpay:true,mode:"live"}`, `/api/ai/status` available, AI generate 200, `/subscription` and `/ai-tools` render without the old errors.
- [ ] After 2027-01-01 Neon quota reset (or a Neon upgrade), export old Neon data and merge historical users/orders/subscriptions/site requests/catalogue into the current Render DB. Old Neon project: `square-fog-05548554`, branch `br-solitary-frost-b5msz7o7`; recovery notes outside git at `C:\Users\PC\AppData\Local\Temp\opencode\aos-db-recovery-notes.txt`.
- [ ] Decide before 2027-01-21 whether to upgrade the Render Postgres free plan or migrate to another managed Postgres.

## 2026-12-22 - login captcha speed / reliability
- [x] Preload Turnstile script on LoginPage mount and preconnect `challenges.cloudflare.com` (no longer waits for input focus).
- [x] Fix stuck loader after a failed script load (remove failed tag, timeout, retry), clear stale tokens on reset/mode switch, show loading/error/retry states instead of a blank widget.
- [x] After production deploy (commits `b030898`, `aebb69e`), verified `/login`: Turnstile script and widget start immediately on mount without focusing the email field, token input is created, and the widget shows the green success state on desktop. Verified with browser console/network; no CSP errors.


## P1 - Security hardening (2026-12-23)
- [x] Branch security/hardening-prelaunch: Turnstile verification added to public order creation (when configured), CSRF double-submit protection added for unsafe browser API requests, AI image upload hardened (PNG/JPG/WEBP magic-bytes + 5MB). Commit d508833 pushed to main (Vercel+Render deploy).
- [ ] Post-deploy smoke test: customer login/refresh, place COD order (captcha shows), admin actions, site-factory flows, AI image upload.
- [ ] Optional: add Turnstile to contact/newsletter/reviews; deeper secret-history scan (gitleaks/trufflehog); tighten AIAssistant markdown allowlist.

## 2026-12-23 - PageSpeed performance + stale catalog
- [x] Stop stale bundled products when live `/api/products` is empty (`{"products":[]}`): server list is source of truth including `[]`; storefront/admin/assistant show the empty state ("المنتجات ستتوفر قريباً") instead of bundled defaults.
- [x] PageSpeed optimization shipped in commit `66c6362` (deployed to production): optimized product/service WebP + resized JPG fallbacks, self-hosted font preloads (removed Google Fonts), lazy below-fold sections via `NearViewport` with anchor-hash eager mounting, Turnstile deferred until checkout nears viewport, WABubble/AIAssistant after first intent, lazy Products/Wishlist, immediate maintenance render, immutable `/assets` + long-cache `/fonts`.
- [x] Local Lighthouse final: mobile Performance 0.88 (baseline 0.47), FCP/LCP 3.0s simulated (observed 0.25s), TBT 100ms (baseline 1190ms), CLS 0.003, 503 KiB (baseline 2622 KiB); desktop 0.97 (baseline 0.84), LCP 1.0s, TBT 0ms.
- [x] Production smoke test passed: new assets live, H1 immediate, products empty state with zero stale product requests, Services WebP images, anchor links work, lazy Turnstile on homepage, `/login` Turnstile immediate.
- [x] Production Lighthouse on live `https://aos-tech.store/`: mobile Performance 0.92 (FCP/LCP 2.3s, TBT 180ms, CLS 0), desktop 0.98 (FCP/LCP 0.5s, TBT 10ms, CLS 0.014).
- [ ] Optional follow-up: remove first-request 403 console noise on `/api/visits/track` CSRF priming (retry succeeds with 200).
- [ ] Complete the P1 security post-deploy smoke list above.
- [ ] Operational: real 100+ DZD SlickPay live test; merge old Neon data after 2027-01-01; decide Render Postgres `aos-db` upgrade/migration before 2027-01-21.


## 2026-12-23 - 3D Site Factory auto customer data/products
- [x] Make 3D template preview/build/ZIP use the real 3D demo HTML (`renderStaticSite` + `renderSite` static-demo branch) instead of generic landing fallback.
- [x] Inject customer data into 3D HTML (`window.__AOS_SITE__`, title/description/robots) and include `site-data.json` + `README.txt` in ZIP; regenerate 3D ZIP from current config.
- [x] Enable product entry for 3D templates in wizard (`usesProducts` + 3D note).
- [x] Auto-map customer products/brand (name/price/category where supported) for: `maison-verrel-rail`, `orvel-fragrance-store`, `aperture-row-camera`, `kerbside-streetwear`, `perle-dress-rail`, `ember-wick-scents`, `oat-ember`, `vestra`, `virtualfit-tryon`, `aero-drift-sneaker`, `lumen-wick-candle`, `seoul-street-menu` (Playwright smoke passed).
- [x] Add safe branding/data hook to remaining 3D demos.
- [ ] Continue per-template product mapping for remaining 3D shop/menu templates (keep motion intact, test each template). Data is already injected; remaining work is in-design product array binding.
- [ ] After deploy: test 3D request -> admin ZIP -> edit/upload flow on a real template; confirm preview and regenerate use new 3D renderer.
- Exact next step: continue product-array mapping for remaining 3D templates that have product/menu UI (inspect each: `ember-bun-burger`, `maison-levain-bakery`, `cave-ostara-cheese`, `halden-peaks-alpine`, `haven-smart-home`, etc.) one by one with Playwright smoke; keep data-injection fallback for story-only templates.

## 2026-12-24 - Admin auto-confirmation toggle (orders, services, websites)
- [x] Add `AutoConfirmTab` to Admin (`التأكيد التلقائي` tab) with master toggle, per-type toggles (product orders / service bookings / website requests), delay selector, provider status badge and pending counts.
- [x] Persist settings server-side (`aos_whatsapp_auto_confirm` via `server/src/services/autoConfirm.ts`) with admin-only `GET/PUT /api/whatsapp/admin/auto-confirm` and audit log.
- [x] Make `confirmationScheduler.ts` honour the master toggle, per-type toggles, delay and re-enable `since` cutoff; manual WhatsApp confirmation stays available.
- [x] Verify: server tsc, root Vite build, mocked service/scheduler tests, Playwright UI (desktop AR, mobile 390px, FR) all pass; commit `5d53364` pushed and live Render/Vercel checks passed.
- [ ] Owner: open Admin on production, confirm the "التأكيد التلقائي" tab displays and toggle settings persist.
- [ ] Optional: test a real new order/service/site request end-to-end and confirm the customer receives the WhatsApp auto-confirmation; if actual phone calls are required, choose and configure a voice provider.

## 2026-12-24 - Final decision: WhatsApp auto-confirm only
- [x] Removed automated voice-call feature (reverted `7e23f8b` in `6bfe23d`): Twilio service/webhook, admin test-call route, voice settings/UI and scheduler voice channel all removed. iPhone 16 Pro Max cannot serve as a GSM/DTMF gateway; free-forever calls to arbitrary Algerian mobiles are not feasible.
- [x] Admin `AutoConfirmTab` is WhatsApp-only again (master switch, product orders, service bookings, website requests, delay, pending counts); no Twilio credentials required.
- [x] Re-verified server tsc/build, root vite build, mocked scheduler tests, Playwright AR desktop/mobile 390px + FR UI: all pass, 0 console errors, no overflow.
- [ ] Owner: sign in on production Admin -> Auto Confirmation to confirm the WhatsApp-only tab; optionally run one real test order to see the auto-confirmation.

## 2026-12-24 - Volta Haus 3D showroom template
- [x] Added olta-haus 3D template to Site Factory (static demo server/src/site-factory/render/volta-haus-demo.html from provided akery-tour.html), wired in static-demo/demo/defaults/categories/icon/preview+thumb scripts. Kept original design/motion (WebGL tour, mp4box clips, switches, walk/spec UI) at high fidelity.
- [x] Sellable branding hook: reads window.__AOS_SITE__ to apply customer site name to logo/loader/title; 
enderStaticSite injects AOS_SITE + rewrites head for preview/ZIP; ZIP still includes README/site-data.json.
- [x] CSP: added https://images.higgs.ai to /templates/(.*) connect-src (template fetches proxied images). Cloudfront/unpkg already allowed.
- [x] Verified: server 	sc --noEmit pass; root ite build pass (template previews 135 templates / 1147 files); thumb + preview assets generated (public/thumbs/volta-haus.webp, public/previews/volta-haus/*).
- [ ] Owner: review /templates/volta-haus/ in gallery after deploy; run a real 3D site-factory request/ZIP and confirm branding replacement is acceptable for sale.
## 2026-12-24 - Batch import HTML5UP/Theme templates from desktop folder
- [x] Imported 14 templates from C:\Users\PC\Desktop\قوالب as separate Site Factory static folders (each kept isolated): callie, gymlife, html5up-dimension, html5up-editorial, html5up-eventually, html5up-phantom, html5up-spectral, photolook, shionhouse, startbootstrap-agency, startbootstrap-grayscale, templatemo-572, templatemo-631, timezone.
- [x] Each template copied to server/src/site-factory/render/<slug>/, branding hook injected (window.__AOS_SITE__ name/title/logo), registered in static-demo/demo/defaults/FactoryShared icons.
- [x] Verified: server tsc pass, vite build pass (150 templates / 2892 files), thumbs+previews generated for all 14, manifest updated.
- [ ] Owner: review new template cards/previews on live /site-factory after deploy.

## 2026-12-26 - Booking/subscription payment methods Ultra redesign
- [x] Replaced payment method UI with reusable `PaymentMethodsUltra.tsx` (3D rotating card + method rows) based on provided `PaymentMethodsUltra.jsx`.
- [x] Applied to subscription page (`SubscriptionPage.tsx`) and booking selector (`PaymentMethodSelector.tsx` / `ServiceBooking.tsx`) while preserving existing payment logic.
- [x] Verified with `vite build` and Playwright local checks (selection, card update, booking submit enabled). 
- [ ] Push/deploy so production reflects the change (user reported live site still shows old design).

## 2026-12-26 - Fix customer site dashboard claim
- [x] Exempt `/api/site-admin/claim/*` from CSRF header check in `server/src/middleware/csrf.ts` and match exemptions with `req.originalUrl` (Express strips `/api` from `req.path` under the mount, which made the old exemption list ineffective). HTML form POST with single-use token got 403 `csrf_invalid`, blocking the owner dashboard from opening.
- [x] Verified server `tsc --noEmit` and isolated Express check; committed and pushed to `main`.
- [x] After Render deploy (`30cad11`): production invalid claim POST returns 303 to `/site-admin?error=invalid` (no longer 403); `/site-admin` loads the localized expired-link screen. Owner should click the same claim link and press "Ouvrir / Open dashboard" again (failed claims were not consumed).

## 2026-12-26 - Fivefold template added to Site Factory list
- [x] Exported the Fivefold - Creative Process Studio site to a static template folder `server/src/site-factory/render/fivefold/` without changing its design/content; adapted asset/preload paths and router basepath for `/templates/fivefold/` (original desktop project untouched).
- [x] Registered `fivefold` in static-demo/demo/defaults (sortOrder -32, category `agency`, accent `#ffb300`) and FactoryShared icon map (also removed duplicate icon keys from the earlier batch import).
- [x] Generated thumb + preview video/webm/poster/fullpage + manifest entry and added `fivefold` to preview generator's canvas-wait list.
- [x] Verified server tsc, root vite build (151 templates / 2899 files), Playwright static export + Vite dev rendering (0 errors), audit-templates includes fivefold.
- [x] After deploy (`80a48c4`): live `/api/site-factory/public/config` lists 150 templates with Fivefold first (`sortOrder -32`, category `agency`); `/templates/fivefold/` returns 200 and renders with canvas/scroll and 0 console/page errors; thumb and preview assets return 200.
- Exact next step: none for this task; optional owner visual review of the Fivefold card/preview on live `/site-factory`.

## 2026-12-26 - Per-template prompt/download pricing
- [x] Added `templateAssetPrice`/`templateAssetPrices` to site factory settings (defaults/service/public config) and per-slug price lookup in template asset checkout.
- [x] Admin Site Factory > Templates: price (DZD) input next to each template + save-price action.
- [x] Template preview dialog shows the template price next to Copy Prompt / Download Template File actions.
- [x] Build/server tsc passed; pushed `125cc99`.

## 2026-12-26 - Template owner-contact cleanup (all templates)
- [x] Scanned all `server/src/site-factory/render/` templates for old-owner credits/contact leftovers (emails, phones, TemplateMo/Tooplate/HTML5UP/Colorlib visible traces, placeholder socials).
- [x] Replaced leftover placeholder/personal emails/phones with AOS Tech Store contact (`contact@aos-tech.store`, `+213674113290`) in affected templates (gymlife, photolook, callie, fivefold footer mailto/meta author, timezone, aeris/nova/prism/voltrix, remaining templatemo text/alt/meta traces, etc.).
- [x] Build passed; pushed `b7d47c7`. No unrelated files committed.
- [ ] Optional: owner visual spot-check on live templates after deploy.

## 2026-12-26 - 13 TemplateMo templates added to top of Site Factory list
- [x] Imported 13 desktop templates one-by-one (no mixing) into `server/src/site-factory/render/<slug>/`: `templatemo-588-ebook-landing`, `templatemo-611-maison-doree`, `templatemo-559-zay-shop`, `templatemo-571-hexashop`, `templatemo-574-mexant`, `templatemo-575-leadership-event`, `templatemo-577-liberty-market`, `templatemo-428-kool-store`, `templatemo-599-noir-fashion`, `templatemo-582-tale-seo-agency`, `templatemo-587-tiya-golf-club`, `templatemo-593-personal-shape`, `templatemo-591-villa-agency`.
- [x] Added branding hook to all HTML files in each template (same AOS_SITE title/name hook pattern used by previous static imports).
- [x] Registered each in `static-demo.ts` (SLUG_TO_DIR), `demo.ts` (ACCENTS + CUSTOM_DEMO_SLUGS), `defaults.ts` (sortOrders -45 down to -33 so they appear above Fivefold), and `FactoryShared.tsx` icons.
- [x] Verified: server `tsc --noEmit` pass; `vite build` pass (164 templates, 3454 files); thumbs + previews generated for all 13 (all `ok`).
- [x] Pushed to main (`bb44d12` import, `e977775` AOS demo branding injection, `5f7f8ec` old-owner credit/contact/social cleanup). Render/Vercel deploy follows normal pipeline.
- [ ] Confirm on live `/site-factory` that these 13 appear first in the gallery (above Fivefold) with working previews.
- Pre-existing unresolved error: root `npx tsc --noEmit` still fails on `src/lib/capture-error.ts` missing `@sentry/nextjs` and `process` types (unrelated).

## 2026-12-26 - Template prompt/download gated by SlickPay
- [x] Added paid template assets: Copy Prompt + Download Template File on template preview dialog, gated by SlickPay checkout; after payment return auto-copies prompt or auto-downloads file.
- [x] Backend: `server/src/site-factory/templateAssets.ts` (unlock tokens stored in Setting, prompt builder for all templates, download for static/demo/rendered templates), public endpoints in `server/src/routes/siteFactory.ts`, SlickPay webhook note handling in `server/src/routes/slickpay.ts`.
- [x] Frontend: `TemplatePreviewDialog.tsx` buttons + checkout flow, `SiteFactoryPage.tsx` auto-unlock on return.
- [x] Verified: server `tsc --noEmit` pass, root `vite build` pass (151 templates / 2899 files).
- [ ] Owner: set `templateAssetPrice` in `site_factory_settings` if 500 DZD default is not desired; push/deploy; test a real 100+ DZD SlickPay template purchase end-to-end.
- [ ] Fixed regression: template preview dialog crashed (white screen / refresh) because `TemplatePreviewDialog` did not declare the new `templateAssetPrice`/`templateAssetPrices` props while rendering the price badge. Props are now declared with defaults (`500` / `{}`); verified `vite build` + server `tsc --noEmit` pass; committed `01ac5d0`.

## 2026-12-27 - Import 4 mohbuild.com templates at top of Site Factory
- [x] Copied runtime files into isolated folders under `server/src/site-factory/render/`: `mohbuild-orbit` (portfolio, WebGL orbit), `sabq-running` (running fashion store), `finlo-ar-glass` (Arabic glass finance dashboard, dist only), `nabd` (AR/EN cardiology center).
- [x] Fixed Finlo root-absolute paths (`/styles.css`, `/app.js`, `/assets/...`, brand `href="/"` → relative); injected standard `__AOS_SITE__` branding hook into all 4 `index.html`.
- [x] Replaced template owner/demo brand names (MohBuild, سَبْق/سَبق, فينلو/Finlo, نبض/Nabd) with AOS Tech Store in visible content and catalog names while keeping layout, animations and interactions intact (all animation CSS/JS untouched vs originals).
- [x] Registered slugs in `static-demo.ts` (`SLUG_TO_DIR`), `demo.ts` (`ACCENTS` + `CUSTOM_DEMO_SLUGS`), `defaults.ts` (`sortOrder` -49..-46 so they appear before TemplateMo/Fivefold), `FactoryShared.tsx` (`TEMPLATE_ICONS`).
- [x] Generated thumbs (`public/thumbs/<slug>.webp`) and previews (`public/previews/<slug>/` + `manifest.json`) for all 4.
- [x] Verified: server `npx tsc --noEmit` pass; root `npx vite build` pass (168 templates, 3525 files); Playwright smoke on dist: 0 errors, orbit WebGL canvas animates + project dialog opens, sabq hero slider switches + bag button, finlo theme toggle, nabd language + heartbeat controls, brand = AOS Tech Store, no old brand names visible.
- [ ] Confirm on live `/site-factory` after deploy that the 4 templates appear first in the gallery with previews.

## 2026-12-27 - mohbuild-orbit: AOS-owned projects + auto-rotating orbit ring
- [x] Replaced all 16 owner/client projects (azm-racing, naseem, etc.) in `mohbuild-orbit` with AOS Tech Store projects: AOS Circuit City, AOS Delivery Globe, AOS Neural, Nova AI, Prism, AOS Store, N07 Parka, AOS Devices Orbit, Aeris, AOS Restaurant, Voltrix, Portale, Mercury Studio, Fivefold, AOS Paper to Pixels, AOS Workshop.
- [x] Captured fresh 1440x810 WebP screenshots for each AOS project from the built templates into `screens/`; removed old owner screenshots.
- [x] Updated orbit filter categories (`الكل/تجارة/تقنية/خدمات/إبداع`) and made the ring panels auto-rotate continuously via `autoSpin` in `orbit.js` (pauses when leaving scene / with prefers-reduced-motion; scroll + pointer interactions preserved).
- [x] Verified: `vite build` pass; Playwright check: ring auto-rotates (screenshots differ over time), 16 tiles, category filter works, dialog opens with AOS project, no page errors; regenerated mohbuild-orbit thumb + preview video/poster.

## 2026-12-27 - Cache-busting for updated orbit template/previews
- [x] User still saw old owner projects after deploy because `/templates/(.*)` had long CDN/browser cache (`max-age=3600/14400`, `s-maxage=86400`) and preview media `/previews/...`, `/thumbs/...` were cached by URL.
- [x] Versioned `mohbuild-orbit` assets: `style.css?v=5`, `app.js?v=5`, `orbit.js?v=5`, screenshots `screens/<slug>.webp?v=5`.
- [x] Added `src/app/components/site-factory/previewManifest.ts` (`getPreviewVersion(slug)` reads `/previews/manifest.json` hash) and used it to append `?v=<hash>` to poster/fullpage/video/thumb URLs in `TemplatePreviewMedia`, and `?v=<hash>` to template preview iframe/open links in `TemplatePreviewDialog` + `FactoryWizard`.
- [x] Updated `vercel.json` Cache-Control for `/templates/(.*)` to `public, max-age=0, s-maxage=60, stale-while-revalidate=300, must-revalidate`.
- [x] Verified server tsc + vite build pass; local dist orbit template loads new AOS projects with `?v=5` and auto-rotating ring; instruct user to hard refresh once for old cached HTML.

## 2026-12-27 - Admin glass dashboard restyle (Aurora look + motion)
- [x] Added `src/app/components/AdminGlass.tsx` (glass shell: 3 moving aurora lights + dot grain, glass sidebar with brand/search/grouped 18-tab nav/elastic GSAP blob/profile card, mobile drawer with scrim, sticky glass header with animated title/subtitle + sync chip + export/refresh/clear/logout chips, GSAP opening sheet + tab-change choreography, `CountUp`/`GlassStat` count-up tiles) and `src/app/components/admin-glass.css` (scoped `.ag-root` Aurora tokens + Tailwind colour token remaps for existing tab components, responsive + reduced-motion rules).
- [x] `Admin.tsx`: kept all 18 existing tabs, handlers, realtime/sync, login gate and stats logic; replaced old header/stat row/horizontal tab pills with `AdminGlassShell` + glass stats grid + glass pane wrapping the existing `<Suspense>` tab branches; all 18 tabs now reachable from grouped sidebar (Overview / Store / Content / System), with ar/fr/en titles/subtitles.
- [x] Verified: `npx vite build` pass; no TS errors in Admin/AdminGlass; Playwright preview checks AR (RTL), FR (LTR), EN, mobile 390px (drawer opens above scrim, nav click works), search filter + clear, Ctrl/Cmd+K search shortcut, reduced-motion (content visible, nav interactive), login gate still shown when signed out; sidebar fits all 18 items at 900px height; no page errors.
- [ ] Owner: review live `#hqpanel` after Vercel deploy; optional follow-up — match more admin tab internals to glass cards if desired.

## 2026-12-27 - mohbuild-orbit gallery: all site templates, no duplicates with the rotating circle
- [x] `mohbuild-orbit/app.js`: the bottom gallery now loads all site templates from `/api/site-factory/public/config` and excludes the 16 wall projects (already shown in the rotating circle), so no template is repeated between the circle and the gallery.
- [x] Filter buttons now use the site gallery category buckets (10 Arabic labels) via mappings copied from `src/app/components/site-factory/templateCategories.ts`; the 3D bucket is derived from the same `THREE_D_SLUGS` list.
- [x] `mohbuild-orbit/index.html` asset versions bumped to `?v=6` (style.css/app.js); `style.css` fixed grid/mobile overflow (min-width, max-width, object-fit) and long card titles (ellipsis).
- [x] Added `public/thumbs/oat-ember.webp` (was missing) so its card image resolves; dialog for it falls back to the thumb because its poster is still missing.
- [x] Verified: build pass; Playwright: 16 wall projects + 151 grid tiles (live 163 minus 12 shared), no duplicate names, all tile thumbnails return 200, orbit screenshots differ over time, mobile 390px has no horizontal overflow, oat-ember dialog uses the thumb.
- [ ] Confirm on live after deploy that the circle and gallery show each template exactly once.

## 2026-12-27 - github-profile-studio skill installed + minimal profile output
- [x] Installed skill `github-profile-studio` from `abdelali-01/github-profile-studio` (also linked for Claude Code).
- [x] Created working folder `github-profile/` with `work/facts.md` (name `AOS Tech Store`, email `ayoubikhlef112@gmail.com`, image path, site link corrected to `https://aos-tech.store/`).
- [x] Created minimal profile output: `github-profile/repo/README.md` + `github-profile/repo/assets/cover.jpg` (the provided image as cover).
- [x] Committed/pushed the skill files and profile output.
- [x] Added sketch output: `github-profile/work/sketches/cover.svg` (single SVG embedding the cover image) plus `ideas.json` and the `svgkit.py`/`make_cover.py` generators.

## 2026-12-27 - International subscription card payments (Paddle)
- [x] Added Lemon Squeezy subscription integration (code pushed `4636744`), but Lemon Squeezy is closed to new signups (owner-reported) so it cannot be used for a new account.
- [x] Added Paddle Billing integration as alternative (`262b028`): `server/src/services/paddle.ts`, checkout/return/webhook routes in `server/src/routes/subscription.ts`, CSRF exemption, frontend method/state in `SubscriptionPage.tsx` + `api.ts`, env examples updated.
- [x] Paddle configured in dashboard (live): webhook destination `https://aos-tech.store/api/subscription/paddle/webhook` (event `transaction.completed`, active), product `AOS Tech Store Subscription` (`pro_01mavz47qey5wx9z35ffkjhy14`) + USD prices monthly $9.99 (`pri_01mavz47xvm6nbs7zgr985z6jf`), quarterly $24.99 (`pri_01mavz484v3x8x75j97v854ahn`), yearly $79.99 (`pri_01mavz48bpcpdw6h0jsqr5wtqa`).
- [x] Render env vars added: `PADDLE_ENV=live`, `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_PRICE_MONTHLY/QUARTERLY/YEARLY`; Render deploy triggered (commit deployed).
- [ ] Verify Render deploy is live and Paddle checkout works end-to-end (real test transaction).
- [ ] Clean up unused extra Paddle API keys created during setup if desired.
- [ ] Decide whether to keep Lemon Squeezy code/UI or hide it until an account is available.
- [x] Landing page AI tool UX: removed template/style picker, defaulted to automatic AI design (`auto`), added clear "auto generation from product images" note, and strengthened landing-page prompt for bespoke premium output (`725dccd`). Needs live verification after deploy.

## 2026-12-28 - copy-any-ui import (351 templates)
- [x] Imported all 351 copy-any-ui designs as AOS Tech Store templates with prompt/download support.
- [x] Registered CUI templates in defaults/demo/static-demo/categories; virtual vendor runtime; axis-aware fonts; staticOnly previews.
- [ ] Commit/push relevant files only after owner confirms; verify live gallery 351 CUI entries.
- [ ] Paddle/SlickPay live payment tests; GitHub profile page; Neon data merge.

## 2026-12-29 - audit recent changes + fixes
- [x] Fix SlickPay order return `/merci` 404 -> root `?slickpay=...` handled by OrderForm; site return handled with localized notice on SiteFactoryPage.
- [x] Fix subscription checkout pending reuse for SlickPay + subscription gateway warning gate.
- [x] Capture `req.rawBody` on `/api/subscription` factory JSON parser so Paddle/Lemon Squeezy webhook signature verification works.
- [x] Normalize `slickpayPaidStatus` French status variants.
- [x] Fix template preview `.button-40` glow horizontal overflow (blur/perspective pseudo element) while keeping glow style.
- [x] Improve login light-card contrast for status/error colors.
- [x] Prime CSRF cookie before first unsafe API request (fix `/api/visits/track` first POST 403 noise).
- [x] Local verification: server tsc pass; root vite build pass; Playwright dialog scrollWidth 918/918, button 428/428, site SlickPay return notice no tracking error.
- [x] Committed/pushed `88e9164d` and live verified (Vercel `index-BZCfiOGB.js` + Render): home 0 console/HTTP errors (no visits/track 403), template dialog 918/918 & 428/428, site SlickPay return notice + URL cleanup, subscription warning hidden, `/api/slickpay/return` 303 to `/?slickpay=pending...#checkout` (no `/merci`).
- [ ] Still owner-run: real SlickPay 100+ DZD end-to-end payments (order/subscription/site/template), login on normal network, Paddle test.
- [ ] Paddle: confirm default payment link/Paddle.js checkout page & real test transaction; webhook signature will work once deployed.
- [ ] Turnstile on this test machine fails because `brunhild.challenges.cloudflare.com` has no IPv4 A record (network/env); re-verify on a normal connection.

## 2026-12-29 later
- [x] Fix login Cloudflare Turnstile not appearing: mount widget unconditionally on login form (email step onward) instead of only password step; light theme + appearance always.
- [x] Remove decorative header/mobile menu icons marked by owner (premium, AI tools, digital services, sign-in).
- [x] Local verify: login email step shows security-check widget; header nav links have no inline icons; vite build pass.
- [x] Deploy/push and live verify login initial step shows Turnstile + header icons removed (live `b763b969`, initial step mounts widget; header nav links 0 inline icons).

## 2026-12-29 later - video generation + landing-page quality pass
- [x] Strengthened AI ad scenario prompt + mock outputs (15s structured script, concrete visuals, TTS-ready voiceover, no bracket placeholders / invented facts).
- [x] Rewrote server/client scenario parsers with English/French/Arabic labels, TITLE capture, hook/CTA visual+on-screen preservation, exact heading matching (Arabic/French collisions fixed), ordered scene timings, localized fallbacks.
- [x] Hardened `/api/video/jobs` zod validation, error codes, media MIME sniffing, speech language/voice selection + MP3 duration, job failure persistence + TTL sweep.
- [x] Fixed `composeAiAdVideo`: seek-based deterministic framing (no stalled rVFC), cover-crop to format, optional audio with voiceover fit and graceful audio/AAC fallback, scenario caption/title/CTA overlays with RTL support, poster/progress, fallback-safe.
- [x] Updated `AiToolsPage` AI video flow: pass scenario/format/language/content, terminal status handling, unmount cancellation, isolated TTS, AI-disabled local fallback notice, correct export dimensions/poster.
- [x] Strengthened landing-page prompt (complete publishable sections, concrete copy craft, honest guarantee/delivery fallback, NONE social proof, no placeholders).
- [x] Improved landing parser (normalized multilingual aliases, tolerant headings/FAQ, sentinel filtering), fallback extraction from unstructured text, and template (skip link, focus states, scroll progress, trust strip fallback, URL action links, Product+FAQ JSON-LD).
- [x] Verified server `npx tsc --noEmit` pass; root `npx vite build` pass (519 templates / 6977 files); root `tsc --noEmit` only pre-existing `src/lib/capture-error.ts`; parser smoke tests for EN/FR/AR scenarios and landing HTML.
- [ ] Live/deploy verification of the new AI video output and landing pages in production (requires deploy; NVIDIA/OpenRouter video provider status depends on live env).
- [ ] Owner follow-ups still open: real SlickPay 100+ DZD end-to-end tests, Paddle test transaction/default payment link page, Turnstile on normal network, Neon data merge after 2027-01-01.

## 2026-12-29 later - video studio template picker removal
- [x] Removed the video studio template pickers (Format reel/square/wide, Art direction swatches, Duration buttons) per owner request; the video now generates automatically.
- [x] Removed the picker JSX blocks and the unused `PRODUCT_VIDEO_STYLES` import from `src/app/components/AiToolsPage.tsx`; format/style/duration setters were dropped and fixed defaults kept (`reel`, `auto`, 15s).
- [x] Verified: root `npx tsc --noEmit` only pre-existing `src/lib/capture-error.ts` errors; root `npx vite build` pass (519 templates / 6977 files).

## 2026-12-29 later - admin access separation + login email-first step reset
- [x] Admin access confirmed separate: `#hqpanel` -> Admin panel login (`#admin-email`/`#admin-password`), `/site-admin` -> SiteAdminPage; customer LoginPage unchanged for customers.
- [x] LoginPage login flow email-first: email step only, Continue -> password step, email input readOnly at password step, password autoFocus; tab clicks reset loginStep to 'email'.
- [x] Decorative icon removal NOT redone (owner declined); tree keeps original icons.
- [x] Verified: root vite build pass (519 templates / 6977 files); server tsc pass; root tsc only pre-existing capture-error errors; Playwright smoke: /login email step only -> Continue -> password step -> tab switch back to Sign in resets to email step; #hqpanel shows admin login inputs with 0 customer email inputs.

## 2026-12-29 later - admin login page (monkey Uiverse)
- [x] Replaced the admin panel login screen (`src/app/components/Admin.tsx`, shown at `#hqpanel` when not authenticated) with the Uiverse monkey login card (by ilkhoeri, MIT) adapted to React; customer `LoginPage.tsx` unchanged.
- [x] Preserved all admin login functionality/settings: email+password credentials step, 2FA code step, mandatory 2FA enrollment (secret copy + app code), backup-codes display step, loading/error states, reset/back flow, `handleLogin`/`startTwoFactorSetup`/`confirmTwoFactorSetup` logic untouched.
- [x] Scoped the Uiverse CSS (`.aos-monkey-card`, `mk-*` classes/ids) to avoid collisions; password masking targets only `#mk-password-input` so 2FA code inputs are not masked.
- [x] Removed "Forgot password?" link from admin login page only (customer login unchanged).
- [x] Verified: root `npx tsc --noEmit` only pre-existing `src/lib/capture-error.ts` errors.

## 2026-12-29 - inspection priority fixes
- [x] `src/app/components/Admin.tsx`: removed leftover `<a href="/login?forgot=1">` link from `#hqpanel` admin login and switched `#mk-password-input` to native `type={showPassword ? 'text' : 'password'}` (removed `-webkit-text-security` rule; monkey toggle preserved).
- [x] `server/src/routes/slickpay.ts`: hardened `/return` and `/webhook` — removed untrusted `body.note`/`body.reference` fallbacks, matched invoice note/stored ref against SlickPay API response, and verified invoice amount covers expected total/deposit/unlock/subscription amount (reused `expectedSiteDeposit` helper across checkout/return/webhook).
- [x] `scripts/generate-sitemap.mjs`: removed `/login` (consistent with `robots.txt` Disallow + `vercel.json` `noindex`), fixed duplicate `q=` param, fixed `'fأرة'` -> `'فأرة'`.
- [x] `package.json`: replaced `prisma db push --accept-data-loss` in root `start` script with `node scripts/db-deploy.mjs`.
- [x] `server/.env.example`: documented `SLICKPAY_*` environment variables.
- [ ] Verify build/typecheck (`vite build`, server `npx tsc --noEmit`) where `node_modules` are installed; not run in this VM because dependencies are absent.
- [ ] Still open from inspection: refactor `server/src/routes/loyalty.ts` off standalone `pg.Pool` (`rejectUnauthorized: false`), decide whether to clean orphan Next.js/Sentry files (incl. `src/lib/capture-error.ts`) and root misc files (`test_prod_full_flow.cjs`, `Desktop.lnk`, `typecheck_output.txt`), align `render.yaml` region with `aos-db`.
- Exact next step: install/run build & server `tsc`, review `git diff`, commit/push, and verify SlickPay return/webhook end-to-end.

## 2026-12-30 - "Remove the AI look" public-site cleanup
- [x] Applied rules 1-4, 8-10 to all public pages/components: flat brand-blue palette (no gradients/glow/blur blobs/gradient text), no sparkle badges/eyebrow pills/uppercase tiny labels/italics, flat cards & squared pills/buttons, unified spacing (`py-16 md:py-24`), removed decorative section animations (kept hero entrance + functional modals/drawers + payment card selector).
- [x] Unified typography to one UI family (`IBM Plex Sans Arabic`) in `src/styles/theme.css`; removed Bricolage Grotesque `@font-face` from `src/styles/fonts.css`; single accent `#0b5ed7` across theme tokens and legacy color aliases.
- [x] Fixed dark-mode heading contrast via `@layer base .dark h1..h6 { color: var(--foreground) }` in `theme.css` (owner's local uncommitted `tailwind.css` had set global heading color #18181b).
- [x] Rules 5/6/7 intentionally skipped per owner: kept current hero headline, no new photos, numbers/stats unchanged.
- [x] Verified: `npx vite build` pass (519 templates / 6977 files); server `npx tsc --noEmit` exit 0; Playwright desktop 1440x900 + mobile 390x844 scroll-through on `/`, `/premium-services`, `/create-website`, `/ai-tools`, `/ai-tools/calculator`, `/subscription`, `/security-checklist`, `#about`, `#terms`, `#privacy`, `#demo`, `/site-admin`, `/login`: 0 horizontal overflow, 0 page errors. Screenshots: `C:\Users\PC\AppData\Local\Temp\opencode\shots`.
- [x] Owner feedback follow-up: flattened the payment method interface in `PaymentMethodsUltra.tsx` (used by `#booking` / `PaymentMethodSelector` and the `SubscriptionPage` payment modal) - removed the 3D rotating gradient card, glow, colored card chips and drag hint; now a flat single-accent radio list with neutral tag tile. Also removed hover shadow/scale from the booking confirm button in `ServiceBooking.tsx`.
- [x] Owner follow-up: restored the animated hero background (`TechHeroBackground` canvas/grid/scan + `hero-readability` veil) in `Hero.tsx` when no admin bg image is set; verified light/dark desktop+mobile screenshots (`shots/hero-*.png`).
- [x] Restored the top announcement bar marquee animation in `AnnouncementBar.tsx` (RTL-safe duplicate track, 30s loop, reduced-motion opt-out).
- [ ] Owner reviews screenshots; commit/push intended files only (do not commit owner-dirty `package.json`, `package-lock.json`, `src/styles/tailwind.css`, `.agents/*`, `public/*.html`, `skills-lock.json`, or untracked dirs).

## 2026-12-31 - lens-grid template import
- [x] Added supplied `lens-grid` template as-is with original visuals/motion; replaced only owner branding (`Lumen Optics` -> `AOS Tech Store`) and added AOS social/contact links + WhatsApp order CTA.
- [x] Registered slug in static-demo/demo/defaults/FactoryShared/templateCategories; generated thumb + preview assets.
- [ ] Verify build/preview output and push intended files only (excluding owner-dirty files).

## 2026-12-30 later - AI assistant site-wide answers + template search
- [x] Added client template search (`src/app/ai/templateSearch.ts`) that returns every matching template for niche queries (pharmacy/bakery/clinic/...).
- [x] Added client site knowledge (`src/app/ai/siteKnowledge.ts`) for services/digital/AI tools/subscriptions/site-factory/pricing/contact/delivery/payment/warranty/FAQ/security/account/policies.
- [x] Updated `AIAssistant.tsx` to answer site/template questions locally, render template preview/use links, and keep product/chat fallbacks.
- [x] Added `/create-website?template=<slug>` preselect in `FactoryWizard.tsx`.
- [x] Added server-side template/site answer path (`server/src/services/siteAssistant.ts`, `server/src/routes/chat.ts`, `server/src/services/ai.ts`).
- [x] Verified: vite build pass; server tsc pass; root tsc only pre-existing capture-error.ts; template search smoke test (pharmacy/bakery/clinic/dental) passed.
- [ ] Manual browser smoke in running dev server: ask "قوالب لصيدلية" / "قوالب لمخبزة" / site questions and confirm rendered template cards + links on desktop/mobile.
- [ ] Consider expanding server siteAssistant to full parity with client siteKnowledge (currently covers templates + basic site facts).

## 2026-12-31 - 6 new Arabic RTL templates + registration/publish prep
- [x] Localized 6 new templates in server/src/site-factory/render/: mouage, jamra, lumea-rose, sakba, gissah-kuwait, madar-gt (AOS Tech Store branding, AOS links/contact metadata, no owner branding/links; preserved motion/content).
- [x] lumea-rose: patched Three.js flacon label to AOS TECH STORE (kept ROSÉ), kept root self-contained index.html.
- [x] jamra: renamed window.Jamra -> window.AOS, storage keys -> os.saved / os.cart.v1.
- [x] gissah-kuwait: replaced logo with AOS wordmark SVG, removed owner product URLs, replaced gissah-valley key with os-valley.
- [x] madar-gt: renamed font to os-display.ttf and updated CSS/font refs; adjusted logo sizing for long brand.
- [x] Registered 6 templates in server/src/site-factory/defaults.ts (entries + sortOrder -1091..-1086 + asset prices), demo.ts (ACCENTS + CUSTOM_DEMO_SLUGS), ender/static-demo.ts, service.ts (FEATURED_TOP_SLUGS), src/app/components/site-factory/FactoryShared.tsx (icons), 	emplateCategories.ts (lumea-rose added to THREE_D_SLUGS), scripts/generate-previews.mjs (lumea-rose in is3d).
- [x] Fixed sakba broken placeholder image (img without src) by setting default ssets/pomegranate-sm.webp.
- [x] Verification: server 
px tsc --noEmit -p server/tsconfig.json pass; root 
px tsc --noEmit pass; 
pm run build pass (534 templates / 7179 files).
- [x] Playwright smoke (desktop 1366x900 + mobile 390x844) on built /templates/<slug>/ for all 6: no page errors, no broken requests (favicon ignored), no horizontal overflow, AOS branding/meta/script/slug present, no owner brand hits. amouage desktop had only favicon 404 in console. sakba broken placeholder fixed and re-verified by build copy.
- [ ] Generate previews (
ode scripts/generate-previews.mjs --slug ...) for the 6 new templates and confirm public/previews/manifest.json updated (amouage done; jamra running in background; remaining: lumea-rose, sakba, gissah-kuwait, madar-gt).
- [ ] Generate thumbs for the 6 new templates (
ode scripts/generate-thumbs.mjs --force or targeted) and confirm public/thumbs/*.
- [ ] Update PROJECT_MEMORY.md final notes after previews/thumbs complete.
- [ ] Commit/push intended files only (templates + registry/script + previews/thumbs/manifest + memory/tasks). Do not commit owner-dirty/unrelated files.
- Exact next step: after jamra preview finishes, run previews for lumea-rose, sakba, gissah-kuwait, madar-gt; then generate thumbs for all 6; then commit/push intended files.

## 2026-12-31 - remove low-quality game templates (owner request)
- [x] Removed 29 cui-game-* templates from server/src/site-factory/cuiTemplates.ts and their price entries from server/src/site-factory/defaults.ts.
- [x] Deleted tracked render source dirs server/src/site-factory/render/cui-game-* (29), preview assets public/previews/cui-game-* (29), thumbs public/thumbs/cui-game-*.webp (29), and removed manifest entries.
- [x] Verified: server 	sc --noEmit pass; 
pm run build pass (505 templates / 6906 files).
- [x] Committed/pushed intended files only.

## 2027-01-02 - migrate production database Render -> Neon
- [x] Fresh full Render backup saved to `C:\Users\PC\Desktop\aos-db-backups\aos-db-backup-2027-01-02.json` (and Dec 31 backup copied there too).
- [x] Migrated all 35 tables / 875 rows into Neon `neondb` (`aos` project, `production` branch); inspected schema match and verified counts.
- [x] Switched Render `DATABASE_URL` to Neon pooled connection and deployed; verified production reads Neon.
- [x] Added Render env `KEEP_ALIVE=off` (deployed) so Neon free compute can scale to zero instead of burning the 100 CU-hrs/month quota.
- [ ] Monitor Neon compute usage; if an always-warm site is required with no cold starts, move DB to a free host without a compute-hour cap (e.g. Supabase free) or upgrade Neon.
- [ ] Optional cleanup: let Render `aos-db` expire on 2027-01-21 (fallback no longer needed once Neon is confirmed stable).
- Exact next step: watch https://console.neon.tech Compute usage over the next days; if it approaches the 100 CU-hrs monthly cap, migrate to Supabase/another free Postgres.

## 2027-01-02 - iris perfume bottle and book archive mobile fixes
- `iris-perfum-turn`: added a transparent bottle sprite (`assets/bottle.webp`) and a CSS fallback image; the fallback shows only when WebGL is unavailable (`body.nogl`), with a shader-ready timeout added so slow mobile WebGL does not hang the intro forever.
- `book-archive`: removed the CDN/importmap Three.js dependency; vendored `three.module.min.js` + `three.core.min.js` under `assets/` and switched the import to `./assets/three.module.min.js`; converted the 12 heavy cover PNGs (~13 MB) to WebP (~1.1 MB total); updated `COVERS` to the WebP paths.
- Both templates were rebuilt with `npx vite build`; new assets appear under `dist/templates/<slug>/assets/`.
- Verification planned: load both templates on mobile emulation (WebGL and no-WebGL for iris) to confirm the bottle sprite and book row appear.
- Exact next step: run mobile-emulation checks for `iris-perfum-turn` (with and without WebGL) and `book-archive`, then commit/push the intended source asset changes.

## 2027-01-02 - customer account dashboard (done)
- [x] Added customer dashboard sections: Overview (profile + loyalty + subscription), Orders, Addresses, Security.
- [x] Profile: edit name/phone via PATCH /api/auth/profile (email remains read-only).
- [x] Security: change password via existing POST /api/auth/change-password (UI wired), logout-all devices via POST /api/auth/logout-all, permanent account deletion via DELETE /api/auth/account with password + DELETE confirmation.
- [x] Addresses: CRUD + default address via /api/auth/addresses endpoints (list/create/update/delete/set default).
- [x] Account deletion is permanent for login/profile/addresses; previous orders are detached from the user (business record kept) and related account data (reviews/subscription/AI usage/saved calculations/flags) removed.
- [x] Verification: server 
px tsc --noEmit pass; 
px vite build pass.
- [ ] Manual smoke on production after deploy: register/login -> change password -> add address -> logout-all -> delete account.
- Exact next step: deploy and smoke-test the customer dashboard flows on production.
