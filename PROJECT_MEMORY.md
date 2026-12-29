# PROJECT MEMORY

> Compact state file (updated 2026-12-19). Full history is archived at
> `docs/archive/PROJECT_MEMORY_full_2026-12-17.md` (sessions 2026-10-28 to 2026-12-16).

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
- 2026-12-19: Ascend SaaS template from getlayers.ai added to website-factory gallery. Entries added to `server/src/site-factory/defaults.ts` (TEMPLATES array, lines 1147-1158) and `server/src/site-factory/demo.ts` (DEMO.saas.ascend via addDemoIdentities, services + products). ACCENTS mapping updated. Template will appear at `/templates/ascend` when dev server runs.
- 2026-12-19: Ascend جعل الأول بمحتوى AOS Tech (commit 8eba090) + إصلاح بناء Vercel (قوس مكرر defaults.ts, a5e2d0b). أضيفت 5 قوالب 3D جديدة (nova, mercury, voltrix, aeris, prism) كملفات demo ثابتة + static-demo renderer + thumbnails + CSP cdn.jsdelivr.net؛ وضعت القوالب الجديدة الخمسة في الأول (5ce79d4/fb44a95). تدقيق محلي: 0 أخطاء console للصفحات الخمس، tsc server/build pass.
- 2026-12-19: one-time safe catalog copy enrichment added (`server/src/services/productEnrichment.ts`, hooked in `server/src/seed.ts` with marker `aos_product_enrichment_v1`). It fills only placeholder/empty desc/shortDesc/specs/seoKeywords/brand from product names (no invented specs), skips hidden products (528/529/532 untouched) and preserves rich 8 (3,7,8,9,11,12,13,14), stock/prices/images/names/IDs/categories. Preview on live snapshot: 455 total, 444 changed, 3 hidden unchanged. Added `/login` prerendered SEO route (`vite.config.ts`), Vercel rewrite to `/login/index.html`, footer login link, sitemap `/login` entry; FAQPage JSON-LD stripped from login shell. Server tsc has no errors in changed files; root `vite build` passes. Not deployed/pushed yet in this session.

- 2026-12-19: 6 قوالب AOS 3D جديدة مضافة للمعرض (aos-devices-orbit, aos-circuit-city, aos-delivery-globe, aos-neural, aos-paper-to-pixels, aos-workshop-diorama) مع شارة 3D وربط static-demo/demo/defaults؛ إصلاحات حركة/إضاءة لقوالب Voltrix/Prism/Nova؛ تحسين دقة 09-11 (fly-through/layers + تبديل AR/FR مبسط في neural، paper-to-pixels بمراحل ورق/مسح/سحابة، workshop diorama بتلميح/نقر ينتقل للخدمة). build + فحص console بدون أخطاء. commits: 952c3b6, f33ab4b (+ رفع دقة لاحق).
- 2026-12-19: تم توليد ملفات الأمواج المصغّرة (thumbs) للقوالب AOS الجديدة (aos-devices-orbit, aos-circuit-city, aos-delivery-globe, aos-neural, aos-paper-to-pixels, aos-workshop-diorama) عبر scripts/generate-thumbs.mjs؛ 6 ملفات جديدة في public/thumbs بسعة 800px، وقالب aos-workshop-diorama استُبدلت صورته بمقارنة الصورة المطلوبة 'Modern Blue-Lit Office Showroom.png' (800x362 webp).
- ملاحظة: لم يُعاد البناء المحلي لأن prebuild يعيد كتابة public/sitemap.xml (ملف ممنوع).

## Session notes (2026-12-22) - SlickPay live activation
- SlickPay KYC approved (KYC History: 21 Dec 2026, Approved); bank account linked (Algérie Poste CCP ****9322). Production key verified on `https://prodapi.slick-pay.com/api/v2` (dev API rejects it with 401).
- Live checkout blockers fixed in code: SlickPay rejects `{invoice_id}` placeholders in `url` (422), so order/site/subscription return URLs are now plain and the return endpoints fall back to stored `order.paymentStatus` / `siteRequest.paymentRef` / `subscriptionPayment.providerRef`; `webhook_url` sent on every invoice; webhook also activates subscription payments and sends order/site confirmations; `slickpayPaidStatus` accepts `completed=1`, `pay_status=1`, and French paid statuses; `spFetch` retries the live API when the sandbox API returns 401 (so live keys work while Render `SLICKPAY_MODE` is still `sandbox`).
- `SLICKPAY_MODE=live` set in Render on 2026-12-22; `/api/slickpay/config` returns `{slickpay:true,mode:"live"}`. Real 100+ DZD live payment still to be run by the owner.
- Follow-up: Render deploys were failing because root Vite build hit a syntax error in `src/app/components/site-factory/factoryUtils.ts` (extra `},` in PAYMENT_OPTIONS) plus missing `slickpay` in `FactoryConfig`/`Draft` types from the SlickPay commit. Fixed; root `npx vite build` and server `npx tsc --noEmit` pass (root tsc only retains pre-existing `src/lib/capture-error.ts` errors).

## Session notes (2026-12-22) - production API outage and database switch
- Root cause of the outage (AI tools + subscription plans + site-factory config returning errors/timeouts): the Render API was stuck in a restart loop because the Neon project `aos` hit its Free-plan monthly compute quota (`100 CU-hrs`, used `110.13`). Neon suspended the compute; every boot failed at `prisma db push` with `P1001` / Neon `53000`, so Render never opened a port.
- Recovery: created a free Render Postgres `aos-db` (Oregon, PostgreSQL 18, free plan, expires 2027-01-21) in the same Render workspace; set the service `DATABASE_URL` to its internal URL, `SLICKPAY_MODE=live`, and a production `CORS_ORIGIN` (aos-tech.store + www + aostech.vercel.app). Deploy succeeded; `/api/health`, `/api/subscription/plans`, `/api/slickpay/config` and `/api/ai/generate` verified.
- Data caveat: historical orders/users/subscriptions/site requests and the 452-product catalogue remain in the old Neon project (`square-fog-05548554`, branch `br-solitary-frost-b5msz7o7`) and are retained but unreachable until the Free quota resets on 2027-01-01 (or the Neon org is upgraded). New Render DB has the seeded admin, settings and 106 site-factory templates, but no historical rows and no product catalogue. Recovery notes (including old/new connection strings) are kept outside git in `C:\Users\PC\AppData\Local\Temp\opencode\aos-db-recovery-notes.txt`.
- Next: after 2027-01-01 (or a Neon upgrade) export the old Neon data and merge it into the current Render DB; meanwhile new orders/users/site requests accumulate on Render Postgres. Also decide whether to upgrade the Render DB before it expires on 2027-01-21 or move to another managed Postgres.

## Session notes (2026-12-22) - login Turnstile speed / reliability
- Customer-login captcha was slow because the Cloudflare Turnstile script only started loading when the email field was focused, and the widget only mounted after focus. A failed load also left the failed script tag in the DOM, so retries waited forever with no visible error (widget never appeared).
- Fix: preload Turnstile on LoginPage mount, preconnect/dns-prefetch `challenges.cloudflare.com` in `index.html`, keep login/2FA widgets mounted immediately, and rewrite `TurnstileWidget` loader with timeout, failed-tag cleanup, token clearing on reset/unmount, visible loading status, and retry UI on error. No server/CSP change needed (production CSP already allows `challenges.cloudflare.com`).
- Verified live on `/login` after Vercel deploy (`b030898`, `aebb69e`): script starts on mount without focus, widget renders and obtains a valid token, no CSP/console errors.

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

## Pending decisions
1. Product content enrichment: owner to choose source and first 20-30 products; needs margin/cost data.
2. Mobile/tablet product-order page redesign: blocked on four reference screenshots.
3. Missing 17 products resolved: owner confirmed they are customers' data, not store products; do not restore.
4. Security remediations from the 2026-12-01 audit: completed 2026-12-19 (audits 0, JSON-LD/WhatsApp/CSP/migrations fixed); deployment/live verification pending.

## Verification notes
- `npx vite build` passes.
- `npx tsc --noEmit` fails only on pre-existing `src/lib/capture-error.ts` errors.
- Server `npx tsc --noEmit` and `npm run build` pass.

## Session notes (2026-12-20)
- Animated scrolling previews for template gallery cards completed: `scripts/generate-previews.mjs` (Playwright wheel-scroll recording + ffmpeg mp4/webm/poster/fullpage; hash skip; `--slug`/`--force`; fullpage captured in a separate non-recording context; preparePage bounded to 8s; mp4 fps=24 crf=32, webm VP9 crf=36; poster extraction no longer uses `-ss 0`), `TemplatePreviewMedia` wired into `TemplateCard` (poster at rest; hover/touch lazy video play, max 2 concurrent, poster/fullpage fallbacks, reduced-motion respected), npm scripts `previews`/`previews:one` in package.json (uncommitted per owner instruction), README documented.
- All 104 template slugs now have `/previews/<slug>/poster.webp` and `fullpage.webp` (thumb copies for templates without generated videos); store/restaurant previews regenerated (mp4 < 1.5 MB, webm < 1.5 MB).
- 2026-12-21: bulk visibility made single-click reliable: new atomic server endpoint `POST /api/data/products/visibility-all` sets `hidden` on the whole catalogue inside a locked transaction and returns the updated catalogue (no browser snapshot / shrink-guard dependency; frontend falls back to the old save path only on 404). Admin button now updates local catalogue from server response. Live catalog verified 455 total / 455 hidden / 0 visible. (incl. Hide all): enriched catalogue JSON is ~1.07 MB, above the 1 MB `standardJson` parser limit, so every `/api/data/save` was rejected before reaching the route. Added a 6 MB `dataJson` parser for `/api/data` (keeps rawBody; route's own 5 MB cap still applies) and explicit 413/400 responses in `errorHandler` for `entity.too.large` / `entity.parse.failed`; verified with isolated express test (1.1 MB data → 200, other routes still 1 MB limit, 6.5 MB → 413).: one click sets `hidden` on every product with a single catalog save (count unchanged, so the shrink guard is not triggered), confirmation dialog, visible-count in header, toggles to "Show all" when all hidden. Commit `8d7f769`.
- 3D category filter added with icons; all 12 3D slugs mapped (icon `Box`); template card icons complete for all 104 slugs.
- 3D demo pages (12 `*-demo.html`) got reveal patches: threshold/rootMargin lowered + immediate reveal on load/scroll/resize.
- `CATEGORY_LABELS` in `templateCategories.ts` had literal `?` placeholders (encoding corruption); restored readable Arabic (incl. `سياحة وعقارية` for the property/travel category) and fixed corrupted fr labels. Category mapping verified: `3d` = exactly the 12 3D slugs; fashion/clothes slugs fall under `trade`; travel/real-estate slugs under `property`.

## Session notes (2026-12-21) - Portale template
- Built standalone Portale 3D template in `portale/` (Vite + React 19 + TS + GSAP 3.15/ScrollTrigger): `src/main.tsx`, `src/styles/{tokens,global}.css`, `src/lib/{quad,loadImages}.ts`, `src/components/{Page,Portal,Preloader,HeroCopy,Ready,Nav,Words,Cursor}.tsx` + CSS modules; Geist 300/400/500; exact card geometry via `quadToMatrix3d`; preloader/intro, light plane, scroll portal transition, second-screen card reveal, nav theme swap, desktop cursor; reduced-motion and image-failure fallbacks; no console errors, no horizontal scroll, unprefixed `backdrop-filter` only. `portale/scripts/bundle-demo.mjs` inlines `dist` CSS/JS into single-file `server/src/site-factory/render/portale-demo.html` (`npm run build:demo`).
- Gallery wiring: `portale` added to `static-demo.ts` (`SLUG_TO_FILE`), `demo.ts` (`CUSTOM_DEMO_SLUGS`, `ACCENTS`), `defaults.ts` (`TEMPLATES` sortOrder 12, category `saas`, accent `#99b6d2`, ar/fr/en copy), `templateCategories.ts` (`THREE_D_SLUGS` -> display category `3d`), `FactoryShared.tsx` (`TEMPLATE_ICONS` `Box`); `vercel.json` `/templates/(.*)` CSP `connect-src` allows `https://assets.uberdesigner.ai`; `scripts/generate-thumbs.mjs` and `generate-previews.mjs` wait for Portale unlock (`data-locked`) and `is3d`.
- Generated `public/thumbs/portale.webp` (800x500) and `public/previews/portale/{preview.mp4,preview.webm,poster.webp,fullpage.webp}` + manifest hash `19d0dcae05ac`. Verified via built `dist/templates/portale/` under production CSP: desktop 1440x900, mobile 375x667, same-origin iframe, fonts, intro/unlock, scroll portal and second screen; server/root tsc pass (root only pre-existing `src/lib/capture-error.ts` errors).
- Production caveat: live catalogue currently 455/455 products hidden (use «إظهار الكل» in admin); 447/455 product images still dead APL URLs pending new-source re-import.

## Session notes (2026-12-21) - Slhtte liquid-ripple template
- Deliverable: `C:\Users\PC\Desktop\liquid-ripple-agency\liquid-ripple-agency.html` (single inline file, 321,907 bytes, crypto sha256 prefix `e9c93ca14c39ec30`), copied verbatim to `server/src/site-factory/render/slhtte-demo.html`. Embedded WOFF2 fonts (Inter Tight/Playfair Display/Archivo) kept inline; WebGL2 two-pass ripple with half-float FBO, grayscale `.2126/.7152/.0722` photo filter + shader, reduced-motion clean still, no-WebGL/context-loss photo fallback, entrance/sweep timings, links slide bar, pointer/touch ripples, responsive phone zigzag/tablet/landscape rules.
- Gallery wiring: `slhtte` added to `static-demo.ts` (`SLUG_TO_FILE`), `demo.ts` (`CUSTOM_DEMO_SLUGS`, `ACCENTS` `#e5e5e5/#8a8a8a`), `defaults.ts` (`TEMPLATES` category `agency`, sortOrder 13, neutral accent, ar/fr/en name + description), `templateCategories.ts` (`THREE_D_SLUGS` -> display category `3d`), `FactoryShared.tsx` (`TEMPLATE_ICONS` `Box`), `scripts/generate-previews.mjs` (`is3d` includes `slhtte`). CSP unchanged (data fonts + https images already allowed under `/templates/(.*)`).
- Audits: core 60/60, interaction/responsive 45/45, layout 287/287 across 19 viewports (no console errors, no horizontal scroll); built `dist/templates/slhtte/` matches source hash, 106 templates built; production-CSP verification 12/12 (direct 1440x900 DPR2 canvas 2880x1800, photos 1050x1406, fonts loaded, no CSP violations/errors; same-origin iframe 1440x900 ok). Generated `public/thumbs/slhtte.webp` (800x500 grayscale) and `public/previews/slhtte/{preview.mp4,preview.webm,poster.webp,fullpage.webp}` + manifest entry (hash `3b655348852b`, 1.2s, 16 preview entries). Server tsc clean; root tsc only pre-existing `src/lib/capture-error.ts`; `npx vite build` pass.
- Live verification (commit `9c25dbb`): `/templates/slhtte/` 200 (321,907 bytes) under production CSP with 0 console/CSP errors, 3 photos 1050x1406, 4 fonts loaded, WebGL2 canvas 2880x1800 at DPR2, photo rects `[24,156,396,504] [522,156,396,504] [1020,156,396,504]`, wordmark 634px, mobile 390x844 reduced-motion still clean; `/api/site-factory/public/config` lists 105 templates incl. `slhtte`; gallery shows 3D filter `14` and the Slhtte card with 3D badge + poster (`previews/slhtte/poster.webp` 200, video/webm/fullpage/manifest 200).

## Session notes (2026-12-21) - Oat & Ember single-file page
- Deliverable: `C:\Users\PC\Desktop\coffee-spiral-scroll\index.html` (single file, inline CSS + one ES module, Three.js 0.170 via importmap, fonts/GLBs embedded).
- Brief-alignment fixes: splash ring drops stay until splash end (`k` clamped, no `k>=1` cutoff); nav link hit targets ≥24px and bell/search buttons ≥24px at 1440×900/1024×768/390×844 (text, underline, icon and gap geometry preserved); removed extra `.outline` `letter-spacing:.005em`; small-tier Sign In side padding restored to brief base `30n`; orbit pulse `time` accumulates seconds only while section 2 is on screen (pauses when off).
- Audit: 63/63 (splash rAF ~1.9–2.1s with 34 flung ring drops on the last frame, film cache removed ~10.7s, keyed film, scroll→reel mapping, tags on only t∈(6.30,7.30) with 102,950 px screenshot diff, dive/circle clip radii, landing timeline 0.40/0.55/0.60/0.70/0.765/1.35/1.53s, rewind ×4.12, switch timing 600ms·√steps with swap at k .45, drag 40px ignored / 61px switches, click thirds, queueing, wheel never switches, resize 768×1024/390×844/1440×900, reduced motion end-to-end).
- Responsive/touch/text across 9 viewports: no horizontal scroll, no text <11px, all targets ≥24px; inline module script passes `node --check`; reload with scrollY>20 skips splash.
- Deployed to Vercel (first deploy auto-assigned production; explicit preview):
  https://coffee-spiral-scroll-36msiit0h-ayoubikhlefs-projects.vercel.app (also
  https://coffee-spiral-scroll-2klzfn6bd-ayoubikhlefs-projects.vercel.app).
- Remaining: 447/455 product images dead (APL), production catalogue hidden (use admin «إظهار الكل»).

---
Co-Authored-By: Claude Code <noreply@anthropic.com>

## Session notes (2026-12-23) - PageSpeed perf + stale catalog fix
- Shipped commit `66c6362` to `main` (Vercel production deployed; live assets `index-CoqfEHuL.js`, `vendor-DhrfNwJG.js`, `index-D-MzjJIM.css`).
- Stale products root cause: production `/api/products` returns `{"products":[]}` (catalogue hidden), but `loadProductsFromServer` / `Products.tsx` / Admin / AdminDashboard / AIAssistant / Wishlist fell back to bundled `defaultProducts` on an empty server list. The server list is now the source of truth including `[]`; bundled fallback is disabled on storefront/admin/assistant and the empty catalogue shows "المنتجات ستتوفر قريباً".
- PageSpeed work: WebP variants + resized JPG fallbacks for product/service images, removed render-blocking Google Fonts and preloaded self-hosted fonts, `NearViewport` lazy sections with reserved min-height and anchor-hash eager mounting, Turnstile script deferred until checkout nears viewport (login keeps immediate preload), WABubble/AIAssistant load after first intent, lazy Products/Wishlist, removal of lucide manual chunk, immediate maintenance render (no splash wait), `/assets/*` immutable + `/fonts/*` long cache in `vercel.json`.
- Local Lighthouse final: mobile Performance 0.88 (baseline 0.47), FCP 3.0s / LCP 3.0s simulated (observed LCP 252ms), TBT 100ms (baseline 1190ms), CLS 0.003, total 503 KiB (baseline 2622 KiB); desktop 0.97 (baseline 0.84), LCP 1.0s, TBT 0ms.
- Production Lighthouse (`https://aos-tech.store/`): mobile Performance 0.92 (FCP/LCP 2.3s, TBT 180ms, CLS 0), desktop 0.98 (FCP/LCP 0.5s, TBT 10ms, CLS 0.014).
- Verified locally and live on `https://aos-tech.store`: H1 immediate, products empty-state panel, zero stale product image requests, Services WebP images with width/height, no empty `src`, hash anchors land on lazy sections, no Turnstile requests on initial homepage, `/login` Turnstile loads immediately, no horizontal overflow.
- Remaining minor issue: pre-existing production console 403 from `/api/visits/track` first CSRF-priming request (retry logic); optional follow-up.
- Operational follow-ups unchanged: real 100+ DZD SlickPay live test; merge old Neon data after 2027-01-01; decide Render Postgres `aos-db` before it expires 2027-01-21.


## Session notes (2026-12-23) - 3D Site Factory: auto customer data/products
- Problem: 3D template requests/previews/ZIPs used the generic landing renderer (3D slugs not handled by `renderSite`), so customer 3D sites did not ship the real 3D demo HTML.
- Fix: `server/src/site-factory/render/static-demo.ts` now renders 3D sites as the real static demo HTML (`renderStaticSite`) with injected customer title/description/robots and `window.__AOS_SITE__` (siteName/contact/products/services/currency/lang). ZIP now includes `index.html` + `site-data.json` + `README.txt` (AR/EN edit instructions). `render/index.ts` routes 3D slugs to static demo; `service.getSiteZip` regenerates 3D ZIPs from current config.
- Wizard: `usesProducts()` now includes 3D slugs; `FactoryWizard` shows a 3D-specific note (products saved + reference in ZIP; images are reference unless template supports dynamic images).
- Per-template product/brand auto-mapping (tested, no JS errors, motion preserved): `maison-verrel-rail`, `orvel-fragrance-store`, `aperture-row-camera`, `kerbside-streetwear`, `perle-dress-rail`, `ember-wick-scents`, `oat-ember`, `vestra`, `virtualfit-tryon`, `aero-drift-sneaker` (model names), `lumen-wick-candle` (brand/logo), `seoul-street-menu` (menu items/prices/tabs).
- Remaining 3D demos received a safe branding/data hook (title/site name from `__AOS_SITE__` where possible); product arrays still need per-template mapping for full in-design replacement.
- Verification: server `npx tsc --noEmit` pass; Playwright smoke on rendered HTML pass for patched templates. Frontend `tsc --noEmit` still fails only on pre-existing `src/lib/capture-error.ts` Sentry/process errors.
- Local review: static rendered previews served at `http://localhost:7916/<slug>/` (generated in temp). Vite ran on `http://127.0.0.1:5173/`; local backend API dev had Prisma/DB env error.

## Session notes (2026-12-24) - Admin auto-confirmation toggle (products, services, websites)
- Added admin section "Auto Confirmation" (`AutoConfirmTab.tsx`, new Admin tab) with master switch, per-type switches (product orders / service bookings / website-factory requests), configurable delay (0-1440 min, default from `WHATSAPP_CONFIRM_DELAY_MINUTES` or 15), live provider status, pending counts and save/reset.
- Server: `server/src/services/autoConfirm.ts` stores settings in `Setting` key `aos_whatsapp_auto_confirm` (defaults: enabled, all types, 15 min to preserve prior behaviour). `confirmationScheduler.ts` now honours the toggle, per-type filters and delay; types switched back on only auto-confirm orders created from re-enable time (`since`) so old pending orders are not blasted. Admin-only API: `GET/PUT /api/whatsapp/admin/auto-confirm` (auth + role, zod validated, audit-logged). Manual WhatsApp button remains available when auto is off.
- Channel: automated confirmation is sent to the customer phone via WhatsApp using the configured Meta Cloud API (`provider: graph` in production); no voice-call/telephony provider is integrated.
- Verification: server `npx tsc --noEmit`, root `npx vite build` pass; mocked service/scheduler tests pass; Playwright UI test (desktop AR, mobile 390px, FR) passes with 0 console errors and no horizontal overflow (added `flex-wrap` to Admin header actions to fix pre-existing mobile overflow). Commit `5d53364` pushed; live verified Render endpoint returns 401 without auth, Vercel production serves `AutoConfirmTab` chunk.
- Follow-up: sign in as admin on production to confirm the tab visually and toggle; optionally test one real new order auto-confirm end-to-end; add per-order/auto-confirm send log UI if requested.

## Session notes (2026-12-24) - Voice-call feature removed, WhatsApp auto-confirm only
- Owner decision: keep **WhatsApp auto-confirm only** and drop automated phone calls (free forever voice calls to arbitrary Algerian mobiles are not feasible; iPhone 16 Pro Max cannot act as a GSM/DTMF gateway).
- Reverted commit `7e23f8b` in `6bfe23d` (Twilio voice service/webhook/admin test-call/UI/voice settings). Admin `AutoConfirmTab` is back to WhatsApp-only (master + 3 order-type switches + delay + pending counts); no Twilio env vars needed. Existing extra `WhatAppConfirmation.callSid/callStatus` columns (if created during the brief deploy) are harmless and no longer written/read.
- Re-verified: server `tsc` pass, root `vite build` pass, `auto-confirm-test.cjs` -> `ALL AUTO-CONFIRM TESTS PASSED`, Playwright `auto-confirm-ui-test.cjs` desktop AR/mobile 390px/FR -> `UI TEST PASSED` with 0 console errors and no overflow.

## Session notes (2026-12-24) - Volta Haus 3D showroom template
- Added `volta-haus` 3D template (provided `bakery-tour.html`) as a sellable Site Factory template: static demo `server/src/site-factory/render/volta-haus-demo.html`, slug registered in static-demo/demo/defaults/categories/icons, preview/thumb generation scripts, and CSP allows `images.higgs.ai`.
- Kept original design and motion; added branding hook that applies `window.__AOS_SITE__` site name to logo/loader/title for customer builds.
- Verification: server `tsc --noEmit` pass, root `vite build` pass (135 templates / 1147 files), thumb + preview assets generated for `volta-haus`.
- Follow-up: live gallery/card check after deploy; review customer branding replacement.
## Session notes (2026-12-24) - Batch import desktop templates
- Imported 14 static templates from C:\Users\PC\Desktop\قوالب into Site Factory as separate folders (no mixing): callie, gymlife, html5up-dimension, html5up-editorial, html5up-eventually, html5up-phantom, html5up-spectral, photolook, shionhouse, startbootstrap-agency, startbootstrap-grayscale, templatemo-572, templatemo-631, timezone.
- Each folder copied under server/src/site-factory/render/<slug>/; HTML files got a small window.__AOS_SITE__ branding hook (name/title/logo) only. Registered in static-demo.ts (SLUG_TO_DIR), demo.ts (ACCENTS/CUSTOM_DEMO_SLUGS), defaults.ts (TEMPLATES), FactoryShared.tsx icons.
- Verification: server 	sc --noEmit pass; ite build pass (150 templates / 2892 files); thumbs + previews generated for all 14; manifest contains all 14.
- Follow-up: owner review live gallery/previews after deploy; some templates have many inner pages/assets (expected for full static packs).

## Session notes (2026-12-26) - Booking/subscription payment methods Ultra redesign
- Added reusable `src/app/components/PaymentMethodsUltra.tsx` (3D rotating/drag card + reflection + method rows) based on the provided `PaymentMethodsUltra.jsx` design, adapted to the app's existing payment data/types.
- Applied it to `SubscriptionPage.tsx` payment methods (Chargily, PayPal, SlickPay, CCP, BaridiMob) and to `PaymentMethodSelector.tsx` used by `ServiceBooking.tsx` (COD, CIB, DZAPI, PayPal) as requested ("change the earlier ones to ultra too"). Preserved existing selection/checkout/manual-proof/disabled-fee/language behavior.
- Verification: `npx vite build` pass; Playwright (mocked API) confirmed subscription method selection/card update and booking selector selection enables submit, with no console/page errors. Needs push/deploy for production to reflect.

## Session notes (2026-12-26) - Customer site dashboard claim fix
- Problem: AOS customer site-owner dashboard link (`/api/site-admin/claim/<token>`) opened the confirmation page, but clicking "Open dashboard" returned 403 `{"error":"Invalid CSRF token","code":"csrf_invalid"}`. The claim POST is a plain HTML form with the single-use bearer token in the URL, so it has no `X-CSRF-Token` header.
- Fix: `server/src/middleware/csrf.ts` now matches exemptions against `req.originalUrl` (inside `app.use('/api', ...)` Express strips `/api` from `req.path`, which also made the old `/api/...` exemption list ineffective) and exempts `/api/site-admin/claim/*` (the token is the credential). Other CSRF-protected routes still require the header.
- Verification: server `tsc --noEmit` pass; isolated middleware check shows `POST /api/site-admin/claim/<token>` reaches next while `POST /api/site-admin/orders/123` still gets 403. Production test after Render deploy: `POST /api/site-admin/claim/<invalid>` should return 303 redirect to `/site-admin?error=invalid` instead of 403.
- Note: existing unused claim links remain valid; opening the link and pressing the button should now open `/site-admin`. Production verified after Render deployed `30cad11`: invalid claim POST returns 303 to `/site-admin?error=invalid`, and `/site-admin` renders the localized expired-link state.

## Session notes (2026-12-26) - Template prompt/download gated by SlickPay
- Added paid template digital assets on gallery preview: `Copy Prompt` + `Download Template File` buttons. Click -> SlickPay checkout; return/webhook unlocks token (stored in Setting, no DB migration) and auto-copies prompt or auto-downloads file on `/create-website`.
- Backend: `server/src/site-factory/templateAssets.ts`, routes in `server/src/routes/siteFactory.ts` (`/public/templates/:slug/checkout|download|prompt|unlock/:token|unlock-return`), SlickPay webhook handles `AOS Template <slug> <token> <action>` notes. Download supports static demo files/folders and demo-rendered templates (151 templates total).
- Default price 500 DZD (`site_factory_settings.templateAssetPrice`, JSON setting). Server tsc + vite build pass. Needs push/deploy and a real SlickPay test.

## Session notes (2026-12-26) - Fivefold template added to Site Factory gallery
- Added the Fivefold - Creative Process Studio site from `C:\Users\PC\Desktop\fivefold-project\fivefold` as a Site Factory template without changing its design/content (original desktop project untouched). Exported the TanStack Start SSR page to a static folder `server/src/site-factory/render/fivefold/` (`index.html`, `favicon.svg`, `assets/*`), rewriting root-absolute asset/favicon paths and the Vite preload base to relative paths and setting the router basepath at runtime for `/templates/fivefold/`. The export build copy removed `sideEffects: false` so the site's GSAP plugin registration block was not tree-shaken out.
- Registered slug `fivefold` in `static-demo.ts` (`SLUG_TO_DIR`), `demo.ts` (`CUSTOM_DEMO_SLUGS`, `ACCENTS` `#ffb300/#070203`), `defaults.ts` (`TEMPLATES`: category `agency`, accent `#ffb300`, sortOrder `-32` -> first card), `FactoryShared.tsx` (`TEMPLATE_ICONS: Globe`; also removed duplicate icon keys left by the earlier batch import so root tsc only reports the pre-existing `capture-error.ts` Sentry errors).
- Generated `public/thumbs/fivefold.webp`, `public/previews/fivefold/{preview.mp4,preview.webm,poster.webp,fullpage.webp}` and updated `public/previews/manifest.json`; added `fivefold` to `scripts/generate-previews.mjs` `is3d` canvas-wait list.
- Verification: server `npx tsc --noEmit` pass; root `npx vite build` pass (`151 templates, 2899 files`); root `npx tsc --noEmit` only pre-existing `src/lib/capture-error.ts` (`@sentry/nextjs`/`process`) errors; Playwright tests of the static export at `/templates/fivefold/` and Vite dev middleware both render the full page (title, canvas, scroll, 0 console/page errors, 0 failed requests); `scripts/audit-templates.mjs` includes fivefold (overflow 0, contrast 0, 151 templates).
- Deployed in `80a48c4`; live verification after Vercel/Render deploy: `/api/site-factory/public/config` returns 150 templates with `fivefold` first (`sortOrder -32`, category `agency`), `/templates/fivefold/` returns 200 and renders in Playwright with title, canvas and scroll, 0 console/page errors/failed requests, and `/thumbs/fivefold.webp` returns 200. No open issues.


## Session notes (2026-12-26) - Old template owner contact cleanup across all templates
- Scanned all template folders under `server/src/site-factory/render/` for old-owner content/contact leftovers.
- Replaced placeholder/personal emails/phones with AOS Tech Store contact (`contact@aos-tech.store`, `+213 674 11 32 90` / `+213674113290`) in affected HTML templates: aeris/nova/prism/voltrix demo placeholders, callie contact phone, fivefold footer mailto + meta author, gymlife example emails/phone, photolook dane@example.com/+1 215 555-0148, timezone placeholder phone/email, remaining templatemo text/alt/meta traces (kool-store/hexashop/liberty-market/ebook-landing), and Tooplate visible text/link.
- Did not rename template brand/demo identities or touch vendor library license files; only owner/contact/credit leftovers were cleaned. Build passed (`vite build`). Pushed `b7d47c7`.
## Session notes (2026-12-26) - 13 TemplateMo templates added to top of Site Factory
- Imported 13 static TemplateMo templates from Desktop one-by-one (separate folders, no mixing): templatemo-588-ebook-landing, templatemo-611-maison-doree, templatemo-559-zay-shop, templatemo-571-hexashop, templatemo-574-mexant, templatemo-575-leadership-event, templatemo-577-liberty-market, templatemo-428-kool-store, templatemo-599-noir-fashion, templatemo-582-tale-seo-agency, templatemo-587-tiya-golf-club, templatemo-593-personal-shape, templatemo-591-villa-agency.
- Each copied to server/src/site-factory/render/<slug>/ (inner content root) with the standard __AOS_SITE__ branding hook injected into all HTML files. Original desktop folders were not modified.
- Registered in static-demo.ts, demo.ts (ACCENTS/CUSTOM_DEMO_SLUGS), defaults.ts with sortOrders -45..-33 so they appear above Fivefold (-32), and FactoryShared.tsx icons.
- Verification: server tsc --noEmit pass; vite build pass (164 templates, 3454 files); thumbs and preview videos/webm/poster/fullpage generated for all 13 (all ok). Dist templates exist for all 13.
- Follow-up branding cleanup (user request): removed old template-owner credits/links (`TemplateMo`/templatemo.com), replaced placeholder contact emails/phones and obvious placeholder social links with AOS Tech Store contact (`contact@aos-tech.store`, `+213674113290`) across the 13 templates; kept template layout/content intact. Demo renderer also injects AOS `__AOS_SITE__` + title/meta branding. Pushed `bb44d12`, `e977775`, `5f7f8ec`.
- Still to confirm on live `/site-factory` after deploy that the 13 appear first with working previews.
## Session notes (2026-12-26) - Per-template pricing + preview dialog crash fix
- Per-template template asset price: added `templateAssetPrice` (default 500) and `templateAssetPrices` (slug -> price map) to `FactorySettings` (`server/src/site-factory/defaults.ts`, `service.ts` get/save/sanitize/publicSettings), per-slug lookup in `templateAssets.getTemplateAssetPrice(slug?)`, checkout route now passes the slug so the unlock amount uses the per-template price (fallback to global).
- Admin (Site Factory > Templates): per-template price input (DZD) + save-price action; settings are loaded when the Templates view is open.
- Public template gallery/wizard: prices flow via `TemplateGallery` -> `TemplatePreviewDialog` (price badge next to the "Get prompt and template file" section, above Copy Prompt / Download Template File).
- Fixed crash when selecting a template: `TemplatePreviewDialog` was missing the `templateAssetPrice`/`templateAssetPrices` prop declarations (render threw `templateAssetPrices is not defined`). Committed `125cc99`, then `01ac5d0` (prop fix). Build + server tsc pass (only pre-existing root tsc error in `src/lib/capture-error.ts`).

## Session notes (2026-12-27) - 4 mohbuild.com static templates imported at top of Site Factory
- Imported desktop templates into isolated `server/src/site-factory/render/` folders: `mohbuild-orbit` (portfolio, WebGL orbit + project grid/dialog), `sabq-running` (Arabic running shoes/apparel store with cart, favorites, search, shoe guide, pace calculator), `finlo-ar-glass` (Arabic warm glass finance dashboard; only `dist/` copied, source docs excluded), `nabd` (bilingual AR/EN cardiology center with services, doctors, FAQ, demo booking dialog, heartbeat audio).
- Finlo paths fixed to relative (`styles.css`, `app.js`, `assets/...`, `index.html`) so it works under `/templates/finlo-ar-glass/`; standard `__AOS_SITE__` hook injected before `</body>` in all 4 `index.html`.
- Rebranded visible template owner/demo names to AOS Tech Store: MohBuild, سَبْق/سَبق (incl. shoe product names and search label), فينلو/Finlo (incl. assistant label, export filename, localStorage key, demo email domain), نبض/Nabd (title, kicker, brand, alt/aria strings, booking/title strings); catalog names in `defaults.ts` also use AOS Tech Store. Original desktop folders untouched. Diff vs originals confirms no animation/keyframes/interaction code changed — only brand strings, HTML hook, and finlo asset URLs.
- Registered in `static-demo.ts` (`SLUG_TO_DIR`), `demo.ts` (`ACCENTS` + `CUSTOM_DEMO_SLUGS`), `defaults.ts` (`sortOrder`: mohbuild-orbit -49, sabq-running -48, finlo-ar-glass -47, nabd -46 → top of list above TemplateMo -45..-33 and Fivefold -32), `FactoryShared.tsx` icons (Box, ShoppingBag, Wallet, BadgeCheck).
- Generated thumbs + preview videos/posters/fullpages + manifest entries for all 4 slugs.
- Verification: server `npx tsc --noEmit` pass; root `npx vite build` pass (`168 templates, 3525 files`); Playwright checks: all 4 render with brand AOS Tech Store and no old brand text, 0 page/console errors; orbit canvas animates over time + project dialog opens; sabq hero slider changes slides on next + cart button exists; finlo light-theme toggle works; nabd language toggle and heartbeat button present.
- Open follow-up: confirm on live `/site-factory` after Render/Vercel deploy that the 4 appear first with working previews; existing notes from 2026-12-26 pricing/crash fix were also committed in this batch.

## Session notes (2026-12-27) - mohbuild-orbit projects replaced with AOS Tech Store projects
- User requested removing the original template owner portfolio projects (azm-racing/naseem/etc.) from `mohbuild-orbit`, replacing them with all of AOS Tech Store own projects, and making the circular wall of screens rotate continuously.
- `mohbuild-orbit/app.js`: new categories `الكل/تجارة/تقنية/خدمات/إبداع` and 16 projects mapped to AOS templates: aos-circuit-city, aos-delivery-globe, aos-neural, nova, prism, store, n07-parka-3d-dashboard, aos-devices-orbit, aeris, restaurant, voltrix, portale, mercury, fivefold, aos-paper-to-pixels, aos-workshop-diorama. Each card opens the project dialog as before.
- `mohbuild-orbit/screens/`: deleted 16 old owner screenshots, captured 16 new 1440x810 WebP screenshots from `dist/templates/<slug>/` (Playwright + ffmpeg libwebp).
- `mohbuild-orbit/orbit.js`: added `autoSpin` accumulating `delta*0.00016` rad/ms in `tick()` and added into each panel spin angle; render loop keeps requesting frames while `!reduced.matches && pos<.99`, so the ring slowly orbits by itself in the scene while scroll-driven fly-in, pointer parallax, hover/click, and reduced-motion behavior remain. No changes to template geometry or CSS animations.
- Regenerated `public/thumbs/mohbuild-orbit.webp` and `public/previews/mohbuild-orbit/*` + manifest hash. Verification: build pass (168 templates); Playwright: autoRotates=true, 16 tiles, 5 filters, filter shows 3, dialog opens `AOS Store`, images load, no page errors.

## Session notes (2026-12-27) - Cache busting fixes for stale template content
- Cause of user still seeing old projects: origin/CDN/browser caches for `/templates/(.*)` (`public, max-age=3600/14400, s-maxage=86400`) served old `app.js`/screenshots; preview media URLs `/previews/<slug>/...` and `/thumbs/<slug>.webp` were also unversioned and cached.
- `mohbuild-orbit/index.html` now loads `style.css?v=5`, `app.js?v=5`, `orbit.js?v=5`; `app.js` screenshots use `screens/<slug>.webp?v=5`.
- New `previewManifest.ts` exposes `loadPreviewManifest()`/`getPreviewVersion(slug)` from `/previews/manifest.json`; `TemplatePreviewMedia` appends `?v=<hash>` to poster/fullpage/preview mp4/webm + static thumb; `TemplatePreviewDialog` appends `?v=<hash>` to iframe/open demo URL and keys iframe by slug+version; `FactoryWizard` preview link also versioned.
- `vercel.json` `/templates/(.*)` Cache-Control changed to `public, max-age=0, s-maxage=60, stale-while-revalidate=300, must-revalidate`.
- Verification: server `npx tsc --noEmit` pass; `npx vite build` pass (168 templates, 3525 files); dist orbit test shows versioned assets, 16 AOS projects, autoRotates true, dialog opens. Users may need one hard refresh (Ctrl+Shift+R) to drop already-cached HTML from the previous long-cache response.

## Session notes (2026-12-27) - Admin panel glass restyle (reference glass-admin-dashboard)
- User asked to restyle the admin panel (`#hqpanel` / `Admin.tsx`) to the reference glass-admin-dashboard look and motion without changing admin content or functionality.
- New `src/app/components/AdminGlass.tsx` + `src/app/components/admin-glass.css` (scoped under `.ag-root`): Aurora palette (base `#070a18`, lights `#5b4bff/#13b8d6/#d9468f`, accent `#8c7dff/#3dd6f0/#ff6fb1/#ffc25c`), three aurora light blobs repositioned per nav group with GSAP, dot grain, frosted glass sidebar (brand `icon-128.webp` + AOS Tech Store + Admin tag, nav search filter with Ctrl/Cmd+K, 18 tabs grouped Overview/Store/Content/System, liquid-glass active blob with `power2.in` stretch + `elastic.out(1,0.72)` settle, profile card with avatar/initials + logout), sticky top header (per-tab title/subtitle in ar/fr/en with GSAP entrance, sync status chip, Export CSV, Refresh, Clear all, Logout), GSAP opening sheet (sidebar x, header y, title y, stats stagger, pane scale/opacity) and tab-change animation, count-up stat tiles (`CountUp`/`GlassStat`, 5 tiles unchanged), offline-render pane without backdrop-filter/transform so existing tab fixed modals stay viewport-anchored (GSAP clearProps after entrance). Mobile `<1024px`: sidebar becomes off-canvas drawer with scrim inside `.ag-shell` stacking context.
- `Admin.tsx`: added `AdminTab` type, `tabMeta`/`navItems` (18 items, ar/fr/en), `statCards` raw values + accent vars, `handleTabChange` (resets order/product/service filter to all); wrapped existing 18 `<Suspense>` tab branches unchanged inside `<AdminGlassShell>` + `.ag-stats` + `.ag-pane`; kept login gate, realtime/sync, handlers and lazy loading untouched. Old horizontal tab pill row removed (navigation now in sidebar).
- Tailwind token remap scoped to `.ag-root` (`--primary`, `--ring`, `--color-white`, slate 700/800/900, slate 300/400/500, `--muted-foreground`) so existing tab components pick up glass palette without markup edits; `--color-slate-950` intentionally left dark for primary-button text.
- Verification: `npx vite build` pass; root `tsc --noEmit` retains only pre-existing `src/lib/capture-error.ts` errors (no Admin/AdminGlass errors). Playwright preview (dist, mocked offline API + localStorage admin user): AR RTL, FR LTR, EN all render with correct titles/nav; search filter works; mobile 390px drawer opens above scrim and navigates; reduced-motion shows content with nav working; unauthenticated view still shows the existing login gate; sidebar fits all 18 items at 1440x900; 0 page errors.
- Note: `package.json`/`package-lock.json` remain uncommitted per owner instruction (gsap already in HEAD dependencies). Only admin files + memory docs committed this session.

## Session notes (2026-12-27) - mohbuild-orbit gallery: all site templates, no duplicates with the rotating circle
- User clarified: the rotating circle must keep the strong projects only (3D and non-3D), and no template may be repeated between the circle and the bottom gallery list.
- `mohbuild-orbit/app.js`: the bottom gallery now loads all site templates from `/api/site-factory/public/config` and excludes the 16 wall projects (already shown in the rotating circle), so no template is repeated between the circle and the gallery.
- Filter buttons now use the site gallery category buckets (10 Arabic labels) via mappings copied from `src/app/components/site-factory/templateCategories.ts`; the 3D bucket is derived from the same `THREE_D_SLUGS` list.
- `mohbuild-orbit/index.html` asset versions bumped to `?v=6` (style.css/app.js); `style.css` fixed grid/mobile overflow (min-width, max-width, object-fit) and long card titles (ellipsis).
- Added `public/thumbs/oat-ember.webp` (was missing) so its card image resolves; dialog for it falls back to the thumb because its poster is still missing.
- Verified: build pass; Playwright: 16 wall projects + 151 grid tiles (live 163 minus 12 shared), no duplicate names, all tile thumbnails return 200, orbit screenshots differ over time, mobile 390px has no horizontal overflow, oat-ember dialog uses the thumb.
- Confirm on live after deploy that the circle and gallery show each template exactly once.

## Session notes (2026-12-27) - github-profile-studio skill installed + minimal profile output
- Installed skill `github-profile-studio` from `abdelali-01/github-profile-studio` (also linked for Claude Code).
- Created working folder `github-profile/` with `work/facts.md` (name `AOS Tech Store`, email `ayoubikhlef112@gmail.com`, image path, site link corrected to `https://aos-tech.store/`).
- Created minimal profile output: `github-profile/repo/README.md` + `github-profile/repo/assets/cover.jpg` (the provided image as cover).
- Committed/pushed the skill files and profile output.
- Added sketch output: `github-profile/work/sketches/cover.svg` (single SVG embedding the cover image) plus `ideas.json` and the `svgkit.py`/`make_cover.py` generators.

## Session notes (2026-12-27) - International card payments (Paddle)
- Owner asked to add an international card payment gateway for digital subscriptions (outside Algeria). Lemon Squeezy integration was added and pushed (`4636744`), but Lemon Squeezy is closed to new signups so it could not be activated.
- Paddle Billing was added as the alternative and pushed (`262b028`): `server/src/services/paddle.ts` (checkout/webhook verification via Paddle API + signature), `server/src/routes/subscription.ts` (`/paddle/checkout`, `/paddle/return`, `/paddle/webhook`), CSRF exemption for Paddle webhook, frontend method `paddle` in `SubscriptionPage.tsx`/`api.ts`, env examples updated.
- Paddle (live) was configured via browser: webhook destination `https://aos-tech.store/api/subscription/paddle/webhook` (active, `transaction.completed`), product `AOS Tech Store Subscription` (`pro_01mavz47qey5wx9z35ffkjhy14`) with USD prices monthly $9.99 (`pri_01mavz47xvm6nbs7zgr985z6jf`), quarterly $24.99 (`pri_01mavz484v3x8x75j97v854ahn`), yearly $79.99 (`pri_01mavz48bpcpdw6h0jsqr5wtqa`).
- Render env vars were added (`PADDLE_ENV=live`, `PADDLE_API_KEY`, `PADDLE_WEBHOOK_SECRET`, `PADDLE_PRICE_MONTHLY/QUARTERLY/YEARLY`) and a deploy was triggered ("Updated environment variables for this web service. Triggering a deploy.").
- Caveats: several extra Paddle API keys were created during browser setup (can be revoked in Paddle dashboard). No real end-to-end Paddle payment test was run. Paddle account/business verification may still be required by Paddle before live payments fully settle.

## Session notes (2026-12-28) - copy-any-ui import (351 templates)
- Imported all 351 copy-any-ui designs as AOS Tech Store templates: 46 landing pages, 13 pricing, 40 dashboards, 31 games, 60 heroes, 161 sections.
- Generated server/src/site-factory/cuiTemplates.ts (CUI_TEMPLATES + CUI_TEMPLATE_DETAILS) and registered them in defaults.ts, demo.ts, static-demo.ts, 	emplateCategories.ts; prompt/download support via rich per-template prompts and standalone ZIPs (index.html, styles.css, app.js, fonts.css, pictures/, README.txt, LICENSE.txt, vendor/runtime.production.min.js).
- All template HTML now references ./vendor/runtime.production.min.js; the shared React 19 runtime is exposed virtually under vendor/ for CUI templates, so previews and downloads are self-contained; public/templates-shared was removed.
- Variable-font axes (wdth/opsz/custom axes) are loaded via axis-aware Google Fonts CSS2 URLs; html,body{overflow-x:clip} was added; cui-team-shapes no longer overflows.
- CUI thumbnails/posters generated (public/thumbs/cui-*.webp, public/previews/cui-*/poster.webp, manifest entries with staticOnly:true); TemplatePreviewMedia honors staticOnly to skip video/fullpage probes.
- Verification: server tsc clean; root vite build pass (519 templates, 6977 files); Playwright runtime audit 351/351 OK, 0 broken images, no overflow; extracted ZIP runs standalone; dist preview loads relative vendor.
- Template asset prices (DZD) set per kind in DEFAULT_FACTORY_SETTINGS.templateAssetPrices (521 slugs) and surfaced via getTemplateAssetPrice/getFactorySettings fallback: sections/heroes 1000-1500, landing/pricing 2000-3000, dashboards 3000-5000, games 4000-6000, complex/showcase or >=20 files 5000-6500. DB per-slug override still wins.
- Font URL recheck (2026-12-28): sampled "bad" axis URLs (Abril Fatface/Rye/DM Mono/Doto/Bodoni Moda/variable cases) all return HTTP 200 with @font-face from Google Fonts; the earlier "123 bad" flag was a static-analysis false positive (over-broad weight ranges on static fonts are accepted by Google). No regeneration applied to avoid risk.
- Known issues: root tsc still fails only pre-existing src/lib/capture-error.ts; Paddle/SlickPay live payment tests and GitHub profile page creation are still open; Neon data merge after 2027-01-01.

## Session notes (2026-12-29) - audit of recent changes + fixes
- Fixed SlickPay order return redirects that pointed to nonexistent `/merci` (404 live): paid/pending order returns now go to `/?slickpay=success|pending&kind=order&ref=...#checkout`, where OrderForm shows the toast and strips the query.
- Added SiteFactoryPage handling for `/create-website?slickpay=...` return: shows a localized success/pending/failed notice with reference, cleans the URL, and no longer accidentally opens tracking with an empty contact.
- Fixed subscription checkout: `slickpay` no longer falls into the manual-payment reuse branch that returned `mode:'manual'` instructions; added `slickpay`/`lemonsqueezy`/`paddle` to the SubscriptionPage warning gate.
- Fixed Paddle/Lemon Squeezy webhook raw-body capture: `/api/subscription` uses `factoryJson`, which now keeps `req.rawBody` (previously signatures could not verify).
- Hardened `slickpayPaidStatus` status matching via accent-stripping normalization (French `payé/payée/réussi/validé` variants).
- Fixed template preview glow overflow: `.button-40::after` no longer uses blur/perspective transform (which inflated dialog scrollWidth 918->1076 and button 428->605); replaced with radial-gradient + scaleY(.6). Verified local Playwright dialog 918/918 and button 428/428 at 1440x900.
- Login light-card: added dark readable overrides for emerald/red/rose/sky/amber text states (Turnstile error/retry, resend link, error alert).
- CSRF noise: frontend `request()`/`requestBlob()` now prime the CSRF cookie via safe `/health` GET before the first unsafe request, avoiding the first-POST 403 console error (pending live verification after deploy).
- Turnstile check: live `/login` password step fails to load `brunhild.challenges.cloudflare.com` on this test machine (resolves AAAA-only; Chromium network error), showing the localized load-failed/retry UI; code unchanged and previously verified live on 2026-12-22. Not a code regression.
- Paddle note: live flag is true, but `createPaddleCheckout` passes no custom checkout URL/return URL and there is no Paddle.js landing page in the repo; requires the Paddle dashboard default payment link page with Paddle.js (and no real payment tested yet). Keep as owner verification item.
- Checks: server `npx tsc --noEmit` pass; root `vite build` pass (519 templates / 6977 files); root `tsc --noEmit` only pre-existing `src/lib/capture-error.ts` (`@sentry/nextjs`, `process`).
- Live verification after deploy (`88e9164d`, Vercel bundle `index-BZCfiOGB.js`): fresh home visit has 0 console/HTTP errors; live template preview dialog scrollWidth 918/918 and button 428/428 with 2 glow buttons; `/create-website?slickpay=success&...` shows localized notice, cleans URL, no tracking validation error; `/subscription` no warning banner; Render `/api/slickpay/return?kind=order&ref=TEST-NO-ORDER` now returns 303 -> `/?slickpay=pending&kind=order&ref=...#checkout` instead of `/merci`.

## Session notes (2026-12-29 later) - login Cloudflare visibility + header icon cleanup
- Root cause of "Cloudflare doesn't appear": the email-first login refactor wrapped `<TurnstileWidget>` in `loginStep === 'password'`, so the widget was absent from the initial login screen. It is now mounted for the whole login form (visible immediately on email step, persists into password step), with `theme: 'light'` and `appearance: 'always'` to match the white card and stay visible.
- Removed decorative inline icons from header nav and mobile menu links (Gem, Wand2, Sparkles, LogIn inline) per owner screenshot; removed unused imports; kept functional icons (actions/cart/theme/call).
- Local verification: root vite build pass; Playwright `/login` email step shows security-check widget container/text; header links have 0 inline svg icons.
- Turnstile DNS note remains environment-related on this machine (brunhild AAAA-only); live post-deploy check pending.
- Live post-deploy (`b763b969`, Vercel bundle `index-BnXIb9DJ.js`): `/login` initial email step now mounts the Turnstile widget (visible loading/error state on this test machine because of the local brunhild DNS issue), and live header nav links have 0 inline icons.
