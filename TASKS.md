# TASKS

## Google Search Console + SEO - 2026-12-13

- [x] Confirmed the `sc-domain:aos-tech.store` property exists and is verified via the HTML meta tag.
- [x] Diagnosed the sitemap's 9 "Invalid URL" errors: relative `<image:loc>` values; fixed `scripts/generate-sitemap.mjs` to absolutize them.
- [x] Resubmitted the sitemap: Google re-read it the same day and reports **Success**, 459 pages, 0 errors.
- [x] Gave `/create-website` its own prerendered shell (canonical, title, description, OG/Twitter, no-JS fallback) and updated the Vercel rewrite; verified on production.
- [x] Confirmed indexed: `/`, `/create-website`, `/ai-tools`, `/subscription`, `/security-checklist` and 2 product pages.
- [x] Requested indexing for `/`, `/premium-services` and `/ai-tools/calculator`.
- [x] Rechecked the Pages report on 2026-12-14: 36 pages indexed (up from 4); 23 crawled-but-not-indexed, 8 discovered, 3 redirects, 1 alternate canonical.
- [x] Diagnosed the rejection: 441/452 products have no real description or specs; only 11 products have content.
- [x] Requested indexing for the 6 content-rich products not yet indexed (IDs 7, 11, 12, 13, 116, 119); the next request hit an "Oops" error, likely the daily quota.
- [ ] Decide how to enrich product content: owner-approved AI drafts, supplier copy, or another source.
- [ ] Optionally noindex products with no description/specs until they are filled, to protect crawl budget.
- [ ] Optional: allow `static.cloudflareinsights.com` in the CSP so the Cloudflare Web Analytics beacon is not blocked.
- Exact next step: get the owner's decision on enriching product descriptions, then resume the mobile/tablet product-order page redesign.

## Maintenance page - 2026-12-13

- [x] Rebuilt the light maintenance page from the Nicepage reference with Lato/Roboto/Montserrat/Open Sans and English copy with Arabic underneath.
- [x] Kept an original SVG illustration in the reference style and wired the newsletter form.
- [x] Verified 1440/390/360, `npx vite build` passed, commit `388d962` pushed and the production bundle/page rendered with maintenance mocked on.
- [ ] If requested, enable maintenance mode briefly from the admin panel to confirm the live page, then disable it.
- [ ] Resume the mobile/tablet product-order page redesign using the four reference screenshots on the Desktop.
- [ ] Ask whether to restore the 17 missing products (IDs `742-757`, `759`).
- Exact next step: start the mobile/tablet product-order page redesign (fixed purchase bar and order page), then ask about the missing products.

## Package cards + card icon cleanup - 2026-12-12

- [x] Removed the white icon/media panel from `BrutalistCard` (front and back) and deleted the default hexagon SVG.
- [x] Removed the `icon` prop and updated `SubscriptionPage`, `AiToolsPage` and `DigitalServices` call sites/imports.
- [x] Card content fills the card; the action button is pinned to the bottom; features no longer collapse.
- [x] Mobile feature list no longer capped at 64px, so the full package card is visible on phones.
- [x] Verified factory step 4, subscription and digital-service cards at mobile and desktop widths in light and dark themes.
- [x] Root Vite build passed; commit `dc791d4` pushed.
- [ ] Verify the live Vercel deployment serves the new CSS/JS and the factory package step shows complete cards.
- Exact next step: open `/create-website`, complete steps 1-3, and confirm step 4 shows every feature and the "اختر الباقة" button without clipping.

## Product deletion fix - 2026-12-12

- [x] Added atomic `POST /api/data/products/delete` with auth, row lock and cache invalidation.
- [x] Made admin deletion wait for the server, show a spinner, and keep the product when the request fails.
- [x] Added catalogue revision tracking (mirrored in localStorage) so a slow server pull or another admin tab cannot restore a just-deleted product.
- [x] Admin add/edit/copy/visibility now wait for the server and roll back on failure; saves use a 45s timeout for Render cold starts.
- [x] Admin pulls bypass the CDN, and public cache responses vary on `Authorization`.
- [x] Server build and root Vite build passed; commit `d4583f9` pushed.
- [x] Verified Render exposes the new delete route (`401` without a token, not `404`) and the Vercel bundle/chunk contain the new code.
- [ ] With an admin session, delete a product, reload, run a catalogue refresh, and confirm it stays deleted.
- Exact next step: after Render finishes deploying, open the admin products tab, delete one test product, refresh the page and the catalogue, then confirm the product is still gone.

## Scaling hardening - 2026-12-10 (completed)

- [x] Added stale-while-revalidate caching, public CDN headers, ETag revalidation, optional `Idempotency-Key`, durable `BackgroundJob` queue, DB scheduler locks, circuit breakers/timeouts, bounded metrics with `X-Request-Id`, readiness/details/metrics endpoints, extra indexes and graceful shutdown.
- [x] Wrapped order notifications in the queue with direct-send fallback and applied `fetchWithResilience` to Telegram, Discord, Resend, PayPal, WhatsApp, Turnstile and Chargily.
- [x] Commit `c68bf4e`, pushed and deployed to Render; production verified: `/api/ready` 200, `/api/products` 474 with `max-age=0, s-maxage=60`, Vercel edge MISS -> HIT, `If-None-Match` 304, `/api/metrics` and `/api/health/details` 404 without a token.
- [x] Restored 18 CSV product groups that were missing (456 -> 474), verified 0 duplicate image groups, 0 products without image, `APL-564` still deleted.
- [x] Added a catalog shrink guard to `POST /api/data/save`: suspicious drops (>5 and >2%) return 409 unless `confirmShrink: true`.
- [ ] Refresh the admin tab before any future catalog save; never save a tab opened before a direct DB import.
- Exact next step: after deploy, verify a normal admin product edit still saves and that a stale smaller snapshot is rejected with 409.

## Security audit - 2026-12-01 (completed, fixes pending)

- [x] Reviewed privileged API authorization, authentication/session boundaries, webhooks, generated-site rendering, deployment settings and common tracked-secret patterns.
- [x] Ran current npm production-dependency audits: root has 1 critical advisory (`cross-spawn` 7.0.6 through `@vercel/functions`); server has 10 high and 1 moderate advisory, including exposed Socket.IO `engine.io` 6.6.11.
- [x] Confirmed server build passes. Root typecheck remains blocked by the pre-existing unused `src/lib/capture-error.ts` dependencies.
- [ ] Remediate package advisories and regenerate both lockfiles; prioritize `engine.io` >= 6.6.12 and the Vercel toolchain.
- [ ] Remove the WhatsApp decision-link fallback signing key; refuse to generate or validate links unless a configured secret exists.
- [ ] Escape `<` in product-page JSON-LD serialization and replace `prisma db push --accept-data-loss` with reviewed production migrations.
- Exact next step: implement these four remediations, then rerun both npm audits, server build and root typecheck.

## Completed ✅
- [x] Memory system initialized (PROJECT_MEMORY.md, MEMORY.md, CLAUDE.md)
- [x] Core configuration files inspected:
  - package.json - Dependencies and scripts
  - vite.config.ts - Vite/Radix build config
  - tsconfig.json - TypeScript settings with Sentry exclusions
  - server/src/index.ts - Express server stack with security middleware
  - server/prisma/schema.prisma - Database models (verified earlier)
- [x] API routes structure documented (18 route files mapped)
- [x] Security documentation reviewed:
  - .sentry-docs.md - Sentry integration notes
  - SENTRY_SETUP.md - Complete Sentry setup guide
- [x] PROJECT_MEMORY.md updated with comprehensive project documentation
- [x] README.md reviewed - Project name, description, and tech stack confirmed
- [x] Environment variables documented (.env.example)

## In Progress 🔄
- (None — production verification is complete.)

## Pending ⏳
- Review render.yaml / vercel.json deployment configurations (if exist)
- Read SECURITY_AUDIT_REPORT.md if present in project
- Verify sentry.config.ts configuration
- Inspect any additional documentation files in root directory
- Optional: per-route meta description for `/premium-services`; switch `AI_MODEL` to Sonnet if desired

## Completed This Session
- ✅ Project structure fully mapped and documented
- ✅ Technology stack verified:
  - Frontend: Vite 6, React 18.3, TypeScript 5.6, Tailwind CSS 4.1
  - Backend: Express.js, Prisma ORM, PostgreSQL (SQLite in README mentions)
  - AI: RAG pipeline with Transformers.js, Socket.io real-time chat
  - UI: Radix UI primitives, shadcn/ui components, lucide-react icons
- ✅ API routes fully documented with rate limiting and security notes
- ✅ Security features cataloged (Helmet, CORS, rate limiting, HPP, mojibake fixer)
- ✅ Render deployment optimization strategies identified (keep-alive, sleep mode workaround)
- ✅ Memory system populated with verified project information

## Session Summary
Project inspection complete. All major configuration files and API routes have been inspected and documented in PROJECT_MEMORY.md. The AyoubWorkTechStore is an IT equipment e-commerce platform with AI-powered website factory builder, deployed on Render/Vercel with Sentry error monitoring.

## Session 2026-11-17/18 — AI providers + Premium Services
- ✅ Checkout payment method selection (COD/CIB/DZAPI/PayPal) + percentage fix — `683f260`
- ✅ AI Studio works with no key via free provider — `2fd82cc`
- ✅ Gemini key created and added to Render; `/api/ai/status` → `available:true, keyless:false`
- ✅ Slow/failed Gemini falls back automatically — `9a6718c`; 8 s "still working" hint — `a7a1c2f`
- ✅ OpenRouter/Claude provider + fallback chain — `232868f`; `OPENROUTER_API_KEY` added to Render env and deploy triggered
- ✅ Real OpenRouter call tested directly: 200 in 3.2 s, `anthropic/claude-haiku-5.5`, cost $0.0001843
- ✅ `/premium-services` rebuilt as a real Vite route, margins hidden, 15 services, pricing tiers, `/#booking` CTA — `3b4b588`
- ✅ Old Next.js page deleted (it never rendered on Vite) — `48035e1`
- ✅ Vercel rewrites + `no-store` headers for `/premium-services` and `/Premium-services`; sitemap now has 11 URLs
- ✅ `npm run typecheck` and `npm run build` pass; local QA confirmed h1, 15 cards, 4 sections, RTL, prices, expandable tiers, no margin leak
- ✅ Production `/premium-services` verified: 200, 15 cards, 4 sections, RTL, ar/fr/en, no console errors, no mobile overflow
- ✅ Footer quick link + AI banner link to the page (it was previously unreachable from the site) — `ac643c9`
- ✅ Language switch refreshes `document.title` without a reload; `#premium-list` anchor scrolls and no longer looks like a 404 — `6e5df6d`, `bcee2f5`
- ✅ OpenRouter usage on production generation rose `0.0001843 → 0.0004173` USD (3.6 s), proving Render uses Claude
- ✅ Temporary Render API key `aos-openrouter-setup` revoked (401 confirmed) and local copy deleted
- ✅ Phone shown left-to-right in Arabic (header/footer/contact/FAQ/about/announcement) — `0bd08f1`
- ✅ Premium Services link added to the desktop header next to Contact/order tracking and to the mobile menu; header widened at 2xl
- ✅ Removed the hero badge «خدمات مكتبية وإعلام آلي» per user request — `3ad3520`; production verified
- ✅ Announcement bar: free delivery over 8000 DZD and delivery in 69 wilayas; aligned badges, testimonials, SEO and delivery defaults — `af655b9`; production verified
- ⚠️ OpenRouter is on a $5 lifetime limit; monitor usage before moving heavy traffic to it

## Session 2026-11-18 - 12 seller AI tools (`/ai-tools`)
- ? `AI_TOOLS` expanded 3 -> 15 with per-tool field whitelists and prompts; image input for `ad-image-review` (`image_url`), prompt cap 5000 chars
- ? Route `POST /api/ai/generate`: `z.enum(AI_TOOLS)`, field max 1200, max 12 fields, optional `image` <= 1 000 000 chars
- ? `/ai-tools` page: 12 tools in 3 stages, one free trial per tool (`aos_ai_tools_trials_v1`), saved result, copy + download, ad-image compression
- ? Entry points: desktop header (xl), mobile menu, footer, AI services banner; Vercel rewrites + sitemap (12 URLs) - `d6e44f2`
- ? Bug fixed: CSP blocked `blob:` image URLs, the upload silently failed. Now `FileReader` + `data:` download link - `68362be`
- ? Bug fixed: FR/EN header overflowed at 1024-1440 px. Desktop nav/actions moved to `xl`, digital link + phone number text to `2xl` - `c09dbb0`
- ? Contrast: dark-mode `text-primary` labels 2.5:1 -> `text-sky-700 dark:text-sky-300`; Lighthouse a11y 0.96, best-practices 1.0, SEO 1.0 - `f8abdc0`
- ? Production verified: 12 cards, 3 sections, RTL, ar/fr/en, real Claude answers for 4 tools, vision review works, validation errors correct, no console errors, no horizontal overflow, trial persists after reload, sitemap + header/footer/banner links live
- ?? `aiLimiter` = 12 requests / 10 min / IP (exactly the number of tools); consider raising to ~20 for retries
- ?? OpenRouter is on a $5 lifetime limit; monitor usage before heavy traffic

## Session 2026-11-18 - profit calculators (`/ai-tools/calculator`)
- ? `/ai-tools/calculator` added as a Vite route (rewrites for the CamelCase path and `/calculators`, `no-store`, sitemap, footer link, banner on `/ai-tools`) - `3f28f85`
- ? Five client-side calculators: product profit, pricing, order cost, ad ceiling, monthly goal. Reference inputs return 2,303 DZD net per delivered order, 47 % margin, 659 DZD ad per delivered order
- ? Save results requires sign-in (`aos_calc_saved_v1_<userId>`, max 20, restore + delete); signed-out visitors get "sign up free / I have an account" which opens `LoginPage`
- ? Verified locally: typecheck + build pass, five tabs compute, live update on edit, login overlay opens, FR/EN no overflow, `/ai-tools` keeps its 12 cards
- ?? Saved results are per-browser only until the account area gets a server API

## Session 2026-11-18 - AI subscriptions and paywall
- ✅ Prisma models `Subscription`, `SubscriptionPayment`, `AiUsage`, `SavedCalculation` (+ `User` relations); Render `prisma db push` handles them at boot
- ✅ `services/subscription.ts`: plans 1 900 / 4 900 / 17 900 DZD, activation + extension, guest 1/tool/IP/30 days, account 1 preview total, Chargily v2 checkout, HMAC-SHA256 webhook, manual CCP/BaridiMob instructions
- ✅ `routes/subscription.ts` + `routes/calculator.ts` + `optionalAuth` + `rawBody`; `aiLimiter` 30 / 10 min, `checkoutLimiter` 20 / 15 min
- ✅ `/subscription` page (plans, Chargily / CCP / BaridiMob, receipt upload, account + history, retry state), Vercel rewrites + no-store, sitemap, footer link
- ✅ `/ai-tools` paywall: guest -> `LoginPage`, account -> `/subscription`, last-preview CTA, `/subscription/me` entitlement badge
- ✅ Calculator results moved to the server (max 20) with one-time localStorage migration and offline fallback
- ✅ Admin "AI Subscriptions" tab: pending/paid payments, receipts, activate/reject, grant by email, cancel
- ✅ `CHARGILY_SECRET_KEY`, `CHARGILY_MODE`, `CHARGILY_WEBHOOK_SECRET`, `AI_IP_SALT` documented in `server/.env.example`
- ✅ Verified locally: frontend + server typecheck, `npm run build`, plans/checkout/guest paywall screenshots via mock API; production registration is enabled (400 on empty body, not 503)
- ✅ Deployed (`5305de3`) and verified on production: `/subscription` 200 (3 plans, RTL, no console errors), `/api/subscription/plans` 200 (`chargily:false`), `/api/subscription/me` 401 for guests, `/api/calculator/results` 401, unsigned Chargily webhook 401, sitemap has `/subscription`; checkout opens with CCP/BaridiMob and sends guests to login
- ✅ Receipt `proof` is limited to `data:image/(jpeg|jpg|png|webp);base64` so the admin receipts table cannot open a `data:text/html` page

## Session 2026-11-18 - subscription gate proven end-to-end (production)
- ? Temporary verified customer + disposable inbox used to walk the whole gate: guest 200 -> 403, signed-in preview 200 -> 402, manual CCP request + receipt, activation, unlimited 200 with `subscribed:true`
- ? Receipt validation confirmed on production: image data URL accepted, `data:text/html` rejected 400
- ? Bug fixed: guest trials were keyed by the rotating Cloudflare/Vercel edge IP. Now an httpOnly `aos_guest` cookie, real client IP headers as fallback, and the first cookie-less answer seeds the IP bucket - `b3f5d10`, `9434706`
- ? Tools page shows "مشترك" and an active-subscription banner/manage link instead of the trial/upgrade copy - `3494213`
- ? Customer token gets 401 on admin payments; Chargily returns `chargily_not_configured` without keys; calculator save/list/delete verified
- ? All 40 QA accounts/payments deleted (cleanup returned 40 then 0); temporary endpoints removed
- ? Admin panel verified in the browser with a temporary 2FA admin: "AI Subscriptions" tab, Activate (payment paid, quarterly subscription active until 2027-02-18, customer unlimited), Grant by email, Reject, Paid filter
- ? Bug fixed: receipt link opened an empty tab because Chrome blocks top-level data: URLs; it now opens an image dialog (close by button, backdrop or Escape) - `d023ed1`

## Session 2026-11-18 - defensive review of a recon attempt
- ? Only Vercel edge exposed; `.env`, `.git/config`, `vercel.json` all 404; no secrets in the JS bundle; strict CORS allowlist on the Render API; `boot-guard.js` is only an asset-reload helper
- ? Google Forms formResponse is a secondary order sheet; real orders still go through the rate-limited server API

## Session 2026-12-06 - generative AI product ad video

- ? New server pipeline: `POST /api/video/scenario` -> `POST /api/video/upload` -> `POST /api/video/jobs` -> poll -> `GET /api/video/jobs/:id/content` -> `POST /api/video/speech` -> client mix (`composeAiAdVideo`)
- ? New `server/src/services/videoProvider.ts`: OpenRouter async video job (POST `/api/v1/videos`, poll `polling_url`, download `unsigned_urls[0]`), image upload storage, msedge-tts speech
- ? New `server/src/routes/video.ts` mounted at `/api/video` (rate limited `videoLimiter` 12/h); AI trial/subscription gates reused for scenario + job spend
- ? New AI prompt in `aiProvider.ts`: `generateAdScenario` writes HOOK + SCENE n + CTA blocks (Visual/Voiceover/On-screen text) + CAPTION/HASHTAGS; vision-only provider filter when image present
- ? Client `generateAiAdVideo` in AiToolsPage: scenario -> upload -> job -> poll -> tts -> compose -> `videoExport` (MP4 + AAC)
- ? Client `composeAiAdVideo` in productVideo.ts: WebCodecs video encode + mp4-muxer audio aac + OfflineAudioContext TTS render; fallback to silent AI video
- ? Canvas product-video studio kept as free fallback (manual copy + export)
- ? Server + frontend typecheck, server tsc, frontend production build all pass (only pre-existing `capture-error.ts` errors remain)
- ? Pending: set Render env `VIDEO_MODEL`, `VIDEO_RESOLUTION`, `VIDEO_ASPECT_RATIO`, `VIDEO_TTS_ENABLED`, `VIDEO_TTS_VOICE`, `PUBLIC_MEDIA_BASE`; run ONE controlled live generation; deploy (`git push origin main`) and verify production
- ? OpenRouter is on a $5 lifetime limit; monitor usage before heavy traffic to it
- ? Dead Railway API (`Application not found`) removed from both CSPs and the admin live-feed fallback; live feed now uses the verified Render Socket.IO endpoint - `aeee887`

## Session 2026-11-19 - edge block + IP attribution fix
- ? curl/PowerShell recon triggered the Vercel Security Checkpoint (403 HTML challenge on every `/api/*`, including `/api/health`); browser fetches returned the real 200/401/403 responses
- ? Public API 200, protected API 401 (missing and garbage token), unknown routes 404, `OPTIONS` 200 `Allow: GET,HEAD`, `PUT`/`DELETE` 404
- ? No secrets in `aos_site_settings`/`aos_site_content` or the 663 KB JS bundle; source maps 403; helmet headers present on API responses
- ? Fixed auto-block attribution: `clientIp()` now uses `resolveClientIp`, and `sensitive_path` probes no longer auto-block, so a scanner cannot block a shared Cloudflare edge - `2179f82`
- ? Temporary IP probe verified the fix, then was removed - `0d4eddb` (now 404)

## Session 2026-11-19 - visitor counter
- ? `SiteVisit` model + `/api/visits/track` and `/stats`; one row per browser/day, salted cookie hash, no raw IP - `0d399e3`
- ? Footer badge (total + today, AR/FR/EN, DNT-aware) and admin overview rows
- ? Verified live: first visit `{visitors:1,today:1}`, repeat with/without cookie stayed 1, footer rendered "1 زائر · اليوم 1"
- ? Older limiters now use `resolveClientIp` too, so one visitor cannot exhaust a limit for the whole shared edge (register was 5/hour per edge) - `2136f04`
- ? `BACKUP_ENCRYPTION_KEY` (64 hex), `AI_IP_SALT` (64 hex) and `BACKUP_AUTO=true` set on Render; deploy `8f27d23`
- ? Boot logs: `[Backup] Next automatic backup at 2026-11-20T03:00:00.000Z` and a 40,538-byte catch-up backup written under `/opt/render/project/src/server/backups/`
- ? nmap shows only 80/443 on the Vercel edge, valid Let's Encrypt TLS, HTTPS redirect, 403 Security Checkpoint for non-browser clients; nothing to fix
- ?? Download the first backup and keep it off-server; Render's free disk is ephemeral
- ?? Optional: set `VISIT_BASE_COUNT` on Render for a historical starting total
- ?? Optional: `BACKUP_GITHUB_REPO` + `BACKUP_GITHUB_TOKEN` for off-server daily backups

## Session 2026-11-19 — 13th AI tool: complete landing-page generator
- ✅ Requirement delivered: the seller uploads a product photo and gets a **complete landing page** (live preview + ready `.html`), not just copy — `4c2a70b`.
- ✅ `landing-page` added to the server tool registry/fields/validation with a 15-section prompt; prompt tightened for short formal Arabic, no invented facts, no repeated words/doubled labels, no photo description — `c6e9fa9`, `6239c97`, `d531ed9`.
- ✅ Product photo stays in the browser (never sent to the AI provider) and is embedded in the exported HTML; no client-side API key, no raw provider errors.
- ✅ `src/app/utils/landingPage.ts`: tolerant parser for AR/FR/EN headings + escaped, responsive RTL/LTR page builder with SEO meta, hero, offer, FAQ, CTA, trust strip and raw-text fallback.
- ✅ Sandboxed `srcdoc` preview (no CSP change), `data:`-URL `.html` download, text tab/download, image-lost warning after reload.
- ✅ All "12 tools" copy updated to 13 (App, AI banner, footer, calculator, subscription, server plan, title).
- ✅ Frontend + server typecheck and build pass; backend accepts `landing-page` (`ai_missing_fields` confirms) and production generation returned 200 in 11.6 s.
- ✅ Production verification: 13 cards, upload + fields, full 10-section preview with embedded photo, 6 FAQs, WhatsApp links, exact price, no scripts/placeholders, downloaded HTML 184,510 chars, trial persisted after reload, no new console/CSP errors.
- ⚠️ The free landing-page trial was consumed in the test browser (use a different profile or sign in for the extra preview to re-test).

## Session 2026-11-19 — multiple 3D art directions for landing pages
- ✅ Added 5 distinct art directions + `auto`: `aos` (store identity), `noir` (black/gold), `aurora` (vivid), `editorial` (magazine), `neon` (futuristic) in `src/app/utils/landingThemes.ts` — `456798c`.
- ✅ Real Three.js hero scene (distorted glowing sphere, wireframe, rings, particles, product photo as a 3D card), pointer parallax, GSAP ScrollTrigger scroll animation, CSS 3D tilt/glass, reveal-on-scroll, reduced-motion/no-WebGL static fallback, DPR cap and pause when hidden — `456798c`.
- ✅ Exported HTML is self-contained except pinned jsDelivr scripts (three@0.160.0, gsap@3.12.5) and Google Fonts; no client-side API key and no provider errors.
- ✅ Dedicated sandboxed preview route `/landing-preview.html` with its own permissive CSP so 3D scripts run in preview without weakening the storefront CSP — `456798c`, `e460be8`.
- ✅ Style switcher in both the form and the result header; choice persists in the saved trial and download — `e460be8`.
- ✅ Local QA: five themes render differently, WebGL canvas confirmed, reduced-motion fallback confirmed. Production QA: CSP headers correct, THREE/GSAP load in preview, theme switch updates + persists, HTML download correct, no console errors.
- ⚠️ The owner's browser free trial is consumed; use a different profile or sign in for the extra preview to generate again.

## Session 2026-11-19 — mobile image upload fix
- ✅ Persistent inline `role="alert"` error under the upload box (replaces the transient toast as the only signal) and auto-scrolls into view on mobile — `0631e4f`, `4256726`.
- ✅ HEIC/HEIF from iPhones is decoded when the browser supports it; otherwise a clear message asks to save as JPG. Distinct messages for wrong type, empty file, >15 MB and over-large compressed output — `0631e4f`.
- ✅ Production mobile QA (390×844): invalid HEIC message stayed visible and centred in the viewport, valid JPG upload succeeded and cleared the error, no horizontal overflow.
- ✅ Second iOS fix: `compressImage` prefers `createImageBitmap(file)` over a multi-megabyte data URL, so large iPhone PNG screenshots no longer fail with "تعذر قراءة الصورة" — `e7dfa54`. Verified on production with a 1.4 MB PNG (compressed to ~350 k chars).

## Session 2026-11-19 — cinematic motion for site templates
- ✅ Removed the global "No motion" CSS override and card hover-kill rules in `server/src/site-factory/render/styles.ts`, re-enabling the existing kenburns/float/shine/gradient/reveal layer across all ~91 templates — `2537d67`.
- ✅ Added shared 3D hero layer (perspective, tilted hero card, translateZ image + trust card, rotating orbit ring, CSS-only floating orbs) and rAF pointer parallax in `server/src/site-factory/render/client.ts`; cards get subtle hover tilt — `2537d67`.
- ✅ Reduced-motion and mobile fallbacks kept; no new CDN dependency in generated sites.
- ✅ Verified locally (visual QA on `/templates/store/`) and in production: Vercel static preview CSS/JS contain the motion layer, Render auto-deploy of `2537d67` finished.
- ✅ Owner asked to remove motion from products: product/commerce cards are static again (no hover tilt/zoom, no reveal) while the hero 3D motion stays — `b9c8569`, deployed to both Vercel and Render.

Next session should focus on:
- If you want to try the landing-page tool again, use a fresh guest profile or sign in (the test browser already used its free trial)
- ✅ Backup key saved outside Render: `C:\Users\PC\AppData\Local\AOS-Secrets\BACKUP_ENCRYPTION_KEY.enc` (DPAPI, verified 64 hex chars, owner-only ACL), with `Get-AosBackupKey.ps1` + `README.md`; the plain Render `.env` export was deleted from Downloads
- Still download the encrypted backup file itself from the admin panel (or Render Shell) and keep it next to the key before the next Render redeploy
- Do future recon on staging or allowlist the scan IP in Vercel Project -> Firewall; never loop `curl` against production
- Set Chargily keys on Render (optional) and register `https://aos-tech.store/api/subscription/chargily/webhook`, or keep manual activation
- Fill the CCP/BaridiMob account fields in the site settings (the panel currently falls back to WhatsApp)
- Add the subscription/renewal card to the account area
- A prerender step so `/ai-tools`, `/ai-tools/calculator`, `/premium-services` and `/subscription` expose per-page titles/meta to crawlers
- Watch OpenRouter usage against the $5 lifetime limit and Render logs for 429s
- Optional: configure the GitHub backup destination so daily files leave the ephemeral disk



## Session 2026-11-21 — typography refresh + AI-tell cleanup
- Installed the requested skill repositories (supabase/agent-skills, vercel-labs/agent-skills, anthropics/skills, heydamir/unslop); the unslop main SKILL.md was restored into the global skill folder.
- Self-hosted IBM Plex Sans Arabic (400/500/600, AR + Latin subsets) and Bricolage Grotesque (variable Latin + Latin-ext) in public/fonts, with src/styles/fonts.css rewritten. theme.css now uses them for body and headings; existing layout, palette and motion are unchanged at the owner's request.
- Removed the visible "AI tells" without restructuring pages: gradient text, violet/fuchsia promo icon, multicolour CTA buttons, "New" badge, coloured glows/blobs, per-link rainbow nav, oversized tracking on labels, and gradient buttons. Hero, sections, cards, marquee and template motion stay as they were.
- Generated templates use the same two families via Google Fonts; shared template CSS keeps its existing palette and layout. Removed the inline onclick handlers from shell.ts (to-top) and offline.html (retry) so the strict CSP no longer reports inline-handler violations; client.ts binds the to-top button instead.
- Added CamelCase route aliases /Subscribe, /Abonnement and /Calculators to vercel.json.
- Added the subscription/renewal card to the account dashboard and per-route SEO HTML generation in vite.config.ts (4 pages).
- Verified: npm run typecheck and npm run build pass (92 templates, 1104 files). Local preview renders correctly in AR/FR and light/dark; the extra demo products seen in local QA come from the offline default catalog because the local API proxy cannot reach Render — production /api/products returns the real product list and was verified directly.

- Template product imagery made static at the owner's request: hero product shot, its floating badge and every catalogue/commerce card now have animation/transform/transition disabled; ambient hero motion (orbit, orbs, shine) is unchanged.


## Security documentation cleanup (2026-11-21)
- Removed the generated SECURITY_HARDENING.md and security-test.js: they contained inaccurate claims and a test script with broken result logic. Also removed start-dev.bat (called a dev:https script that no longer exists) and reverted unrequested dev/color edits from package.json and theme.css.
- Added SECURITY_NOTES.md with only protections verified in server/src/index.ts (Helmet CSP, proxy-aware IP resolution, per-endpoint rate limits, CORS allowlist, HPP), JWT/bcrypt/role guards, and the deliberate limitations. It does not claim a clean pentest.


## Session 2026-11-22 - hero heading + header login control
- Hero: widened the text column, made the headline fluid `clamp(3.5rem, 10vw, 7rem)` so it tracks the viewport, and removed the centering cap so the text aligns to the right edge. Layout, palette and motion are otherwise unchanged (commits f006b98, 3fd7cc9, d71118d, f30b78f).
- Header: added a "تسجيل الدخول" (LogIn icon + label) link directly beside "إنشاء المواقع" from 2xl up; below 2xl the existing icon slot opens the same #account login. From 2xl the nav labels are 16px (were 14px) with 8px side padding and no inter-link gap; the secondary "الخدمات الرقمية" link appears from 1600px and the phone-number label from 1700px, so every nav label stays on one line at 1562px (owner's window); the phone icon still calls.
- Services: all six card photos (office services + the three digitization cards) now share the same hover zoom; the three lower cards previously had static images.
- Welcome email: added `server/src/services/welcomeEmail.ts`, a branded RTL email sent when an account is created. Password sign-up receives one strong welcome + email-confirmation mail (subject "أهلاً {الاسم} — أكّد بريدك...") with the confirm button, account benefits, and live contact details; Google/GitHub sign-up receives the "حسابك جاهز" variant, sent without delaying the redirect. Contacts are read from `site_factory_settings` with AOS defaults. Previewed desktop/mobile; server tsc, root typecheck and build pass. Could not send a local test because `RESEND_API_KEY` is empty in server/.env — production uses the already-configured transactional channel.
- Next: after Render finishes deploying commit 7d72abf, open a real account on aos-tech.store with a reachable inbox and confirm the welcome mail lands in the inbox (not spam), the confirm button activates the account, and the OAuth sign-up variant arrives once.

## Session 2026-11-22 - VIBE CODING security checklist page
- Added a public page at `/security-checklist` in AR/FR/EN (RTL/LTR) with 20 original protection cards: sign-in + 2FA, API keys, database, HTTPS, password hashing, server-side validation, XSS/SQLi/CSRF, login limits, CORS/headers, cookies, reset links, uploads, server-side pricing/payments, debug mode, dependencies, exposed files, Git secrets, backups/WAF, alerts, and a staging pentest. Wording and prompts are original to AOS; no external checklist text or prompts were copied.
- Progress is stored in `localStorage` (`aos_security_checklist_v1`) with a progress bar, per-card "done" toggle, reset, copy-prompt buttons and a Markdown download (`aos-security-checklist-<lang>.md`). No backend or database change.
- Wired into `src/app/App.tsx` (route reader, lazy page, per-language `document.title`, 404 exclusion, header/announcement/footer rules), footer link, `vercel.json` rewrite + no-store header, `public/sitemap.xml` through `scripts/generate-sitemap.mjs`, and a fifth route-SEO shell in `vite.config.ts`.
- QA: typecheck and build pass; local preview verified toggle persistence, copy toast, reset, AR/FR/EN and no horizontal overflow; production returns 200 with the correct title/canonical, 20 cards and no console errors.
- Commits `6d21cac` + `afd1de2` (localized the download status markers); both pushed and deployed to Vercel, live URL returns 200. This page is educational only; the real audit gaps and the pending pentest are tracked in SECURITY_NOTES.md and the follow-ups below, not on the public page.

## Session 2026-11-22 - checklist shortcut in the create-website wizard
- Added a compact ShieldCheck shortcut directly above the template grid in step 1 of the create-website wizard (`src/app/components/site-factory/FactoryWizard.tsx`). Label: "VIBE CODING — الحماية" / "sécurité" / "security", with a one-line description and an RTL-aware arrow. It opens `/security-checklist` in a new tab so the in-progress order draft is preserved.
- Verified locally and in production: the shortcut sits above the 91 template cards, opens the checklist (20 cards), and causes no horizontal overflow or failed resources. `npm run typecheck` and `npm run build` pass.
- Commit `0199650`, pushed and deployed to Vercel.

## Session 2026-11-22 - copy all prompts
- Added a "نسخ الكل" / "Tout copier" / "Copy all" button beside the download button in the checklist hero (`SecurityChecklistPage.tsx`). It copies every one of the 20 prompts with its number and title, plus the final report prompt, in the current language; shows a dedicated success toast and a temporary "copied" state.
- Verified by pasting the clipboard into a page textarea: 4,981 characters, exactly 20 numbered prompts and the final report prompt. Live page shows the button and fires the toast. `npm run typecheck` and `npm run build` pass.
- Commit `a3e6e8e`, pushed and deployed to Vercel.

## Session 2026-11-22 - light-mode readability
- Owner reported faint writing in light mode. Root cause: light `--muted-foreground` was #64748b (faint at 12-14 px Arabic) and the checklist prompts used `text-foreground/80` at 12 px.
- Fix: light `--muted-foreground` darkened to #475569 in `src/styles/theme.css` (dark theme unchanged, all pages benefit); checklist prompts and the final-report block now use full `text-foreground` at 13 px, and the small badges/labels moved from 10 px to 11 px.
- Verified in production light mode: computed muted text #475569, prompt text #1e293b / 13 px, 20 cards, no opacity or filter issues. `npm run typecheck` and `npm run build` pass.
- Commit `efb7d18`, pushed and deployed to Vercel.

## Session 2026-11-22 - site-wide light-mode contrast
- Owner clarified the faint text was across the whole site. Audit found low-alpha utilities (`text-foreground/60|70|80`, `text-muted-foreground/50|60|80`) rendering as pale grey on white, mainly in the header nav, footer, account and cart.
- Added light-mode-only rules in `src/styles/theme.css` under `html:not(.dark)` so those utilities use the solid tokens (#1e293b / #475569). Dark mode and white-on-dark sections are untouched; one admin order-id span moved to `text-slate-500` so its dark panel keeps the original look.
- Verified in light mode on /, /premium-services, /ai-tools, /subscription, /create-website and /security-checklist: nav and footer links #1e293b, muted copy #475569. Dark mode toggle still works. typecheck/build pass.
- Commit `4f37b0f`, pushed and deployed to Vercel.

## Session 2026-11-22 - per-site owner dashboard
- Owner asked that a generated site come with its own working admin dashboard "like mine". Confirmed choices: dashboard hosted on aos-tech.store (not inside the static pages.dev build), managing orders/messages, products/prices and content/colours, accessed with a private link.
- Added `Site.adminTokenHash`, `adminLinkAt`, `adminSessionVersion` to the Prisma schema. Links are random 32-byte tokens, stored only as SHA-256 hashes; `rotateSiteAdminLink()` issues one and `consumeSiteAdminToken()` exchanges it once and rotates it, so the URL cannot be reused.
- New `server/src/routes/siteAdmin.ts` (mounted at `/api/site-admin`) + `middleware/siteAdmin.ts`: claim endpoint sets an HttpOnly/Secure/SameSite cookie with a 12-hour JWT using the dedicated `aos-site-admin` audience, scoped to that siteId. Every query filters by the session siteId. Endpoints: me/logout, orders list + status update, leads list, product CRUD, content/colour whitelist update with preview refresh, publish.
- Frontend `/site-admin` page (`SiteAdminPage.tsx`) with four tabs and a dedicated API client that never triggers the store's token refresh; AOS factory console got a "رابط اللوحة" button that issues/copies the link. Added Vercel rewrite/no-store header and robots.txt disallow. SECURITY_NOTES.md documents the model.
- Server `tsc`, root `typecheck` and `build` pass. Local DB env is empty, so the happy path could not be exercised locally; production smoke test pending after deploy/Render db push.
- Vercel free deployment storage hit 100% (10 GB). Removed two old unaliased production deployments; the active aliased deployment was left untouched.

## Session 2026-11-23 - QA pass on the owner dashboard
- Found and fixed a real flaw in the one-use sign-in link: the GET claim endpoint exchanged the token immediately, so WhatsApp/Telegram/email link previews (which fetch every URL) could burn the link before the owner clicked it. `GET /api/site-admin/claim/:token` now returns a small AR/FR/EN confirmation page (no token consumed, impact-only CSP, `no-referrer`, `noindex`), and the token is exchanged on the form's POST with a 303 redirect.
- `/site-admin` no longer renders the WhatsApp bubble and AI assistant, which used to float over the dashboard.
- The dashboard now calls `/me` first and only then fetches orders/leads/products/content, so an invalid or expired link produces one 401 instead of five.
- "Publish changes" is disabled until the request is `confirmed`/`published` (matching the server rule), with a localized explanation.
- Issuing a new dashboard link now asks for confirmation when a previous link exists, because rotation revokes it immediately.
- Verified live: no console errors on home/create-website/checklist; preview URLs now answer 301 → 404 instead of looping; API health 200. Server tsc, root typecheck and build pass.
- Still untested end-to-end: the success path of the claim link, because the local DB URL is empty and no production admin session is available.

## Session 2026-11-22 - package price bidi + preview redirect loop
- Owner reported package prices rendered reversed in the create-website wizard ("45 000" showed as "000 45") and the preview link failing with ERR_TOO_MANY_REDIRECTS.
- Root cause 1: space-grouped amounts in an RTL paragraph get visually reordered. `money()` in `factoryUtils.ts` now wraps the number in Unicode LRI/PDI isolates (`\u2066 ... \u2069`), keeping "45 000 د.ج" in reading order. Verified in a browser RTL snapshot: before/after strings compared.
- Root cause 2: Express (strict routing off) matched `/preview/:id/` with the `/preview/:id` redirect route, which redirected to the same URL forever. The route now detects a trailing slash and serves `index.html` directly; only the slash-less URL redirects once.
- Server `tsc`, root `typecheck` and `build` pass.

## Session 2026-11-23 - site-factory logo upload on phones (HEIC)
- Reproduced on a 390x844 mobile emulation of `/create-website`: chose the store template, opened step 2 and uploaded a real iPhone HEIC file to "شعار النشاط". The logo field showed the generic "تعذر تجهيز الصورة. جرّب صورة أخرى." while the decoder failed silently; JPEG upload worked.
- Root cause: the shared `compressImage()` read every File as a multi-megabyte `data:` URL and decoded it in an `<img>`; iOS/mobile browsers can fail that decode silently, and HEIC has no browser decoder outside Safari 17.
- Fix in `src/app/components/site-factory/factoryUtils.ts`: decode with `createImageBitmap(File)` first, keep the `<img src="data:">` fallback, and lazily load `heic-to/csp` (wasm2js, no CSP eval needed) to convert HEIC/HEIF to JPEG when native decoding fails. Compression no longer re-reads the original file and falls back from transparent WebP to PNG and then white JPEG instead of shrinking a logo to 90 px.
- `FactoryShared.tsx` now shows distinct localized errors (empty file, HEIC guidance to save as JPG / enable "Most Compatible", compression failure) and a "جارٍ تجهيز الصورة…" progress line. Logo/cover hints mention HEIC support.
- Local QA (390x844 emulated mobile): 640x480 HEIC -> WebP logo 3.2 KB + JPEG cover 14.7 KB; 1596x1064 HEIC -> 41 KB logo + 271 KB cover; 4000x3000 JPEG and transparent PNG also compress successfully; all outputs stay under logo/cover byte caps.
- Production QA (390x844 emulated iPhone, 2026-11-23): HEIC logo uploaded successfully in the live wizard via the lazy `heic-to` chunk (WebP data URL 54,747 chars, ~41 KB), no console errors and 0 failed network requests. A real order was submitted end to end: `WEB-20261123-7B16`, site id `cmwt6ypeq00389q5eqp6d3xj4`, preview `https://aos-tech.store/api/site-factory/preview/cmwt6ypeq00389q5eqp6d3xj4/` returned 200 with `assets/logo.webp` (41 KB, 512x341) and `assets/cover.jpg` (23 KB, 1600x1200) rendering correctly and the watermark present.
- Additional production QA: broken `.heic` shows the new localized guidance in EN ("Could not read this iPhone HEIC photo..."), then a valid PNG clears the error and shows the preview; no horizontal overflow at 390 px. Root `npm run build` passes; `npm run typecheck` still reports the pre-existing `@sentry/nextjs` / `process` errors in `src/lib/capture-error.ts` (unused file).
- Committed `d72099c` and deployed to Vercel production (`dpl_DLitCGsuq1kQs5eY9ZTjTeVLz9GP`, aliased to `https://aos-tech.store`). Two older unaliased production deployments removed to free Vercel storage.
- ⚠️ The QA order above is real data in the production DB (name "متجر اختبار الجودة", subdomain `qa-heic-20261123`). Remove/ignore it; no payment receipt was sent.

## Session 2026-11-24 - customer password reset showed "invalid link" after submitting
- Owner reported the customer reset flow ending on the API's "رابط إعادة التعيين غير صالح" page. Reproduced on production with a real disposable inbox and a 390x844 mobile emulation: the emailed link itself was correct (64-hex token) and opened the reset form, but clicking "حفظ كلمة المرور" turned the URL into `?password=...&confirmPassword=...` and landed on the invalid-link page.
- Root cause: Vercel's global `/api/*` CSP overrides the page's nonce-based CSP (`script-src 'self' <hashes>` with no nonce). The inline submit handler never ran, so the browser did a native GET submit, dropped the token and leaked the new password into the address bar.
- Fix (server only, no Vercel deploy): the reset page now uses a plain `POST` form with a hidden token input; no inline JS. `/api/auth/reset-password` accepts `application/x-www-form-urlencoded` and renders Arabic HTML success/error pages. JSON clients keep the same contract and English error strings. Also stopped the 10/15min password-reset limiter from counting page GETs (mail scanners/refresh used to lock customers out).
- Verified on production after Render auto-deploy: fresh emailed link -> form -> native POST -> "تم تغيير كلمة المرور" success page, clean URL, no password in the address bar; JSON POST with a bad token still returns 400 `Reset link is invalid or expired`. `npm run build` in `server/` passes.
- Commits `5c83fb5`, `794e825`, `4185d07`, pushed to `origin/main`.
- Test account `aosqa1124092527@euploading.com` was created and verified on production for this QA; its password was changed during the test. Delete it if a clean DB is wanted.
- Minor known issue: `public/sw.js:55` tries `cache.put()` on the form's POST navigation and logs a harmless service-worker TypeError; the reset still completes. Fixing it would need a Vercel deploy, so it was deferred.

## Session 2026-11-24 - AOS door loader at storefront entry
- Added the owner's door-opening loader to the storefront entry: brand-blue double doors, owner portrait, orbit dots, AOS name and progress bar. It replaces the old plain boot spinner but keeps the `boot-guard.js` recovery path (retry button + hint) intact.
- The loader lives outside `#root` so React cannot cut the animation short; `public/aos-loader.js` is external so the Vercel CSP's hashed inline-script policy is untouched. It waits for both `window.load` and `__AOS_MOUNTED__` before completing, localizes the tagline/hint for ar/fr/en (RTL/LTR), and skips animation for `prefers-reduced-motion`.
- Portrait moved from a 45 KB inline data URL to `/aos-loader-avatar.jpg` (34 KB, cacheable). `public/sw.js` precaches the two new assets (cache v14) and no longer calls `cache.put()` on POST navigations, which removed the console TypeError from the password-reset flow.
- SEO route generation (`vite.config.ts`) and product fallback (`api/product-page.ts`) now target `<div id="aos-loader"` instead of the removed `#boot-screen`; verified `/premium-services/` fallback still swaps.
- Local QA (390x844 + 1280x800, reduced motion off): loader visible, 20% -> 100%, doors open, element removed, no overflow, EN shows LTR + English tagline, AR shows RTL. Reduced motion removes it immediately. Production QA after deploy: same, zero console errors; `/aos-loader.js` and avatar both 200.
- Commit `6bb29f8`; Vercel production deploy `aos-tech-store-8q50x1fb5-...` aliased to `aos-tech.store`. Removed six old unaliased production deployments, leaving only the two aliased ones.

## Session 2026-11-24 - loader handover on desktop
- Owner reported the loader looked stuck on desktop: after the counter reached 100% the site still did not appear. The old sequence waited 220 ms + 620 ms before opening, then kept the node for 1900 ms while a 1.3 s door swing and a 1 s background fade ran.
- Fix: `minMs` 1800 -> 1200; at 100% the loader gets `fade open` after 40 ms and the node is removed at 340 ms. Door/background/content transitions shortened to 260 ms (180 ms content). React is already mounted underneath, so the full site is visible ~0.35 s after 100%.
- Verified locally and in production (1440x900 desktop, reduced motion off): 100% -> node removed in 312-356 ms, site fully rendered, no overflow. Production served JS confirms `minMs = 1200` and 340 ms removal.
- Commit `babed00`; Vercel production deploy `aos-tech-store-bjzjb1o09-...` now holds all aliases. Old unaliased deployments removed; two remain.

## Session 2026-11-24 - loader on phones only
- Owner asked to remove the entrance loader on desktop entirely and keep it only on phones. `public/aos-loader.js` now detects touch/mobile (`pointer: coarse` or mobile UA) and, when the device has a fine pointer, removes the loader synchronously while the document parses. An inline-CSS media query `@media (hover:hover) and (pointer:fine) { #aos-loader{display:none!important} }` prevents even a flash before the script runs.
- `boot-guard.js` creates its own minimal retry overlay when the loader is absent (desktop), so the 12 s no-mount recovery still works.
- Verified: 1440x900 desktop shows no loader and the full storefront immediately; 390x844 touch emulation shows the loader, 100% -> removed in ~0.35 s. Production verified after deploy: desktop no loader, phone loader present and removed, zero console errors on a fresh tab.
- **Deployment incident:** while pruning old Vercel deployments the alias-matching check used full URLs against bare hostnames from `vercel alias ls`, so it removed every deployment including the aliased one (site briefly 404). Immediately redeployed `aos-tech-store-9ujhsa1kf-...` with `vercel --prod --yes`, aliases restored and HOME/loader URLs back to 200. Only one production deployment remains; do not prune again unless the alias source is matched by hostname without the scheme.

## Session 2026-11-24 - SEO fallback flash on refresh
- Owner reported a sudden flash of the raw Arabic SEO text when refreshing/entering the store, then it disappeared. Cause: the `#seo-fallback` markup inside `#root` was visible until React replaced it; the old boot screen used to cover it, but the desktop loader is now hidden/removed.
- Fix in `index.html`: `#seo-fallback { display: none; }` in the head stylesheet (so it never paints) plus `<noscript>` style restoring `display:block!important`, keeping the no-JS fallback available for crawlers/visitors without scripts. Source text remains in the HTML.
- Verified with `waitUntil: 'commit'` on production: fallback computed `display:none` before React mounts on both desktop and phone; after mount the node is gone, the storefront h1 is present, no console errors, no overflow. Build-time SEO route pages carry the same rule.
- Commit `4e6eecd`, Vercel production deploy `aos-tech-store-ddo0yf8bh-...` (aliases restored automatically). No deployment pruning performed this time.

## Session 2026-11-24 - sponsor ad set for orders
- Owner asked for a strong, attractive sponsor ad that brings orders. Gathered requirements: Facebook/Instagram 1080x1080, owner portrait + bold type, five variations. Offer combines free delivery over 8,000 DZD with cash on delivery in all 69 wilayas, the website factory, and AI services (logo/content/CV/chatbot).
- Built `assets/banners/aos-sponsor/preview.template.html` with five 1080x1080 CSS banners using Tajawal, verified brand blue, owner portrait (`public/aos-loader-avatar.jpg`) and `icon-512.png`. `preview.html` embeds both images as data URLs for offline preview.
- Exported `01-free-delivery`, `02-website-factory`, `03-ai-services`, `04-all-services`, `05-order-now` (all 1080x1080 PNG) and `README.md` with per-banner angle, Arabic post captions, and the note that paid Meta tends to favour the lower-text variants 1 and 5.
- QA: captured at exactly 1080x1080; fixed an invisible white logo on the light website variant and an overlapping headline on the AI variant, then re-exported. All five checked visually; safe zones and single CTA respected.
- No app source changed; these are static marketing assets only. Source screenshots were captured via a temporary local static server on port 8899, now stopped.

## Session 2026-11-24 - edge protection on aos-tech.store
- Owner asked to "put" anti-attack protection on the store. Added `aos-tech.store` to their Cloudflare account (Free plan), quick-scan imported all 11 existing DNS records (root A 216.198.79.1 proxied, www CNAME proxied, MX/TXT untouched), and SSL/TLS encryption mode set to **Full (strict)**.
- At Namecheap (logged-in Brave tab) replaced nameservers `dns1/dns2.registrar-servers.com` with `daisy.ns.cloudflare.com` and `kipp.ns.cloudflare.com`; propagation still pending (Cloudflare shows "Waiting for your registrar"), so the site is still served by Vercel directly for now.
- Cloudflare WAF custom rules could not be deployed from the dashboard: the login lacks `Zone > Zone WAF` permission (dashboard offered an API-call fallback with a token we do not have). Instead used the authenticated Vercel CLI: staged and published firewall rule `Block scanner paths` (deny `/wp-*`, `/xmlrpc.php`, `/phpmyadmin`, `/.env`, `/.git`). `vercel firewall status` shows Firewall Enabled, 1 active rule. Verified live: `/wp-login.php`, `/.env`, `/xmlrpc.php` all 403, `/` still 200.
- Left Attack Mode, bot protection and OWASP off to avoid blocking customers; server-side auth/AI/order rate limits remain the main behavioural protection.
- **Remaining:** wait for Cloudflare nameserver propagation (minutes to 24h), then re-check zone status in Cloudflare DNS overview; grant the user's Cloudflare login `Zone WAF` permission if dashboard-side WAF rules are wanted. `aos-store.dz` is a separate domain in the account with invalid nameservers and was not touched.

## Session 2026-11-24 - Cloudflare WAF rule completed (follow-up)
- The earlier WAF failure was a tooling mistake, not a missing permission: the logged-in Cloudflare user is Super Admin. Our first `button:has-text("Deploy") >> nth=0` clicked the "Deploy with API call" button, which opened the API-token fallback. Using `nth=1` plus the dialog's Deploy button deployed the rule through the UI.
- Cloudflare custom rule `Block scanner paths` is now **Active (1/5)**: blocks `/wp-login.php`, `/xmlrpc.php`, `/wp-admin`, `/phpmyadmin`, `/.env`, `/.git`.
- Nameservers propagated: Cloudflare Domains list shows `aos-tech.store — Active`. `curl -I` returns `Server: cloudflare` and HSTS; scanner paths return 403 through Cloudflare, home 200.
- Both layers are now live: Cloudflare WAF at the edge + Vercel firewall rule (same paths) as backup.

## Session 2026-11-24 - site unreachable scare + Cloudflare login rate limit
- After switching Namecheap nameservers, the site briefly returned `ERR_CONNECTION_FAILED`/`curl 000`. Root cause was **stale DNS cache**, not a Cloudflare or Vercel failure: registry RDAP showed the correct Cloudflare nameservers (`daisy`/`kipp`) and `cloudflare-dns.com` resolved the correct A records, while the local resolver and Google DNS still held the old Namecheap verification nameservers with TTL 300. `ipconfig /flushdns` restored HTTPS 200 immediately. On phones, toggling mobile data / waiting for the 300s TTL clears it.
- Namecheap WHOIS contact verification had completed: domain list shows `aos-tech.store ACTIVE` and the Custom DNS nameservers persisted. No further registrar change was needed.
- Added and deployed Cloudflare **rate limiting rule** `Limit login page`: `URI Path equals /login`, 100 requests / 10 seconds per IP, action Block for 10 seconds, Active (1/1 rule; free plan). Free plan offered only 10-second periods/durations.
- Verified after deploy: `/` 200, `/login` 200, `/wp-login.php` 403, `/.env` 403, all `Server: cloudflare`.
- Earlier dashboard WAF deployment was valid; the failure was clicking "Deploy with API call" instead of the real Deploy button.

## Session 2026-11-25 - AI site-copy auto-fill + Cloudflare Turnstile customer login
- Owner asked for AI copy inside every site-factory template: once the template, site name and activity are known, generate the tagline, short description, services and products straight into step-2 fields; the owner still completes package/domain/payment manually. Also wanted the OGAds-style Cloudflare "Verifying..." widget above the customer Log In button.
- Server: added `site-copy` to `AI_TOOLS`, fields/labels/required fields and a strict-JSON system prompt in `aiProvider.ts`; `parseSiteCopy()` extracts and sanitises the first JSON object (tolerates fences and trailing commas) and a bad answer retries the next provider. Localized mock added. `needs` is derived per template (services, products, both or copy-only), so all 92 templates receive relevant copy. Prices, phone numbers and images are never invented.
- `subscription.ts`: `resolveSiteCopyAccess()` gives a separate 5/day allowance per signed-in user or guest cookie/IP, so website customers do not spend their single AI Studio preview. `routes/ai.ts` returns `data` alongside `text` for `site-copy` and maps the daily limit to a friendly error.
- Frontend: step 2 now has a smart-fill panel (one-line activity brief + generate button) with ar/fr/en loading, success and error messages; results are mapped into tagline/description/services/products while existing prices and photos are preserved by product name. `api.ai.siteCopy()` added.
- Turnstile: widget `AOS Tech Store - Customer login` created in the Cloudflare dashboard, non-interactive mode, hostname `aos-tech.store`. Public site key `0x4AAAAAAGSI3NzjK3NMVybI` is a Vercel Config env var (`VITE_TURNSTILE_SITE_KEY` for production/preview/development); the secret is a Render env var (`TURNSTILE_SECRET_KEY`). `TurnstileWidget.tsx` renders explicitly with dark theme, ar/fr/en language and resets after every attempt; it is shown above the submit button in both the password and 2FA steps of `LoginPage.tsx`. Admin login is deliberately exempt: it enforces TOTP and must stay reachable during a captcha outage. Server verification lives at the start of the credential-valid part of `/api/auth/login` (after the password check, so it cannot be used as an account oracle) with `CAPTCHA_FAILED` / `CAPTCHA_UNAVAILABLE` codes. Verification is skipped when no secret is configured. `vercel.json` CSP now allows challenges.cloudflare.com in script-src/frame-src/connect-src; `.env.example`, `server/.env.example` and `render.yaml` document both keys.
- QA: server `tsc --noEmit` passes; root `npm run build` passes (root typecheck still has the pre-existing unused `capture-error.ts` errors). Local widget test with Cloudflare's test site key produced a token and the frontend passed the guard; live siteverify checks passed with both Cloudflare test secrets; the production widget produced a 752-char token that our real secret verified successfully; production API returned valid Arabic site-copy (5 services, 8 products, no prices); production login E2E with a test account returned 400 `CAPTCHA_FAILED` without a token and 403 `EMAIL_NOT_VERIFIED` with a valid widget token.
- Commit `4d312e1` pushed. Vercel production deployment `aos-tech-store-d8t932idk-ayoubikhlefs-projects.vercel.app` holds all aliases. Render deploy `dep-dc3aofgu01pc73e3sl5g` (environment update) succeeded.
- Rollout rule: deploy the frontend with the site key first, then set the Render secret. Reversing the order locks customers out because the old build has no widget to produce a token.
- Test account created for the captcha E2E: `aosqa1125turnstile@euploading.com` (unverified, no orders). Treat as junk data.

## Session 2026-11-25 - k6 load test and edge caching
- Owner asked to run the k6 script they created on the Desktop (`next.js`, same content as `test.js`) against `https://aos-tech.store/`, see how much load it handles, fix errors and give the site more headroom.
- k6 v2.4.0 is installed at `C:\Program Files\k6\k6.exe` but is not on PATH. Baseline smoke (20 VU): 331 requests, 0 failures, p95 175 ms. Full 5-minute run (50 -> 200 -> 0 VU): 16,761 requests (~56 rps average, ~200 rps peak), 14 failures (0.08%), p95 1.87 s, p99 4.07 s, max 33 s. Every completed response was HTTP 200. All 14 failures had status 0 and a Windows `wsarecv` timeout to Cloudflare IPs - they were local TCP timeouts from this single PC, not store errors (no 5xx/429).
- Root cause of the slow tail: public HTML had `Cache-Control: no-store` in `vercel.json`, so Cloudflare reported `cf-cache-status: DYNAMIC` and every request crossed to Vercel. Static assets were already cached for 4 hours.
- Fix: `vercel.json` now sends `public, max-age=0, s-maxage=60, stale-while-revalidate=300` for the 13 public HTML routes. `/login`, `/site-admin`, `/api/*` and the landing-preview routes keep `no-store`. Added a Cloudflare Cache Rule `Cache public HTML (AOS)`: GET requests to those 13 paths, Eligible for cache, edge TTL override 60 s, browser TTL respect origin, and Serve stale content while revalidating. Verified live: GET `/` and `/create-website` return `cf-cache-status: HIT` on the second request, while `/login` and `/site-admin` stay `DYNAMIC`. HEAD requests are not cached by Cloudflare - always measure load tests with GET.
- Retest (2 minutes, 50 -> 200 -> 0 VU, `test.js`): 5,669 requests, 20 local TCP timeouts (0.35%), median improved 600 ms -> 467 ms, p95 2.63 s. The remaining latency is still dominated by the single consumer connection, so it is not a site-side capacity number.
- `scripts/k6-load-test.js` is the versioned copy of the test with status/HTML checks and realistic thresholds; a Desktop copy `test.js` was also updated so `k6 run test.js` passes. For a true capacity figure, run from several machines/regions or a hosted k6 executor.
- Commit `67f23e6` (Vercel alias `aos-tech-store-easdvhdwa-...`); Cloudflare cache rule deployed through the dashboard (WAF/rate-limit rules untouched).

## Session 2026-11-25 - owner dashboard link with every generated site
- Owner asked that each generated customer website also get an admin dashboard, with the access link handed to the customer (pointing at the empty access-link card in the order detail view).
- `server/src/site-factory/adminAccess.ts`: AES-256-GCM helpers encrypt/decrypt the one-use claim token with a server-only key (`BACKUP_ENCRYPTION_KEY`, falling back to `JWT_SECRET`). `Site.config.dashboardAccess` stores the reversible copy; the one-way hash stays in `adminTokenHash`. The public site bundle never receives this config.
- `createSiteRequest()` now issues the link at generation time and returns `adminLink`; `getTrackedRequest()` returns the same link to the contact-verified customer without rotating it on refresh; `getRequestDetail()` includes it for the owner's order modal. `consumeSiteAdminToken()` deletes the stored copy when the link is used. Added `POST /api/site-factory/public/requests/:ref/admin-link` (contact verified, rate limited) so a customer can get a fresh link if they lose it; this intentionally invalidates the previous one.
- Frontend: `DashboardLinkCard` (copy + open + one-use notice) appears in the wizard success panel, the customer tracking panel (with a create-new-link button when missing) and the owner's order detail modal. The WhatsApp order message includes the dashboard link when present. `FactoryResult` and the API types gained `adminLink`.
- Live QA: new order `WEB-20261125-CF58` (`dashqa20261125.pages.dev`) returned an 87-char claim link; tracking returned the identical link on repeat; the claim page rendered; regenerating rotated the link and tracking showed the new one; POST of the old link redirected to `?error=invalid`, POST of the current link redirected to `/site-admin`, and tracking then showed no link (single use). The customer tracking UI showed the create-link button and, after clicking it, the link with Copy/Open buttons.
- Server `tsc --noEmit`, root `npm run build` pass. Commit `804a952` pushed; Render deploy succeeded, Vercel alias moved to `aos-tech-store-bquep2h5g-...`.
- QA data to ignore/delete: order `WEB-20261125-CF58`, subdomain `dashqa20261125` (its dashboard link was consumed during testing).

## Session 2026-11-25 - deleted the voitureluxe Pages deployment
- Owner deleted order `WEB-20261124-DBBA` from the site-factory panel and asked what "remove the deployment manually" means. Confirmed that deleting an order only removes the store DB record: the generated site stayed live at `https://voitureluxe.pages.dev/` (HTTP 200) and the Cloudflare Pages project `voitureluxe` still existed (created 2026-11-25 10:09 UTC).
- With the owner's explicit confirmation, deleted the Cloudflare Pages project `voitureluxe` from the dashboard (Settings -> Delete -> typed the project name). Verified: `pages/projects` now lists only `aosstorecom`, and `voitureluxe.pages.dev` no longer resolves (NXDOMAIN).
- Operational rule: deleting a site-factory request/order does NOT delete the Cloudflare Pages deployment. Either delete the Pages project manually in Cloudflare, or add an explicit delete call to the factory delete flow. The older `aosstorecom` project was deliberately left untouched.

## Session 2026-11-25 - Pages deletion built into order deletion
- Root cause of the earlier manual cleanup: `deleteRequest()` only called `deleteCloudflareProject()` when `site.deployProvider === 'cloudflare'`. Orders confirmed through `markSitePublished()` (or any pasted pages.dev URL) are stored as `manual`, so the live Cloudflare project was left behind and the UI told the owner to delete it manually.
- Fix: derive the Pages project name from the live `*.pages.dev` URL (falling back to `site.subdomain`) and call `deleteCloudflareProject()` whenever the Cloudflare API is configured, regardless of `deployProvider`. A 404 still counts as success. A real API failure now returns 502 **before** deleting the DB rows, so a live site is never orphaned under a deleted order and the owner can retry.
- Response gained `cloudflareDeleted`; the admin toast now says the request and the Cloudflare site were deleted, and the confirmation dialog already warned that a live Pages project is removed too.
- Verified: Cloudflare token `AOS Website Factory` (used by the factory) has a `Pages Write` policy on all accounts, which covers project deletion. Cloudflare dashboard API accepted a DELETE for a temporary `aos-delete-qa-20261125` project (cleaned up afterwards). Server `tsc --noEmit` and root `npm run build` pass.
- Commit `6b382c5`; Render auto-deploy expected. A full admin-UI deletion test still needs an owner session (none available locally); the token permission and the delete API call are verified separately.

## Session 2026-11-25 - one-click product visibility for generated sites
- Owner asked for a single button in the admin dashboard to hide all products (or the products section) on a generated site, e.g. right after publishing when the real products are not ready.
- `hideProducts` is now stored in `SiteRequest.content` and exposed through `RenderConfig`. When true, `buildConfig()` empties the product list so no product name/price stays in the generated HTML, and `renderSite()` injects `#aos-hide-products` CSS that removes product/menu/catalog sections, product links and the cart button/drawer. When false, nothing changes.
- Site-admin (owner dashboard): new one-click card under Site details — "Hide products" / "Show products" — saves `hideProducts` immediately via `PATCH /api/site-admin/content` and refreshes the preview; the owner then presses "Publish changes" for the live site.
- AOS factory admin: `PATCH /api/site-factory/admin/sites/:id/visibility` plus a "Hide products"/"Show products" button on each site card in the Sites tab; it also refreshes the preview. `GET /admin/sites` now includes `request.content` so the button shows the current state.
- Live QA on `WEB-20261125-7430` (`hideqa20261125.pages.dev`): claimed a dashboard link, PATCHed `hideProducts:true`, the content endpoint returned true, and the preview HTML contained no "منتج اختبار" but did contain the hide style. Reverting to false restored the product in the preview and removed the style. Server `tsc --noEmit` and `npm run build` pass.
- Commit `458bf24`; Render auto-deployed (verified by the new `hideProducts` field in `/api/site-admin/content`).
- QA data: order `WEB-20261125-7430` / subdomain `hideqa20261125` (products visible again, dashboard links consumed). The earlier `WEB-20261125-CF58` QA order was deleted by the owner.

## Session 2026-11-25 - explicit hide icon for the original store products
- Owner corrected the earlier request: the product-visibility change they wanted was for the original store `aos-tech.store`, not only generated sites. They want to hide specific items (an unwanted subscription item, a mouse, etc.), not all products. Previous generated-site work stays as is.
- The store already had `toggleProductVisibility(id)` and an eye icon in `ManageProductsTab`. Made it explicit: the list button now shows an icon plus a text label (`إخفاء` / `إظهار`), a title/aria-label, clearer green/amber styling and a toast naming the product. Hidden products remain listed in admin with their badge, so they can be restored.
- Closed the remaining storefront gaps so a hidden product cannot surface elsewhere: `ProductComparison` and `VisualSearch` now filter `!p.hidden`, joining `Products`, `ProductPage`, `ProductSuggestions` and the AI assistant (also filtered now). The change is saved through `syncToServer('aos_products')`, so it reaches every visitor; admins are the only ones allowed to write it.
- Server `tsc --noEmit`, root `npm run build` pass (only the pre-existing `capture-error.ts` typecheck errors remain).
- Commit `3f08ccb`; Vercel deploy expected. Render is unaffected (frontend-only change).

## Session 2026-11-25 - PayPal sandbox checkout scaffold
- Owner wants to accept money via PayPal on `aos-tech.store` and asked to start with Sandbox. Opened a PayPal Business account is free (no monthly subscription); the landixo.com page in his screenshot is a separate 30-day trial that later charges DZD 400.54/month, not PayPal.
- Added `server/src/services/paypal.ts`: token caching, order creation (`intent: CAPTURE`, `custom_id` = payment id), capture, amount check, and signed-webhook verification against PayPal's API. Sandbox/live base URLs switch on `PAYPAL_MODE`.
- Subscription checkout now accepts `paypal` alongside `chargily`, `ccp`, `baridimob`. The server converts the DZD plan price to USD with `PAYPAL_USD_RATE` (1 USD = N DZD), creates the order and redirects the customer to PayPal's approve URL. Return/cancel routes capture or mark the payment failed, then `activateSubscription()` grants access. A signed webhook (`CHECKOUT.ORDER.APPROVED`, `PAYMENT.CAPTURE.COMPLETED`) is a backup confirmation path. `/plans` and `/me` expose a `paypal` flag; the Subscription page shows a PayPal method button when configured.
- Env added to `render.yaml` (`PAYPAL_MODE=sandbox`, `PAYPAL_CLIENT_ID`, `PAYPAL_SECRET`, `PAYPAL_WEBHOOK_ID`, `PAYPAL_USD_RATE=135` — secrets sync:false) and documented in `server/.env.example`, including the webhook URL `/api/subscription/paypal/webhook`. No Vercel/CSP change is needed because this is a server-created redirect checkout, not an embedded PayPal script.
- Verified: server `tsc --noEmit`, frontend `npm run build`; unit check of config gate and DZD→USD conversion. Commit `2e28491` pushed.
- BLOCKED: the PayPal app credentials (Client ID/Secret) and webhook ID were not available, so no sandbox order was created end to end. Next step is for the owner to create a Sandbox app at developer.paypal.com and provide/enter those values on Render, then run one sandbox purchase and confirm the subscription is activated.

## Session 2026-11-26 - PayPal sandbox completed end to end
- Owner logged in to PayPal in Brave. Created a Sandbox REST app "AOS Tech Store" with webhook `https://aos-tech.store/api/subscription/paypal/webhook` (All Events) and set `PAYPAL_MODE=sandbox`, `PAYPAL_CLIENT_ID`, `PAYPAL_SECRET`, `PAYPAL_USD_RATE=135`, `PAYPAL_WEBHOOK_ID` on Render (secrets stay in Render only).
- Bug found during QA: `/api/subscription/plans` returned `paypal:true`, but the signed-in Subscription page hid the PayPal button. `/api/subscription/me` returned `chargily` but not `paypal`, so `loadMe()` overwrote the flag with false. Fixed in `server/src/routes/subscription.ts`; commit `f9c1d9f` pushed and Render auto-deployed. Frontend was also redeployed to Vercel (alias `aos-tech.store`).
- First sandbox purchase with DZ sandbox accounts was approved by PayPal but capture failed 422 `COMPLIANCE_VIOLATION` (order `0685670342782140B` stayed APPROVED; no money taken). This is a known PayPal sandbox country restriction, not an app bug.
- Workaround applied: created US sandbox Business account + REST app "AOS Tech Store US Sandbox" and a US sandbox Personal buyer, plus a new All Events webhook on the same URL. Updated the three PAYPAL_* secrets on Render and redeployed.
- Full E2E PASS: QA customer `aospaypalqa20261126@euploading.com` chose Monthly -> PayPal, approved with the US sandbox buyer, the return route captured and activated the subscription. Payment `AOS-SUB-MWXC89JT-E323A0` is paid, subscription active until 26 Dec 2026, and the UI showed "تم استلام الدفع". No PayPal/webhook errors in Render logs.
- QA junk to ignore/delete: failed payment `AOS-SUB-MWXB84MV-7C179A` (never captured), QA customer `aospaypalqa20261126@euploading.com` with its active test subscription, and old unverified account `aosqa1125turnstile@euploading.com`.
- BLOCKED for live: the owner's PayPal account is still Personal ("Particulier") - the upgrade wizard was not finished. Need Business conversion/upgrade, a Live REST app + Live webhook, `PAYPAL_MODE=live` with live credentials, then one small real receipt test before relying on PayPal in Algeria (the DZ sandbox compliance failure is a warning sign).

## Session 2026-11-26 - Business upgrade started + PayPal on orders and site deposits
- PayPal upgrade: confirmed in the official UI that opening/upgrading to Business is free (`Open an account: Free`; fees apply only when receiving commercial payments). Completed the wizard as `Vendeur particulier / Personne physique`, legal name Ayyoub Ikhlef, trading name AOS Tech Store, website aos-tech.store, address Jijel, MCC 5045, USD. The owner ticked the legal agreements and the submit returned 302 to /mep/dashboard. PayPal then asked for a fresh sign-in; handoff timed out, so the account type has NOT yet been re-verified as Business.
- Owner chose to add real PayPal payment to store product orders and site-factory deposits (not service bookings or generated-site templates).
- Added `server/src/services/paypalCheckout.ts` + `server/src/routes/paypalCheckout.ts`: server-computed amounts, `custom_id` prefixes `ORDER:` / `SITE:`, redirect to PayPal, return/cancel handlers, and dispatch from the existing signed `/api/subscription/paypal/webhook`. Added `providerRef`/`checkoutUrl` to Order with migration `20261126120000_add_order_paypal_ref`. `/api/paypal/config` exposes a `paypal` flag; `/api/site-factory/public/config` gained the same flag.
- Frontend: checkout form now offers cash-on-delivery or PayPal; FactoryWizard step 4 offers PayPal and redirects to approval after the request is created; PaymentDetails explains automatic confirmation. Return query params produce a success/failure toast.
- Server `npm run build`, root `npm run build` pass. Commit `fb2cfe3` pushed; Render auto-deployed with the migration; Vercel redeployed and aliased to `aos-tech.store`.
- E2E PASS (sandbox, US accounts): order `PAYPALQA20261126A` (4,150 DZD -> 30.74 USD) captured, `paymentStatus: paid` and `providerRef` set; site request `WEB-20261126-8260` / `paypalqasite20261126` (25,000 DZD, 50% deposit -> 92.59 USD) moved to `confirmed` / `paypal-paid`.
- QA junk to ignore/delete: order `PAYPALQA20261126A`, site request `WEB-20261126-8260` and its Pages preview/subdomain.
- NEXT: owner must sign in to PayPal and confirm the account shows Business; then create a Live REST app + Live webhook, set `PAYPAL_MODE=live` with live credentials on Render, and test one small real receipt.

## Session 2026-11-26 - Business verified and Live mode configured
- Owner confirmed the account was still Personal, so the conversion was redone in the browser. The `Vendeur particulier / Personne physique` path was completed again; this time `https://www.paypal.com/mep/dashboard` opened the Business dashboard and `/api/subscription/plans.charge...` etc. confirmed the account is now Business.
- Created a Live REST app "AOS Tech Store Live" (Client ID/Secret are in Render only), plus a Live webhook `https://aos-tech.store/api/subscription/paypal/webhook` with All Events (Webhook ID in Render only).
- Render env now has `PAYPAL_MODE=live`, live `PAYPAL_CLIENT_ID`, live `PAYPAL_SECRET`, live `PAYPAL_WEBHOOK_ID`, `PAYPAL_USD_RATE=135`. "Save, rebuild, and deploy" completed and the new deploy is Live; `/api/subscription/plans` still returns `paypal:true`.
- BLOCKED: no real Live receipt has been tested yet. A separate buyer PayPal account is required (a Business account cannot pay itself). Owner should buy the cheapest option (e.g. the monthly AI subscription, ~14 USD) and confirm the money actually settles; the earlier DZ sandbox `COMPLIANCE_VIOLATION` makes this check important before relying on PayPal for collections in Algeria.

## Session 2026-11-26 - Uiverse brutalist flip card applied to store cards
- Owner asked for the "nervous-dodo-39" Uiverse product card (craig_8499) rather than the first warning card, and wanted it on AI tool cards, packages, subscription plans and premium service tiers.
- Added reusable `src/app/components/BrutalistCard.tsx` + scoped `BrutalistCard.css` with the required Uiverse/MIT credit comment. All class names and keyframes are prefixed `uv-brut-`; the SVG pattern id is unique per card via `useId()` so multiple cards do not share a `<pattern id>`. Hover tilt/scanline/noise/SVG glitch and the 3D flip on `:active` are preserved.
- Wired into `AiToolsPage` (13 tool cards), `SubscriptionPage` (3 plan cards), `FactoryWizard` step 4 (site packages) and `PremiumServicesPage` (tier cards, only visible after expanding a service). Original click behaviour, badges, selected state and feature lists are kept.
- Root `npm run build` passes; deployed to Vercel and aliased to `aos-tech.store`. Verified in the browser: 13 brutalist cards on /ai-tools, 3 on /subscription, 3 tier cards after expanding a premium service. Commit `9481f9e` pushed.

## Session 2026-11-26 - card label fix, digital services, gray backgrounds
- Removed the Uiverse `::before { content: "BUY NOW" }` overlay; the sliding sweep remains but the button always shows the site's own action text (ابدأ الآن / اطلب خدمة / عرض سعر / اشترك الآن ...).
- Extended the same card to the "الخدمات الرقمية والذكاء الاصطناعي في مكان واحد" home section: all digital service cards and all ready-made digital packages now use `BrutalistCard` with their existing quote/order actions and feature lists. Verified 27 cards on the home page.
- Replaced static blue site backgrounds with gray while leaving the animated blobs untouched: theme light `--background` #f5f5f5 and dark #0a0a0a (plus gray card/popover/muted/border/sidebar), theme-color meta, App loading/main screens, GradientBackground base, DemoStore/SiteFactory/WebStudio/AiTools/AiStudio/Newsletter/Login/ServiceBooking and debug pages. Brand blue remains on buttons/accents.
- Root `npm run build` passes; Vercel deployed and aliased; browser check: dark background rgb(10,10,10), no "BUY NOW" string. Commit `c3d005e` pushed.

## Session 2026-11-26 - mobile card fixes and remaining gray backgrounds
- User reported that tapping a card on a phone left the `:active` 3D flip stuck, that CTA words looked invisible, and wanted two cards per row like the product grid.
- `BrutalistCard.css`: the `:active` flip is now inside `@media (hover: hover) and (pointer: fine)`, so touch never flips/sticks. The grey `::before` block that covered the label was replaced by a thin white shine, and the label is always white with `z-index: 1`. Added a `max-width: 640px` block: smaller card/icon/spacing and `display: none` for the action bar (the whole card stays clickable).
- Grids changed to `grid-cols-2` on phones for AI tools, subscription plans, site-factory packages, premium tiers and digital-services services/packages.
- Remaining blue-tinted `dark:bg-slate-*` / `bg-slate-50` backgrounds on public pages changed to neutral/gray (Services, Contact, About, Header, App, Stats, WhyUs, WebStudio, DemoStore, WABubble, FactoryShared) and LoginPage inline dark-blue hexes to grays.
- Important process note: a PowerShell bulk replacement script using nested arrays accidentally replaced `g` with `r` in many `.tsx` files. Restored everything with `git checkout -- .` and reapplied all changes with targeted edits; build passes and `git diff --stat` is back to a normal size. Pre-existing untracked Uiverse demo files were left untouched (not committed).
- Verified in browser at 390x844 touch/dark: 2 cards per row (169px each), action bar hidden, tap leaves `transform: none`; desktop label is white (`اشترك الآن`) with a shine sweep. Service cards compute to neutral gray. Commit `bb0fe50` pushed and Vercel redeployed.

## Session 2026-11-26 - three more Uiverse elements + scoped tall cards
- User clarified the clipping was only in "خدمات رقمية وذكاء اصطناعي في مكان واحد": reverted the global card-height increase and added `uv-brut-card--tall` only to DigitalServices service/package cards (480px desktop, 420px phone, feature list no longer clipped).
- Added `GenerateButton.tsx/.css` (dexter-st / young-newt-20, MIT credit) with `uv-gen-*` scoped classes: letter shimmer, focus label swap, active glow. Used as the AI tools submit button with localized Generate/Generating labels.
- Added `ChatBotCard.tsx/.css` (Cobp / dangerous-dolphin-47, MIT credit) with `uv-chat-*` scoped classes: dark chat shell, blinking option icons, glowing send button, focus placeholder fade and clickable tags. It replaces multiline prompt fields, so every AI tool now uses it; its send button calls the same generate handler.
- Added `PricingCard.tsx` (emmanuelh-dev / orange-cougar-98, MIT credit, Tailwind utilities kept) as the free-tier card on /subscription with CTA `ابدأ مجاناً` -> /ai-tools.
- Root `npm run build` passes. Commit `2396570` pushed, Vercel redeployed. Browser check: /subscription shows the free CTA plus 3 plan cards; /ai-tools shows 13 tool cards, and opening one renders 1 chat card + 1 generate button.
- User then asked for the "silent-sheep-14" card (Praashoo7, MIT credit) on product cards, premium service cards and template cards, without shortening any text. Added `ProductShowcaseCard.tsx/.css` with `uv-sheep-*` scoped classes: collapsed card expands on hover, image/icon rotates away, full heading/description/price/buttons slide in. Store controls (wishlist, quick view, quantity) kept via `showStoreControls`; non-shop cards hide them.
- Products: card now shows full name, description and price plus `اطلب الآن` and `أضف للسلة` (adds one to quantity with a toast). Premium services: collapsed card uses the new UI with `عرض التفاصيل` and `احجز الآن`; the expanded detail panel with its tiers was left unchanged as requested. Site-factory templates: same UI with full description, `AR / FR / EN`, `اختر القالب` and `معاينة القالب` (live demo link); no text was trimmed.
- Arabic GenerateButton labels are rendered as one word instead of per-letter spans, which had broken Arabic cursive joining ("الكتابة متقطعة"). Subscription plan cards also received `uv-brut-card--tall`.
- Root `npm run build` passes. Commit `dd4204b` pushed and Vercel redeployed; browser check found 8 product cards with both action labels present.
- 2026-11-27: owner preferred the previous design and asked to remove the silent-sheep changes only from products, premium services and templates. Restored `Products.tsx`, `PremiumServicesPage.tsx` and `FactoryShared.tsx` to commit `ca5efd3`. All other recent work stays (brutalist cards, gray backgrounds, 2-up mobile grids, GenerateButton, ChatBotCard, free PricingCard, tall cards, Arabic label fix). `ProductShowcaseCard.tsx/.css` remain in the repo but are no longer imported anywhere. Commit `a25d594` pushed and Vercel redeployed.
- 2026-11-27: owner also asked to remove the AI-tools ChatBotCard + GenerateButton experiment. Restored `AiToolsPage.tsx` to commit `9af4c79` (plain prompt textarea + original submit button, while keeping the brutalist tool cards and 2-up grid). `ChatBotCard.*` and `GenerateButton.*` remain unused in the repo. Subscription plan cards kept `uv-brut-card--tall`.
- During that deploy, an uncommitted `vite.config.ts` had been replaced with a bare Vite config (losing the template-previews plugin) and an uncommitted `src/app/config/brand.json` had invalid JS-style comments plus a violet/pink palette. Both were restored from git to the committed AOS blue config so the build works again. Commit `ff87908` pushed and Vercel redeployed.
- 2026-11-27: owner ran Claude Code with frontend-design skills. Its patch broke the build (`brand.json` contained JS `//` comments), changed the palette to violet/pink, gutted the admin-driven footer links and removed several pages + the visitor counter, and added 12 unused demo files (several with corrupted Arabic). Owner asked for a review, then approved the recommended cleanup: restored Footer/Hero/LanguageContext/brand.json to `HEAD`, kept only the hero gradient title and a translated working-hours line in the footer, and deleted all unused demo files plus the stray `nul` file. `.agents/skills/`, `AGENTS.md` and `skills-lock.json` were kept as the owner's Claude Code setup (untracked). Commit pending.
- 2026-11-27: dark mode was neutral gray (`#0a0a0a` / `#171717`) against the blue animated hero, which the owner found inconsistent. Shifted the dark palette to deep navy (`--background #070c18`, `--card #0c1526`, `--muted #101b30`, `--border #1b2a45`, foreground `#e8eefb`), kept primary `#0b5ed7`, and replaced all hard-coded `dark:bg-neutral-*` surfaces in App (fixed LiquidBackground), Header, StatsSection, Services, Contact, WhyUs, WABubble, AboutPage, WebStudioPage and DemoStorePage with theme tokens. Updated `theme-color` in ThemeContext and `background_color` in manifest.json. LoginPage keeps its intentional near-black gradient. Light mode unchanged. Root `npm run build` passes.

## Session 2026-11-28 — larger card text + hero promo copy
- ✅ Added a scoped `.card-copy` layer in `src/styles/theme.css`: `text-sm` 14→15px, `text-xs`/`text-[13px]` 12/13→14px, `text-[11px]`→13px, `text-[10px]`→12px; `text-lg` and all headings stay at their original scale. Decorative mini-previews (TemplatePreview / WebStudio mockup) were deliberately not wrapped.
- ✅ Tagged every customer-facing card root with `card-copy`: products/suggestions, premium-service cards + CTA, brutalist service/package/plan/tier cards, templates + CTA/badge, PricingCard, Reviews, Testimonials, Wishlist, StatsSection, WhyUs, Contact, AboutPage, DemoStorePage, ProductPage info/related cards, Services, WebStudio benefits/steps/proof/FAQ, DigitalServices process/guarantees/FAQ/quote panel, SubscriptionPage account/info cards and SiteFactory feature cards.
- ✅ Bumped fixed sizes directly in `ProductCard.css` (description 0.875→0.9375rem, old price 0.8→0.875, discount 0.7→0.8, brand 0.75→0.8125, qty/order 0.875→0.9375) and `BrutalistCard.css` (description/features 10→12px, badge 9→10px, button 14→15px, mobile description/features 8→10.5px, mobile subtext 10→11px, feature max-height raised).
- ✅ Replaced the hero's dark AI promo headline with «اكتشف أدوات الذكاء الاصطناعي لتطوير تجارتك الإلكترونية» (FR/EN translations included) and removed the old subtitle; the `#digital-services` link and design are unchanged. Owner repeated the request after seeing the old text still live on production.
- ✅ QA: `npm run build` passes; verified at 1440×900 and 390×844 in AR, light and dark. Computed sizes confirmed (premium copy 15px, chips 14px, product description 15px, brutalist description/features 12px) with headings unchanged, no clipping or horizontal overflow on product grid, digital-service cards, premium cards, plans banner, templates, quote form, FAQ and testimonials.
- ⚠️ Local QA note: the dev proxy targets `http://localhost:3001`, which is not running, so `/subscription` plan cards showed the retry panel locally. The Render API itself returns 200 for `/api/subscription/plans` — pre-existing dev-environment limitation, not a code regression.
- ⏳ Not committed or deployed: owner said «اكمل», not «ارفع». Working tree holds the changes; `public/sitemap.xml` only has lastmod dates refreshed by the build. Pending: PayPal Live receipt test with a separate buyer account.

## Session 2026-11-28 — create-website gallery redesign, Phase 2 (approved)
- ✅ Phase 1 UX analysis delivered and approved: no search/filter/pagination, fake wireframe previews with a diagonal watermark, three competing actions per card, differently-coloured per-card buttons, preview opened a new tab with no device toggle or keyboard support.
- ✅ Added `templateCategories.ts`: display-only mapping of the existing machine `category` keys to the nine requested buckets (counts: trade 13, food 8, health 7, business 11, auto 8, property 6, education 9, creative 19, services 10 = 91). **No template data, slug, name, description or category value was changed.**
- ✅ Added `TemplateGallery.tsx`: instant search over AR/FR/EN name + description + category, filter chips with counts, localized count text, empty state, 24 cards per batch with «عرض المزيد», and the preview dialog.
- ✅ Added `TemplatePreviewDialog.tsx`: native `<dialog>` (Esc close, focus trap, focus restore), iframe loaded only on open from the unchanged `/templates/<slug>/` URL, desktop/mobile toggle, prev/next arrows + arrow keys, one primary «استخدم هذا القالب», and a secondary «تبويب جديد» link that preserves the old new-tab behavior. Added `m-auto` because Tailwind's margin reset otherwise right-aligns RTL dialogs.
- ✅ Reworked `TemplateCard` in `FactoryShared.tsx`: large 5:4 preview, real `/thumbs/<slug>.webp` image with lazy/width/height/alt and CSS `TemplatePreview` fallback on error, category-tinted placeholder, name, one description line, AR / FR / EN as plain text. Removed the watermark, the pinging badge and the accent-coloured button. Whole card still **selects** the template (existing behavior preserved); a 44px eye button opens the modal.
- ✅ Fixed the two `paypal` type errors in `siteFactoryConfig.ts` fallback/normalize (fallback `false`, API `Boolean(raw.paypal)`) so typecheck now reports only the pre-existing unused `capture-error.ts` errors.
- ✅ `npm run build` passes (92 demo previews / 1104 files). QA at 1440px and 360px: no horizontal overflow, search + filter counts correct, 24 + «عرض المزيد (67)», modal iframe loads a real template, device toggle 886→390px, prev/next changes slug, primary button selects and closes, Esc closes.
- ⏳ Thumbnails do not exist yet — cards currently show the CSS fallback until Phase 3 generates `public/thumbs/*.webp`. Not committed/deployed; awaiting owner approval for Phase 3.

## Session 2026-11-28 — create-website redesign, Phase 3 (approved, done)
- ✅ Added `playwright` as a devDependency (`^1.65.1`) and `scripts/generate-thumbs.mjs`. It serves the built `dist/` on a random local port, enumerates the 92 directories in `dist/templates`, opens each `/templates/<slug>/` at 1280×800 in system Chrome (`channel: 'chrome'`), waits up to 4s for fonts and 5s for images, injects CSS hiding `.preview-banner`, `.preview-watermark`, `.toast`, `.lightbox`, `.wa-float` and animation, screenshots, then converts through a canvas to `public/thumbs/<slug>.webp` at 800px wide / quality 0.8. Existing files are skipped unless `--force`; `--slug` and `--limit` are supported; failures are listed in a final report and set exit code 1.
- ✅ Generated all 92 thumbnails (90 new + 2 from the smoke test): 2.51 MB total, no failures. Verified WebP headers, 800×500 dimensions, clean real previews, and a re-run correctly reporting `0 generated, 3 skipped`.
- ✅ `npm run build` passes and copies all 92 thumbnails into `dist/thumbs`. Browser QA: all 24 visible card images loaded (0 broken), real thumbnails replace the CSS fallback, no layout regression. Typecheck unchanged (only the two pre-existing `capture-error.ts` errors).
- ⏳ Phase 4 (per-template UI/UX audit → `audit.md`, small fixes only) still awaits owner approval. Nothing committed or deployed.

## Session 2026-11-28 — create-website redesign, Phase 4 (approved, done)
- ✅ Static audit of the shared renderer plus automated Playwright audit of all 92 previews at 360×780/touch via new `scripts/audit-templates.mjs`; results written to `audit.md` (per-template table with overflow, small text, contrast indicators, touch targets, lazy images, CLS).
- ✅ Passes across 92/92: correct RTL, body font 16px, zero horizontal overflow at 360px, CLS ≈0 (one 0.004), visible `:focus-visible`, WhatsApp 56×56, labelled inputs with `tel`/`email` types, `prefers-reduced-motion`.
- ✅ Small obvious fixes applied in `server/src/site-factory/render/styles.ts` only (no text/data/route changes): `.theme-toggle` 40→44px, `.btn-sm` 40→44px, `.chip` `min-height:44px` (two definitions), `.add-btn` 36→44px, `.sb-slot` `min-height:44px`. Touch-target findings dropped from 2445 to 1970 and the per-template max from 51 to 30.
- ✅ Rebuilt, regenerated all 92 thumbnails with `--force`, and re-ran the audit. Contrast figures are documented as indicative because gradient/image/rgba backgrounds cannot be measured exactly automatically.
- ✅ Owner approved only the typography fix: body-ish copy in the shared renderer and template-specific rules was raised to `1rem` (16px). Small-text elements fell from 2239 to 466 (-79%, max 48→15 per template); intentionally small micro-labels (`.form-note`, `.ba-hint`, `.doctor-exp`, `.trust-item`, footer links) were left alone. Rebuilt, regenerated all 92 thumbnails and re-audited; `audit.md` regenerated with final numbers and per-template table. Browser QA on store/saas at 360px: paragraphs 16px, no overflow.
- ⏳ Not applied (owner chose not to): 44px language/footer links, muted-palette contrast changes, Lighthouse installation/run.
- 🚀 **Deployed 2026-11-28** after owner said «ارفع»: commit `6a36779` pushed to `origin/main` (128 files; owner's untracked `.agents/`, `AGENTS.md`, `skills-lock.json` deliberately excluded). Vercel prod deployment `aos-tech-store-fwiic6rik-ayoubikhlefs-projects.vercel.app` is Ready/Production and holds all aliases (`aos-tech.store`, `www.aos-tech.store`, `aostech.vercel.app`). Two earlier deploy attempts failed with `Not authorized` / `Upload aborted`; the third succeeded.
- ✅ Production QA: hero promo shows «اكتشف أدوات الذكاء الاصطناعي لتطوير تجارتك الإلكترونية» and the old sentence is gone; `/create-website` shows search, 9 category chips with counts, 24 cards + «عرض المزيد (67)», real thumbnails, and the preview modal opens `/templates/store/`; premium card copy 15px with 18px heading; 360px dark mobile has no horizontal overflow. Render auto-deploy confirmed: `/api/site-factory/public/template-preview/store/assets/site.css` and `/templates/store/assets/site.css` both contain 77 `font-size:1rem` rules from the new renderer.
- ⚠️ Still blocked: PayPal Live receipt with a separate buyer account (monthly plan ~14 USD) - unchanged.

## Session 2026-11-28 — owner free access (ayoubikhlef112@gmail.com)
- Owner asked that logging in with their email grants free access to all AI tools and subscriptions. Implemented backend bypass in `server/src/services/subscription.ts`: `getActiveSubscription` returns a synthetic active yearly subscription (endsAt null → "اشتراك دائم") for that email; `resolveAiAccess` grants full access; `resolveSiteCopyAccess` bypasses the daily cap. Added `isOwnerUser` helper. Frontend `AiToolsPage` early-returns subscribed state for that email to avoid paywall flash. Server tsc and frontend build pass.
- 🚀 **Deployed 2026-11-29** after owner said «ارفع»: commit `6a21174` pushed; Vercel prod deployment `aos-tech-store-c6sbvlamu-ayoubikhlefs-projects.vercel.app` is Ready/Production and holds all aliases (initial attempts failed with `fetch failed`, succeeded with `--force`). Render auto-deployed the backend.
- ✅ Production verified: frontend bundle `AiToolsPage-CWA8mPv3.js` contains the owner email early-return; `/ai-tools` loads. Backend bypass is server-side and activates when the owner logs in with `ayoubikhlef112@gmail.com`.
- ⚠️ PayPal Live receipt test with a separate buyer account (monthly plan ~14 USD) still blocked.

## Session 2026-11-28 — iframe "refused to connect" fix
- Owner reported that clicking the eye icon above a template showed "aos-tech.store refused to connect." Root cause: Vercel's global CSP had `frame-ancestors 'none'` + `X-Frame-Options: DENY` applied to every route, including `/templates/*`, so the new preview modal's iframe was blocked in production (local dev had no such headers).
- ✅ Added a `/templates/(.*)` header block in `vercel.json` with `X-Frame-Options: SAMEORIGIN` and a CSP using `frame-ancestors 'self'`, and excluded `templates` from the global carve-out regex (`/:path((?!landing-preview|templates).*)`). Committed `071b806`, pushed, deployed (`aos-tech-store-1x7k438ae-...`, aliases restored).
- ✅ Production verified: `/templates/store/` now returns `SAMEORIGIN` + `frame-ancestors 'self'`; the modal iframe loads the full template (Arabic content rendered, `hasRefused: false`). No console errors.

## Session 2026-11-28 — distinct images per template (owner request)
- Owner noticed several template previews showed identical photos, making two sites look the same. Investigation (`images.ts`, `demo.ts`, `defaults.ts`) showed 92 previews shared only 45 photo sets; 70 slugs fell into 23 shared sets; 19 of 29 cover URLs reused by ≥2 slugs. Customer sites were NOT affected (they upload their own photos; demos do not flow into customer configs).
- ✅ Added slug-keyed cover assignment + per-template photo rotation in `server/src/site-factory/demo.ts` (`overrideInterior`, `preferredGroups`, `slugHash`, `buildCoverMap`), applied in `buildDemoConfig` after seed resolution. Added `photoId()` helper to `images.ts`. Covers now 92/92 unique and full image sets 92/92 unique (verified by hashing all Unsplash ids per rendered preview). Before/after slider templates keep their first two gallery images paired.
- ✅ Rebuilt, regenerated all 92 thumbnails with `--force`, no failures. Browser QA: no broken images, no horizontal overflow, real distinct previews.
- 🚀 **Deployed 2026-11-28** after owner said «ارفع»: commit `250f380` pushed to `origin/main` (97 files: demo.ts/images.ts overrides + regenerated thumbnails). Vercel prod deployment `aos-tech-store-rche13x8k-ayoubikhlefs-projects.vercel.app` is Ready/Production and holds all aliases (`aos-tech.store`, `www.aos-tech.store`, `aostech.vercel.app`). Two deploy attempts failed (`fetch failed`); the third succeeded after upgrading Vercel CLI to v68.
- ✅ Production QA: hero promo link now goes to `/ai-tools`; template covers are 92/92 distinct (verified on lawyer/lawyer-corporate and personal-trainer/yoga-studio pairs); `/create-website` gallery shows 24 cards + search/chips; 360px dark mobile has no horizontal overflow. Render auto-deploy confirmed (live preview CSS contains the typography rules).
- ⚠️ Still blocked: PayPal Live receipt with a separate buyer account (monthly plan ~14 USD) — unchanged.

## Session 2026-11-29 — agent skills installed (dev tooling only)
- Owner asked to install five skill packs into OpenCode. Ran `npx skills add <repo> -a opencode` for: `pbakaus/impeccable`, `nextlevelbuilder/ui-ux-pro-max-skill`, `jakubkrehel/make-interfaces-feel-better`, `vercel-labs/agent-skills`, `AbdelrahmanEL-gendy/claude-arabic-rtl`.
- ✅ All installed into `.agents/skills/` and recorded in `skills-lock.json` (39 skills total). Notable ids: `impeccable`, `ui-ux-pro-max`, `ui-styling`, `design`, `design-system`, `brand`, `banner-design`, `slides`, `make-interfaces-feel-better`, `arabic-rtl`, `vercel-react-best-practices`, `vercel-composition-patterns`, `vercel-react-native-skills`, `vercel-react-view-transitions`, `vercel-optimize`, `vercel-cli-with-tokens`, `deploy-to-vercel`, `web-design-guidelines`, `writing-guidelines`.
- ⚠️ `.agents/skills/`, `AGENTS.md` and `skills-lock.json` stay untracked — do NOT commit them (owner's local agent setup). No app code, routes, or deploy config changed.
- Next: none required; skills load automatically when a matching task comes up.

## Session 2026-11-29 — dark-mode plan cards (DEPLOYED)
- Owner: "حسن في شكل الموقع لانو البطاقات الجديدة تبع الباقات غير متناسقة مع خلفية اللون الأزرق تبع dark mode". The plan cards were white brutalist slabs (white body + black header + black borders) on the `#070c18` navy background, and the free tier was a separate soft white `PricingCard` — two card languages in one row.
- ✅ `src/app/components/BrutalistCard.css`: new `.dark` block (light mode untouched) — body `#0d1a2d`, 2px `#26436e` border, blue-steel radial header, `#8fb6ff` icons, `#a8bad6` body copy, `#0b5ed7` action bar, blue offset shadow + blue scanline, dark back face, `border-width` pinned at 2px on hover so it no longer jumps 2→8px.
- ✅ `src/app/components/SubscriptionPage.tsx`: free tier now uses `BrutalistCard` (Sparkles icon, same frame, `window.location.assign('/ai-tools')`), so all four plans share one card language; grid changed `lg:grid-cols-3` → `xl:grid-cols-4` so the four cards fill one row (no orphan card). `PricingCard.tsx` is now unused but left in the repo.
- ✅ `src/app/components/BrutalistCard.css`: `.uv-brut-card--cta` keeps the action bar visible on ≤640px for the free card (paid cards stay whole-card-tap).
- ✅ Verified with Playwright + mocked `/api/subscription/plans` at 1440/1280/1024/768/390, dark and light: equal card heights, one row at ≥1280, 2×2 below, no overflow, free card CTA visible on mobile. `npm run build` passes; `npx tsc --noEmit` shows only the known `capture-error.ts` errors.
- ✅ **Deployed 2026-11-29** after owner said «ارفع»: commit `f531111`, pushed to `origin/main`, Vercel prod deployment `aos-tech-store-cj729ac9e-ayoubikhlefs-projects.vercel.app` aliased to `https://aos-tech.store`. Production QA: 4 cards, `rgb(13, 26, 45)` body, `rgb(38, 67, 110) 2px` border, `.uv-brut-card--cta` present, dark CSS bundle live; checked at 1440px and 390px. Light mode unchanged. Impeccable detector: only the two pre-existing findings in `BrutalistCard.css` (Helvetica font stack, bounce easing in the flip).

## Session 2026-11-29 — WhatsApp order/service confirmation with image (DEPLOYED)
- Owner watched a Zimam promo video and wanted the same: WhatsApp reaches the customer to confirm an order/service **with the product/service image**, so he does not phone the customer. Choices confirmed: free + strong + no owner setup, all order kinds, language per customer.
- Approach chosen: reuse the **already-existing** `WHATSAPP_WEBHOOK_URL` channel (no new paid provider, no Meta signup forced on owner). New `server/src/services/whatsapp.ts` layer `sendConfirmation()` tries: (1) Graph API with approved `order_confirmation_<lang>` template + IMAGE header when `WHATSAPP_PHONE_NUMBER_ID` + token exist, (2) any other webhook with an `image` message + localized caption, (3) zero-setup `wa.me` link whose text embeds the hosted image URL so WhatsApp shows a real image preview and one tap sends it. Checks `res.ok` (old code did not).
- New `server/src/services/confirmation.ts` resolves the image: product order → `aos_products` catalog by `catalogProductId`/name (`image`/`images[0]`, relative → `PUBLIC_SITE_URL`); digital-service order → `/aos-logo.png`; site request → `/thumbs/<templateSlug>.webp` (the actual site design). Language: Arabic script → ar, French accents → fr, else en; site requests use their stored `language`.
- Triggers: Admin changes an order to `processing`/`completed` → Admin.tsx calls the new endpoint; Admin confirms a site request → SiteFactoryTab.tsx calls it; PayPal order capture and PayPal site-deposit confirmation call the server service directly (no admin UI). Manual WhatsApp buttons added in both Admin views for resend. Server-side status hooks were deliberately **not** added to avoid duplicate sends.
- New route `GET /api/whatsapp/config` (public config) and `POST /api/whatsapp/confirmation` (admin only) mounted in `server/src/index.ts`; `whatsapp-templates.json` gained 3 `order_confirmation_{ar,fr,en}` IMAGE-header templates; `server/.env.example` documents `WHATSAPP_PHONE_NUMBER_ID` / `WHATSAPP_CLOUD_TOKEN` / `PUBLIC_SITE_URL`.
- QA: server `tsc --noEmit` clean, `npm run build` clean, frontend `npm run build` clean. Node QA with a local fake webhook proved image payload + caption + `sent:true` and the no-webhook wa.me fallback contains the image URL and localized items. Playwright with mocked API proved both Admin and site-factory WhatsApp buttons render, open the wa.me tab and produce no console errors.
- 🚀 **Deployed 2026-11-29** after owner said «ارفع كل شيء بدقة»: commit `bc97dba`, pushed to `origin/main` (11 files, +474). Vercel prod `aos-tech-store-a5zd233qb-ayoubikhlefs-projects.vercel.app` is Ready/Production and holds the aliases (`aos-tech.store`); Render auto-deployed the backend.
- ✅ Production verified: `GET /api/whatsapp/config` → `{"configured":false,"provider":"link"}` on both `aos-tech.store` and the Render origin; unauthenticated `POST /api/whatsapp/confirmation` → 401 (no test messages sent); production `Admin-mZySodiS.js` chunk contains `/whatsapp/confirmation` and the Arabic button copy; `/subscription` still shows 4 cards with `rgb(13,26,45)` bodies. Only console noise is the known Cloudflare Insights CSP notices.
- ⚠️ Remaining (owner-side, optional): Render has no `WHATSAPP_WEBHOOK_URL` set yet, so the live path is the one-tap wa.me fallback. Setting that existing webhook/Graph env on Render (and approving the 3 `order_confirmation_*` templates in Meta) flips `configured:true` for hands-free sending with no code change.

## Session 2026-11-29 — Zimam-style confirmation + customer confirm/reject (DEPLOYED, Meta setup blocked)
- Owner tested from a phone and saw the old English message with empty squares instead of emoji; then sent the Zimam screenshot and said «اعملها نفس ما في الصورة بالضبط». Chose: Arabic always, and the customer replies «تأكيد» or «رفض».
- ✅ `whatsapp.ts`: `messageFor()` rewritten to the screenshot shape — image link preview on top, `مرحباً <name>، هذا المنتج من متجرنا AOS Tech Store، مخصص للبيع بالتجزئة.`, bullet items, `السعر: X د.ج شامل الضريبة.`, `رقم الطلب: #<ref>`, `تأكيد الطلب: ردّ بـ «تأكيد» أو «رفض».`, no emoji (fixes the empty squares). Graph templates now use IMAGE header + 5 body vars + 2 QUICK_REPLY buttons (`CONFIRM_ORDER` / `REJECT_ORDER`); generic webhook gets the same two buttons via `interactive`. `sendConfirmation()` returns the provider `messageId` and records a pending row; new `sendPlainWhatsApp()` for follow-ups. Fixed a real phone bug: `+213 06…` used to become `213069…` — new shared `whatsappNumber()` strips the trunk zero, applied to all three senders.
- ✅ New `server/src/services/whatsappConfirmations.ts`: boot-created `WhatsAppConfirmation` table (id, orderId/siteRequestId, phone, reference, messageId, status), record/find/mark helpers, HMAC-SHA256 signature verification with `WHATSAPP_APP_SECRET`.
- ✅ New `server/src/routes/whatsappWebhook.ts` mounted at `/api/whatsapp/webhook`: Meta GET handshake (`hub.verify_token`), signed POST, Arabic/French/English keyword + payload parsing, updates order `processing`/`cancelled` (with stock restoration via exported `restoreOrderStock`) or site request `confirmed`/`rejected`, writes status events and sends an Arabic follow-up. Boot calls `ensureWhatsAppSchema()`.
- ✅ `whatsapp-templates.json` updated with the 3 `order_confirmation_*` templates (image header, 5 vars, quick replies); `server/.env.example` documents `WHATSAPP_APP_SECRET` + `WHATSAPP_WEBHOOK_VERIFY_TOKEN`.
- QA: server tsc + build clean; Node QA confirmed the Arabic text has «تأكيد الطلب», price, ref, no emoji squares, image link, two buttons, messageId, `213699123456` normalization; mini-Express QA confirmed webhook GET 200/403, unsigned POST 401, signed POST 200. Frontend unchanged.
- 🔧 **Meta progress 2026-11-29 (owner entered app-creation password in browser):** app **AOS Tech Store** created, App ID `1672556027855100`. Old creation flow (`developers.facebook.com/apps/create/`, type Business, business portfolio OPTIONAL) bypassed the earlier "no businesses available" blocker. App Secret read from Basic settings and set on Render as `WHATSAPP_APP_SECRET` (value kept only in the local temp file `meta-app.json`, never in git/chat); generated verify token set as `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, Render rebuilt. In the app's Webhooks product, selected *Whatsapp Business Account*, set callback `https://aos-tech.store/api/whatsapp/webhook` + verify token, clicked Verify & Save (subscription removal button became enabled → verified), and subscribed the `messages` field. Live verification: `GET /api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=<token>&hub.challenge=aosTest123` returned `200 aosTest123`.
- ⚠️ **Still blocked:** WhatsApp onboarding (Whatsapp Business Account → البدء السريع → متابعة) repeatedly returns «تعذّر إكمال التأهيل / تم حظرك مؤقتًا من القيام بهذا الإجراء» and the retry toast «لم يكن ممكناً إكمال العملية، يرجى المحاولة لاحقاً», on both portfolios and after ~1 hour. Without onboarding there is no Phone Number ID or access token, so `WHATSAPP_WEBHOOK_URL` / `WHATSAPP_PHONE_NUMBER_ID` cannot be set yet and outbound auto-send stays off. Owner must retry later (or contact Meta support) and then supply Phone Number ID + token; all other wiring is done.
- 🔍 **2026-11-30 diagnosis:** network capture of the failing «متابعة» shows GraphQL `useCreateWAMETestAccountsMutation` (doc_id 33938167882497007, business_id `123263082894892`) failing with **error 2859015**, summary «حسابك مُقيّد حاليًا», api_error_code 10, path `xfb_create_wame_test_account`, Meta help article 422289316306981 ("Troubleshoot a Disabled or Restricted Account"). So it is an account-level restriction on creating WhatsApp test accounts, not a UI/app bug. Business Support Home shows **no open account/asset issues** (no appeal button available). Both portfolios (`Royz الجزائري`, `ayoub ikhlef`) show "No Messaging accounts added".
- 🔄 **Alternative path found:** Meta Business Suite → Settings → Messaging accounts → إضافة → Create a new Messaging account → new WhatsApp account, with name `AOS Tech Store` and category `تسوق وبيع بالتجزئة`. This wizard reaches a Google **reCAPTCHA** gate before it can create the WABA. `browse.handoff` returns `timeout` immediately in this environment, so the owner must tick «I'm not a robot» themselves in the visible Brave tab `wa-onboard`. Owner confirmed they want to register the **current store number** (note: it must be removed from the WhatsApp consumer app first, and its chat history will be lost). Form is filled and left waiting at the captcha.
- ✅ **2026-11-30 tappable confirm/reject (owner: "لا يمكنه الضغط على تأكيد أو رفض"):** the wa.me fallback had no native buttons because those need an approved WABA. Added signed one-tap decision links to every confirmation message: `server/src/services/whatsappConfirmations.ts` now stores a random short `code` on the runtime `WhatsAppConfirmation` row (ALTER TABLE at boot) and exposes `decisionToken`/`readDecisionToken` (HMAC-SHA256 with `WHATSAPP_APP_SECRET`); `whatsapp.ts::messageFor()` appends Arabic (or FR/EN) «اضغط لتأكيد الطلب» / «أو اضغط لرفض الطلب» links, and records the pending row even in link mode; `routes/whatsappDecision.ts` serves `GET /api/whatsapp/c/<token>` (confirmation screen only — link scanners must not mutate) and `POST` (applies the same `applyDecision()` used by the webhook: order → processing/cancelled + stock restore, site request → confirmed/rejected, then marks the row). Exported `applyDecision` and mounted the router in `index.ts`. Committed `5057c7d` and pushed; Render redeployed. QA: server tsc/build clean; token tampering rejected; production GET with a well-formed token for a nonexistent code returns the Arabic «تمت المعالجة» page (UTF-8 correct, no-store). The customer now taps a link, then one button. Old messages already sent (e.g. #01b9cc90) have no links — resend the confirmation from Admin. Native quick-reply buttons still require the Meta WABA.
- ✅ **2026-11-30 follow-up (owner: "اكدت الطلب لكن تخرج قيد المعالجة" + "هل تقدر تحط صورة المنتج في الرسالة"):** `processing` is the intended DB state for a customer confirmation (no `confirmed` order enum), so the Admin UI now labels it `مؤكد - قيد المعالجة` / `Confirmé - En cours` / `Confirmed - Processing` in the badge, stats card and filter (`src/app/components/Admin.tsx`, 3 labels). wa.me cannot attach media, so added `GET /api/whatsapp/preview/:code` (`routes/whatsapp.ts`) returning an HTML page with `og:image`/`og:title`/`og:description` built from the pending row; `whatsappConfirmations.ts` stores `imageUrl` + `title` (ALTER TABLE at boot) and `messageFor()` uses the preview URL in place of the raw jpg, so WhatsApp renders the product photo as a real preview card. Committed `85cc213`, pushed, Render + Vercel prod deployed (`aos-tech-store-hy1rteulk-...`); verified live og tags, product image URL returns 200 image/jpeg, and the live Admin chunk contains the new label.
- ⏰ **2026-11-30 auto-confirmation timer (owner: "حاب لما توصل الطلبية الى لوحة الأدمين ترسل رسالة التاكيد ... بـ 15 دقيقة"):** new `server/src/services/confirmationScheduler.ts::sendDueConfirmations()` scans `Order` + `SiteRequest` rows still `new`, older than `WHATSAPP_CONFIRM_DELAY_MINUTES` (default 15), with no `WhatsAppConfirmation` row, and calls `sendOrderConfirmation`/`sendSiteConfirmation` (max 10 each per run). DB-driven so Render restarts/sleep do not lose it; run once at boot + every 2 minutes from `index.ts`. Env key documented in `.env.example`. Committed `9ccb464`, pushed, Render deploy `[k5bdj]` live with no query errors. ⚠️ With `provider:'link'` (current state, no WABA) this only *prepares* the Arabic message/link — it cannot push it to the customer's phone until Meta onboarding is completed, so the owner still has to tap the WhatsApp button.
- 🔧 **2026-11-30 Meta progress (owner pasted «لم يستوفي نشاطك التجاري متطلبات سياسة واتساب… أضف معلومات الاتصال»):** in Business Suite → info of portfolio `Royz الجزائري` (id `123263082894892`) filled and saved legal name `AOS Tech Store`, country Algeria, address `Cité Asslam`, city `الطاهر`, state `جيجل`, postal `18000`, phone `0674113290`, website `https://aos-tech.store`. Tax ID field is optional — left blank and save succeeded. Personal contact email on the portfolio is `ayoubikhlef112@gmail.com`. After this, the Business Suite wizard passed the earlier policy/captcha gate and reached «اختر الرقم الذي تريد استخدامه» (display name / add new number). Developer quickstart still returns error 2859015 (account restriction), so only the Business Suite path works.
- ⚠️ **New hard blocker:** entering the store number `+213 674 113 290` in the wizard returns «لا يمكن ترحيل رقم الهاتف — This phone number is already in use by another WhatsApp account. Moving a phone number between WhatsApp accounts isn't supported» (even when choosing phone-call verification). Owner confirmed earlier the number was free, but Meta says it is attached to another WhatsApp account. To continue, the owner must either free the number by deleting it from that WhatsApp app/history, or supply a different, unused number for the Cloud API. WABA/token still unavailable; `provider:'link'` unchanged.
- 📱 **2026-11-30 new number:** owner supplied a fresh number `+213 667663807` (their own new SIM, not registered on WhatsApp). In Business Suite wizard: name `AOS Tech Store`, category `تسوق وبيع بالتجزئة`, «إضافة رقم جديد» → DZ +213 / `667663807` → SMS verification; Meta showed «تم إرسال الرمز بنجاح» and the 6-digit code screen is open. Waiting for owner to read the code from that phone. (Meta also showed the two choices «استخدام اسم عرض فقط» vs «إضافة رقم جديد» — we chose the latter.)
- 🖼️ **Image preview fix (owner showed screenshot where the link card had no photo):** the preview page used `findConfirmationByCode()` which filters `status='pending'`, so an already-answered code fell back to `/aos-logo.png`. Added `findConfirmationByCodeAny()` for previews and embedded `?img=<encoded product image>` in every new preview link so the photo survives even if the row is gone. Commits `cdaa45f` + `3213b5a`, pushed, Render redeployed; live preview with `?img=` returns `og:image=https://aos-tech.store/products/01.jpg` (800x800 JPEG). Old forwarded messages without `?img=` still show the logo — resend the confirmation from Admin to get the fixed format.
- ⏸️ **PAUSED 2026-11-30 at owner's request, continue tomorrow.** Big progress: the WhatsApp account now EXISTS in Business Suite — phone `+213 667663807`, display name `AOS Tech Store`, status **معلق (pending)** (Meta AI: display name review up to 5 business days + business portfolio not verified); Messaging account id `182933348190709`, WABA asset id `1029915616795359` (from `whatsapp_business_presence?selected_asset_id=...`). `Phone Number ID` still unknown. Meta does NOT send the verification code to the agent — it goes by SMS to the owner's phone; the earlier wizard reset to step 1 after the code was sent, but the account got created anyway.
- 🔑 **Token attempt:** Graph API Explorer (app AOS Tech Store, permissions `whatsapp_business_management` + `whatsapp_business_messaging` + `business_management`) generated a user token; the first token the owner pasted was invalid (`190 The access token could not be decrypted`). A fresh token was generated afterwards but NOT yet exchanged/tested (short-lived tokens expire, so regenerate tomorrow). Script `server/scripts/wa-discover.mjs` (local-only, not committed) exchanges the token for a long-lived one with the app secret and lists businesses/WABAs/phone numbers. System-users page «+ إضافة» is disabled (likely because the business is unverified), so the user-token route is the fallback.
- ➡️ **Exact next step tomorrow:** regenerate a fresh token in Graph API Explorer → immediately run `node server/scripts/wa-discover.mjs` → read Phone Number ID + WABA ID → set on Render `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN` (long-lived), `WHATSAPP_WEBHOOK_URL=https://graph.facebook.com/v21.0/<PHONE_NUMBER_ID>/messages`, `PUBLIC_SITE_URL=https://aos-tech.store` → verify `/api/whatsapp/config` returns `provider:'graph'` → submit the 3 `order_confirmation_*` templates → one real send + one confirm/reject test. Owner asked: tell them as soon as completion is near.
- 🚀 **Deployed 2026-11-29** after owner said «اضبط meta على render … وارفع جميع التعديلات»: commit `be6d9ae` pushed to `origin/main`, Vercel prod `aos-tech-store-j50y4icqw-ayoubikhlefs-projects.vercel.app` aliased to `aos-tech.store`, Render auto-deployed. Production verified: `/api/whatsapp/config` → `{"configured":false,"provider":"link"}`, `/api/whatsapp/webhook` → 403 without verify token (route live, not 404). The wa.me fallback now sends the exact Arabic Zimam-style text; automatic sending and inbound replies remain off until Meta is wired.
- ⚠️ **Meta setup blocked by an account gate:** browse is connected and both Meta/Render dashboards are logged in, but Meta's app-creation wizard stops at «أي حافظة أعمال تريد ربطها بهذا التطبيق؟» with «لا تتوفر أنشطة تجارية» even though Business Suite lists two portfolios (`ayoub ikhlef` id 849629495161163 and `Royz الجزائري` id 683447104856215) and the owner has full access. Tried both the plain creation flow and the Business-Manager-linked flow; both refuse. Also, a real WhatsApp business number requires Meta business verification + phone-code ownership, and template approval is a Meta review step — none can be completed by the agent. Owner must create/verify an eligible Business Portfolio, finish the app with the «التواصل مع العملاء عبر واتساب» use case, add the business phone number, then give the agent: App ID, App Secret, Phone Number ID, access token, and chosen verify token. The agent can then set on Render `WHATSAPP_WEBHOOK_URL`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_APP_SECRET`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, point Meta webhook to `https://aos-tech.store/api/whatsapp/webhook`, submit the 3 templates and verify end to end.
- ✅ **2026-12-01 WhatsApp Cloud API CONNECTED (same session, resumed):**
  - Real IDs discovered through the Graph API (`me/businesses` → portfolio `Royz الجزائري` `123263082894892` → WABA **`1829331348190709`** → phone **`1379826385223061`**, display `+213 667 66 38 07`, `verified_name` `AOS Tech Store`, `code_verification_status` VERIFIED, `name_status` AVAILABLE_WITHOUT_REVIEW).
  - `POST /{waba}/subscribed_apps` → success (app `1672556027855100` subscribed).
  - `POST /{phone-number-id}/register` with a 6-digit two-step PIN → `{"success":true}`; phone `status` moved from `PENDING` to **`CONNECTED`**, `account_mode` LIVE.
  - Render env set through the dashboard (Save, rebuild, and deploy): `WHATSAPP_PHONE_NUMBER_ID=1379826385223061`, `WHATSAPP_WEBHOOK_URL=https://graph.facebook.com/v21.0/1379826385223061/messages`, `WHATSAPP_ACCESS_TOKEN` (60-day user token generated in Graph API Explorer with `business_management` + `whatsapp_business_management` + `whatsapp_business_messaging`). `WHATSAPP_APP_SECRET` and `WHATSAPP_WEBHOOK_VERIFY_TOKEN` were already present, `PUBLIC_SITE_URL` already set.
  - Templates created through the API (image header sample uploaded via `/{app-id}/uploads`): `order_confirmation_ar`, `order_confirmation_fr`, `order_confirmation_en`, `order_status`, `order_status_fr` — all **PENDING** Meta review.
  - Code fix `1e2b0f8`: removed the `button` parameter components from the Graph template payload (Meta rejects parameters for QUICK_REPLY buttons; the tap arrives as the button text, which the webhook already parses). `whatsapp-templates.json` rewritten in the current `BUTTONS` format with example values.
  - User access tokens cannot be made permanent for this app (system-user creation returns `(#100) ... capability` and the Business Suite «+ إضافة» is disabled while the portfolio is unverified), so the 60-day token expires around **2027-01-30**; refresh then or finish business verification to get a system-user token.
  - ⏭️ Next: wait for template approval → confirm `/api/whatsapp/config` reports `provider:'graph'` → send one real confirmation and tap «تأكيد» / «رفض» → verify order `processing` / `cancelled` + stock restore.
  - ✅ `config` is live as `{"configured":true,"provider":"graph"}`; deploy `eb40760` Live. A direct Graph text to `+213 674113290` returned 200 with a `wamid` (test message «اختبار تقني من AOS Tech Store»), so the token + phone id + delivery path work.
  - ✅ `eb40760`: on a Graph failure caused by a template still in review (`132001`) or a parameter mismatch (`132000`), the pending row is deleted so the DB-driven scheduler retries the order after approval instead of leaving it stuck. Server `tsc` clean.
  - ⏳ Templates still `PENDING` (rejected_reason NONE) - waiting on Meta review.

## Session 2026-12-02 - WhatsApp templates approved + app Live + token renewed (DEPLOYED)
- [x] All five templates are **APPROVED** (`rejected_reason: NONE`): `order_confirmation_ar` `3777406945745539`, `order_confirmation_fr` `1859877591712944`, `order_confirmation_en` `1128705256797565`, `order_status` `925694287203810`, `order_status_fr` `1889492509074048`.
- [x] App switched to **Live**: Meta alert "AOS Tech Store switched to live mode" + confirmation email. Note: the dashboard header still renders "App Mode: Development" while the toggle/alert/email say Live - Meta UI bug; trust the alert/email.
- [x] 60-day token renewed via `oauth/access_token` exchange (expires ~**2027-01-30**), saved to Render `WHATSAPP_ACCESS_TOKEN`; manual deploy `db8060b` finished Live at 09:15 (2m 31s). Direct Graph sends with the new token returned 200 + `wamid` (TEST-001..004).
- [x] Webhook verified after deploy: app subscription `whatsapp_business_account` active on `https://aos-tech.store/api/whatsapp/webhook` with field `messages` v27.0; WABA `1829331348190709` subscribed; dashboard sample delivered (`[WhatsApp] Inbound text from 16315551181`); real status callback seen (`[WhatsApp] Status delivered for 213674113290`); signed synthetic POST -> 200.
- [ ] Business portfolio `Royz الجزائري` still cannot be connected: Meta returns "Your account is restricted right now. You have been temporarily blocked from performing this action." (temporary account restriction; retry later).
- [ ] Final end-to-end business test not run yet: create a clearly-labelled test order (or wait for a real one), let the scheduler send after `WHATSAPP_CONFIRM_DELAY_MINUTES` (default 15), tap «تأكيد الطلب» / «رفض الطلب», then verify order `processing` / `cancelled` + stock restore.
- [ ] Renew the token (or create a System User after business verification) before **2027-01-30**.
- Next step: retry the portfolio connection when the restriction clears, then run the test-order confirmation flow; keep `public/privacy.html` committed (required for Live mode).


## 2026-12-03 - Site template photos (Claude Code review + car-image bug fix)

### Completed
- [x] Reviewed what Claude Code committed for per-template photos + content (commit 250f380: images.ts library, demo.ts uniqueness, sitemap image normalization). Verified working tree state; nothing from Claude Code's template work was uncommitted.
- [x] Found & fixed: covers/images from wrong category (CAR images on pharmacy/medical/clinic/restaurant/store/visual templates). Root cause in server/src/site-factory/demo.ts buildCoverMap + rotation + secondary-group rotation + non-people team photos + ALL_COVER_IDS fallback. See PROJECT_MEMORY.md 2026-12-03.
- [x] Pharmacy template now uses only pharmacy/medical photos; every template uses category-appropriate photos; verified across all 92 built templates (no car leaks for non-automotive).
- [x] npx tsc --noEmit (server) clean; npm run build -> 92 templates / 1104 files; browser load /templates/pharmacy/ HTTP 200.
- [x] Included Claude Code's uncommitted sitemap changes (scripts/generate-sitemap.mjs normalizeImageUrl + regenerated public/sitemap.xml) in this push.
- [x] Included uncommitted LoginPage.tsx + TurnstileWidget.tsx changes (mobile-fast login, lazy Turnstile show prop); these were already deployed to Vercel earlier, not previously committed.
- [x] NOT committed: .agents/skills/, AGENTS.md, skills-lock.json (per project rules).

### Exact next step
- Deploy: commit & push to main, then run 
px vercel@latest --prod --yes (add --force on etch failed) so https://aos-tech.store serves corrected template images; re-verify /templates/pharmacy/ hero + products on live site.
- Re-run 
ode scripts/generate-sitemap.mjs + 
pm run build in deploy; confirm no licbplus.com.dz/car images in public/sitemap.xml.
- (Unchanged) WhatsApp end-to-end test-order flow; Meta portfolio restriction; token renewal before 2027-01-30.

## 2026-12-03 deploy result
- [x] Vercel prod deploy READY (https://aos-tech.store). Live /templates/pharmacy/ + /templates/medical/ HTTP 200, no car images.
- Exact next step (unchanged, separate): run the real WhatsApp test-order end-to-end; resolve Meta portfolio restriction; renew token before 2027-01-30.

## 2026-12-06 - 14th AI tool (product video) + premium landing pages

### Completed
- [x] Added `product-video` as the 14th seller tool: upload one product photo, pick reel/square/wide, style and duration, then export MP4 (WebCodecs + mp4-muxer) or WebM fallback locally.
- [x] AI is optional for this tool and writes only HOOK/TITLE/CTA/CAPTION/HASHTAGS; the photo is never sent to the server. Rendering/export stays available after the free trial; only AI copy is metered.
- [x] Fixed composition after frame review: price is a typographic line in the copy column, CTA ring no longer clips, and long names/hooks step down to fit instead of overlapping. Stress-tested all three formats with ~68-char names and ~82-char hooks.
- [x] Redesigned the landing-page generator: new `landingPageTemplate.ts`, five editorial themes (`aos`, `noir`, `editorial`, `sable`, `azure` + `auto`), script-free output, price integrated into the hero typography.
- [x] Updated every 13 -> 14 count in the app/server copy, SEO metadata and subscription feature text.
- [x] Tightened the landing-preview CSP: removed the unused jsDelivr/cdnjs script allowances.
- [x] Verified: server `npx tsc --noEmit` clean; frontend `npm run build` passes; MP4 8 s/1080x1920 (~5.1 MB) and WebM fallback 6 s export; landing preview 11 sections, all five themes, no overflow; no console/page errors.
- [x] Root `npm run typecheck` still only fails on pre-existing `src/lib/capture-error.ts` errors (`@sentry/nextjs`, `process`).

### Deployed
- [x] Committed `95ba23c`, pushed to `origin/main`, deployed `npx vercel@latest --prod --yes` (deployment `dpl_5WMu8TW1vTTixWJWhJADHUNrjUMY`), aliased to `https://aos-tech.store`.
- [x] Live verification: title "14 أداة ذكاء اصطناعي", 14 `.uv-brut-card` cards, live video studio exported a 6 s 1080x1920 MP4, landing preview rendered with the product image and all 6 theme chips (switch to `noir` worked), `/api/ai/generate` accepted `product-video` with 200 `mock:false`, preview CSP is `script-src 'unsafe-inline'`, main CSP has `media-src 'self' blob: data:`.
- [x] Do not commit `.agents/skills/`, `AGENTS.md`, `skills-lock.json`, `test_prod_full_flow.cjs` or `server/scripts/wa-*.mjs` (local tooling/secrets tests, per project rules).

### Exact next step
- None for this feature. Optional follow-up: add `https://static.cloudflareinsights.com` to the global CSP `script-src` if the owner wants to silence the known Cloudflare Insights console notice.

## 2026-12-06 - Product video without VIDEO_MODEL

- [x] Made product-video generation work without VIDEO_MODEL/server video provider by falling back to local browser render (image + description -> exported video) when server video job is unavailable/not configured.
- [x] Kept existing local Export button behavior.
- [x] Typecheck: only pre-existing src/lib/capture-error.ts errors remain.
- Next step: deploy this commit to Vercel and manually test /ai-tools product-video with image+description when server VIDEO_MODEL is absent.

## 2026-12-06 - Complete ad video

- [x] Made local product-video output closer to a complete ad: default 15s, adds narration audio via TTS+compose when available, still works without VIDEO_MODEL.
- [ ] Manual QA on live /ai-tools: upload product image + description, export video, confirm 9:16 ad plays with audio and CTA.

## 2026-12-08 - Phone entrance loader (neon GIF, once per tab)

### Completed
- [x] Replaced the phone loader card with the full-screen neon GIF entrance: centered `contain` GIF over a blurred still backdrop, dark bottom gradient, green/teal progress bar 0-100 and percentage, tagline removed.
- [x] Added `public/entry-guard.js` (sessionStorage `aos-entry-shown-v1`) and `html[data-aos-entry]` gating so the loader appears only on the first entry per tab; internal navigation and reloads skip it and do not fetch the GIF.
- [x] Kept it phone-only: desktop removes the loader while parsing and never requests the GIF or backdrop.
- [x] Service worker v16 with `/entry-guard.js` precached; the 633 KB GIF is intentionally not precached.
- [x] Verified locally at 320x568, 360x800, 390x844, 412x915 and 568x320 (layout, OCR, GIF requests, no overflow) and on production mobile/desktop; `npm run build` passes; no page errors.
- [x] Committed `f0fc2ed`, pushed to `origin/main`, deployed `dpl_4xTJk9H58P6f5g5sJD9jFgsivkjb` to https://aos-tech.store.

### Exact next step
- None for this feature. Optional: if the 633 KB GIF feels heavy on slow mobile connections, re-encode it smaller or show a lightweight poster until it loads.

## 2026-12-08 - Loader redesign v2 (local, awaiting approval)

### In progress
- [x] Replaced the low-resolution GIF with a procedural canvas scene (vector shield/lock/check, rings, particles, scanline, status text) drawn at the device pixel ratio up to 3x.
- [x] Kept the first-entry-per-tab gate, phone-only behavior, progress bar and no-tagline rule.
- [x] Verified 320x568, 360x800, 390x844, 412x915 and 568x320; no bitmap requests; desktop and internal navigation unaffected.
- [ ] Owner review of the new visual direction. Current proposal is local only and not deployed.
- Exact next step: collect feedback (keep the shield or change the motif, English status text or remove it, motion level), then commit/push/deploy if approved.

## 2026-12-08 - Entrance loader removed

### Completed
- [x] Owner asked to remove the entrance screen and enter the site directly. Deleted the `#aos-loader` markup/CSS, the `entry-guard`/`boot-guard`/`aos-loader` script tags and the `data-aos-entry` gate.
- [x] Moved the SEO fallback rewrite anchor to `<!-- aos-seo-fallback-end -->` in `vite.config.ts` and `api/product-page.ts`.
- [x] Service worker v18; no loader scripts in precache.
- [x] Verified locally and live: no loader node, no loader asset requests on mobile/desktop/internal navigation, app renders normally.
- [x] Committed `74efe7b`, pushed to `origin/main`, deployed to https://aos-tech.store.

### Exact next step
- None. The entrance loader is fully removed.

## 2026-12-08 14:30 - APLTech product import

- [x] Imported 564 CSV products (with images) into live store DB; verified 572 total products in production API.
- [ ] Review imported category guesses/names in admin panel (some items defaulted to accessories; variant rows were merged as separate products with inherited image).

## 2026-12-08 14:56 - Products pagination

- [x] Made pagination compact/consistent (windowed pages + ellipsis + icon arrows, responsive). Deployed and verified on mobile/desktop.

## 2026-12-08 15:12 - APL-564

- [x] Removed APL-564 from live products DB; restored 40 APL rows lost to a stale overwrite before deletion; final API count 571.

## 2026-12-09 - Scroll performance + order sheet + catalog restore

### Completed
- [x] Removed the continuous `animate-blob` background animation and reduced its blur; removed `backdrop-blur-xl` from the sticky header.
- [x] Rewrote `ScrollProgress` to update the DOM through a ref instead of re-rendering on every scroll frame.
- [x] Limited `TiltedCard` 3D/perspective/will-change and pointer handlers to fine-pointer devices; removed the ambient `BrutalistCard` scanline animation.
- [x] Removed decorative backdrop blurs and the product-image `mix-blend-mode: multiply`; bumped the service worker to v19.
- [x] Hardened the order sheet: `minmax(0,1fr)_360px` grid, `min-w-0` on columns/fields, `overflow-x: hidden`, `border-s` divider, `max-w-5xl`.
- [x] Playwright performance check (4x CPU, full-page scroll): desktop long tasks 329 -> 0 ms, p95 50 -> 27.9 ms; mobile long tasks 587 -> 51 ms, p95 50 -> 33.3 ms.
- [x] Verified order sheet at 1156, 1024 and 390 px: columns 662/360, 614/360 and 388/388, no horizontal overflow. Production matches.
- [x] Restored the catalog from 445 to 571 products with `--only-missing`; 563 APL SKUs, no `APL-564`, 0 missing images, all 563 CSV rows present, no duplicate IDs.
- [x] Committed `2738e19`, pushed to `origin/main`, deployed `dpl_B7bsuZ4Bc3AVyiGGpciJHHxrMVoa` to https://aos-tech.store, verified service worker v19 and 48 pagination pages live.
- [ ] Review imported category guesses/names in the admin panel (still open from 2026-12-08).
- [ ] Remember the admin stale-save risk: refresh the admin catalog before saving after any direct DB import.

## 2026-12-09 - Pagination scroll to products

- [x] When changing product page number, the page scrolls to the start of the `#products` section (96px header offset, reduced-motion aware).
- [x] Verified locally and on production (`afterY` scroll to ~1047, `#products` top 96px, active page updated).
- [x] Commit `dc6b589`, deployed to https://aos-tech.store.
- [x] Follow-up: scroll target changed to the first product row (`.product-grid .product-card`) instead of the section heading; verified locally and on production (`cardTop` 96px). Commit `797f05f`, deployed.

## 2026-12-09 - Duplicate product cleanup

- [x] Checked live catalog: 559 products, no `APL Tech` brand/name text, but 49 duplicate-image groups (92 duplicate rows).
- [x] Removed 92 duplicate products from production `aos_products` (kept one base product per shared image). Result: 467 products, 0 duplicate-image groups, 0 missing images.
- [ ] If the admin panel is still open from before cleanup, refresh it before saving to avoid re-uploading duplicates.

### Exact next step
- None for this fix. Optional follow-up: review the auto-guessed categories in the admin panel, then save once from a freshly refreshed tab.

## 2026-12-15 - Template card thumbnails matched to their businesses

- [x] Diagnosed the mismatch: `public/thumbs/*.webp` were stale screenshots (2026-11-28) taken before the 2026-12-03 demo-photo fix.
- [x] Rewrote photo selection in `server/src/site-factory/demo.ts` (tight category groups, per-slug trade overrides, hand-picked covers, least-used rather than first-free, distinct galleries, real showroom photography preserved).
- [x] Cleaned `server/src/site-factory/images.ts` (`office` no longer contains a construction site; `estate`/`construction` reordered).
- [x] Rebuilt `dist/templates/` and regenerated all 92 thumbnails (`node scripts/generate-thumbs.mjs --force`, 0 failed).
- [x] Reviewed all 92 cards on contact sheets and fixed the leftovers (pizzeria, restaurant-mediterranean, construction, electrician, agency, video-production, pest-control, dental-center, private-clinic, moving-service, insurance-company, digital-marketing, content-writer, seo-services, handcrafts, landscaping).
- [x] `npx tsc --noEmit` (server) and `npm run build` pass.
- [x] Owner approved: committed `d7a5714` (`server/src/site-factory/{demo,images}.ts`, `public/thumbs/*.webp`, memory/tasks) and pushed to `origin/main`; live thumbnails verified (SHA-256 match on `thumbs/car-showroom-dz.webp`).
- [ ] Optional: bundle hand-picked CC0 photos for the three still-generic cards (plumbing-service, travel-tourism, dental-center).

### Exact next step
- None required. Optional: source and bundle 3 CC0 photos for plumbing-service, travel-tourism and dental-center, then regenerate those three thumbs.

## 2026-12-16 - CC0 photos for plumbing, dental and travel cards

- [x] Sourced CC0 photos (Wikimedia/StockSnap), converted to WebP under `public/photos/` and committed.
- [x] Wired them into `PREFERRED_COVERS` and regenerated the three thumbnails; reviewed full-size cards.
- [x] Verified the live files on aos-tech.store (HTTP 200, matching SHA-256).
- [ ] Watch the next template-gallery edits: any new local photo must be added to `public/photos/` and referenced as `/photos/<name>.webp` so `demoAssetUrl` can absolutize it.

### Exact next step
- None required for this fix; the template gallery is complete and deployed.

## 2026-12-16 - Template gallery quality audit (follow-up work)

- [x] Reverted the uncommitted build-breaking `styles.ts` experiment and deleted `samples/`.
- [x] Audited all 92 built pages at mobile width: no overflow, no broken images, no console errors.
- [ ] Add female portraits to the `person` group (or a `woman` group) in `server/src/site-factory/images.ts` and re-point every female team member in `demo.ts`.
- [ ] Replace non-portrait team photos (`خالد تميمي` in construction uses a site photo, `يوسف مولاي` in lawyer uses a pen photo) with real portraits.
- [ ] Fix the untranslated role `مهندس site` at `server/src/site-factory/demo.ts:959` -> `مهندس موقع`.
- [ ] Optional: differentiate the ~8 content-clone pairs (same brand + copy + photos, only the hero swapped) so the gallery does not look repetitive.

### Exact next step
- Source 3-4 verified female portrait photos, add them to `images.ts`, and update the team arrays in `demo.ts`, then rebuild `dist/templates/` and review the team sections.

## 2026-12-16 - Team photo and wording fixes (done)

- [x] Added the `woman` photo group (4 verified female portraits) and registered it in `PEOPLE_GROUPS`.
- [x] Re-pointed all 18 female team members from `person` (all male) to `woman`.
- [x] Replaced non-portrait team photos for lawyer `يوسف مولاي` and construction `خالد تميمي`.
- [x] Fixed `مهندس site` -> `مهندس موقع` and `طبيب أسنان رئيس` -> `طبيبة أسنان رئيسة`.
- [x] Rebuilt and visually verified the team sections; hero photos untouched, thumbnails unchanged.
- [ ] Optional remaining quality item: the ~8 content-clone pairs (same brand, copy and photos, only the hero swapped) could be differentiated.

### Exact next step
- Optional: give the content-clone pairs distinct copy/photos so the 92-card gallery reads as 92 different businesses.
