# PROJECT MEMORY

## Security audit — 2026-12-01 (read-only)

- Scope: static review of the Express/Vercel code, authentication and authorization boundaries, payment/webhook paths, deployment configuration, tracked-secret patterns and npm's live advisory database. No production probes and no application-code changes were made.
- Positive controls verified: bearer access tokens are checked against the current user role and token version; privileged routes use role middleware; site-owner cookies are HttpOnly/Secure in production and scoped to `/api/site-admin`; payment and WhatsApp webhooks verify signatures; generated-site rendering escapes normal HTML/attribute data; tracked files contain no matches for the common private-key, GitHub, AWS, Slack or OpenAI-key patterns tested.
- Dependency findings: root lockfile includes `cross-spawn` 7.0.6 (npm reports a critical Windows batch-file command-injection advisory) through `@vercel/functions`; the server lockfile has network-exposed `engine.io` 6.6.11 (high-severity unauthenticated upgrade-error DoS; fixed in 6.6.12+). npm also reports high-severity dependency chains through Prisma 6.19.3 and `@xenova/transformers` 2.17.2 (including old `sharp`/`protobufjs`) plus moderate `ip-address` 10.7.0. The RAG service loads Transformers on the server, so its chain is deployed rather than merely a development artifact.
- Code/configuration findings pending remediation:
  1. `server/src/services/whatsappConfirmations.ts` has a public fallback HMAC key (`aos-decision-fallback`) for order-decision links. Production currently configures `WHATSAPP_APP_SECRET`, but the fallback makes a misconfigured future deployment forgeable. Fail closed when neither secret is configured.
  2. `api/product-page.ts` inserts JSON-LD made from stored product/review fields directly into `<script>` tags without escaping `<`. A value containing `</script>` can break out into HTML. The global CSP reduces script execution, but serialization must still replace `<` with `\\u003c` before insertion.
  3. `render.yaml` starts production with `prisma db push --accept-data-loss`. A bad schema deployment can silently make destructive database changes; use reviewed migrations and remove the destructive flag from the service start command.
- Verification: `npm audit --omit=dev --package-lock-only --json` was run for the root and server (1 critical in root; 10 high + 1 moderate in server); server `npm run build` passed. Root `npm run typecheck` is currently blocked only by the pre-existing unused `src/lib/capture-error.ts` imports (`@sentry/nextjs` and Node `process` typings).
- Exact next step: update and review the root/server lockfiles (first `engine.io` and the Vercel toolchain), implement the three code/configuration hardenings above, then rerun both npm audits, server build and root typecheck.

## Project
AyoubWorkTechStore (AOS) - Algérie Office Services Tech Store

## Description
Online IT and computer equipment store for Algeria, also selling office services. Fully-featured e-commerce platform with website factory builder capability to generate custom developer portfolios and business sites.

## Technology Stack

### Frontend
- **Framework**: React 18.3 with Vite 6 build system
- **Styling**: Tailwind CSS 4.1, shadcn/ui components, Radix UI primitives
- **Animations**: GSAP, Motion, Three.js, next-themes
- **State**: React hooks, date-fns for date handling
- **Icons**: lucide-react
- **Routing**: react-router

### Backend (API)
- **Runtime**: Node.js with Express.js
- **Database**: PostgreSQL via Prisma ORM
- **Security**: Helmet, CORS, rate limiting, HPP, cookie-parser
- **Compression**: compression middleware
- **Async**: express-async-errors

### AI Features
- **RAG Pipeline**: Transformers.js for semantic search with image search capability
- **Chat**: Real-time Socket.io connections for live chat interface
- **Generation**: AI-powered content generation (website factory builder)

### Infrastructure
- **Deployment**: Render, Vercel
- **Timezone**: Africa/Algiers (UTC+1)
- **Keep-alive**: Automated health ping every 10 min during business hours

## Architecture

### Hybrid Platform
The app combines a traditional e-commerce storefront with a website factory builder - allowing customers to either:
1. Browse and purchase IT equipment from the catalog
2. Use AI tools to generate custom website templates for developers/businesses

### API Structure (`server/src/routes/`)
| Route | Purpose | Rate Limit | Security Notes |
|-------|---------|------------|----------------|
| `/auth` | Authentication (login/register/forgot-password) | 100/15min, 5/register/hour | Strict limits on account creation |
| `/chat` | Live chat messages | General | Socket.io streaming |
| `/ai/generate` | AI content generation | 12/10min | Provider quota cost |
| `/products` | Product CRUD with catalog management | General | E-commerce core |
| `/orders` | Order processing, payment, status tracking | 600/1min | Stale order cleanup |
| `/customers` | Customer account management | General | - |
| `/reviews` | Product reviews/ratings | General | - |
| `/newsletter` | Email subscription | General | Spam protection |
| `/contact` | Contact form submissions | 12/10min | Anti-abuse |
| `/loyalty` | Loyalty points/rewards | Order limit | Customer retention |
| `/data` | Data export/import utilities | General | Privacy features |
| `/maintenance` | System maintenance endpoints | General | Admin only |
| `/email` | Email queue management | General | Delivery tracking |
| `/payment` | Payment processing | Order limit | Financial security |
| `/security` | Security audit logs, audit trails | General | Compliance |
| `/snapshots` | Database backup/restore | 6/1hr | Owner-triggered only |
| `/site-factory` | Website generator API | AI limiter | Public CORS for previews |
| `/health` | Health check endpoint | - | Public liveness probe |
| `/backup` | Legacy backup route (deliberately limited) | General | Obsolete endpoint |

### Security Features
- **Helmet**: Strict CSP, HSTS with 1-year maxAge, includeSubDomains
- **Rate Limiting**: Granular per-endpoint limits with IP-based tracking
- **CORS**: Differential policy - strict for API, wildcard only for site-factory previews
- **HPP**: HTML parameter pollution protection
- **Security Monitor**: Tracks suspicious patterns, logs to AuditLog table
- **Order Hardening**: Status event history, stock restoration tracking
- **Mojibake Fixer**: Automatic encoding corruption repair on boot

### Database Schema (Prisma)
Core models: User, Product, Category, Order, OrderItem, OrderStatusEvent, Review, Coupon, Setting, NewsletterSubscriber, ContactMessage, SiteTemplate, SitePackage

Additional tables (runtime-created): AuditLog, paymentIntent-related columns, delivery fields

## Environment Variables
Frontend: `VITE_API_URL` points to backend API
Backend: Standard Node/Express vars plus Sentry DSN, Render URL, Keep-alive settings

## Known Issues & Workarounds

### Render Free Tier Limitations
- **Sleep Mode**: Server sleeps after 15min inactivity; first visitor waits ~1min
- **Keep-alive Solution**: Automated health ping every 10 min during active hours (configurable via KEEP_ALIVE_START_HOUR/END_HOUR)
- **750 Hour/Month Cap**: Keep-alive runs only during business hours to stay within quota

### Database Backwards Compatibility
Runtime schema migrations ensure older databases work even without `prisma db push`:
- Order delivery columns added idempotently
- AuditLog table created if missing
- OrderStatusEvent history table with foreign key constraints

### Encoding Issues
`fixMojibakeSettings()` runs on boot to repair JSON stored with wrong character encoding

## API Routes Summary
The backend provides:
- Full authentication flow (register/login/password-reset/email-verification)
- E-commerce operations (product catalog, cart/order flow, payment processing)
- Customer management and loyalty program tracking
- Review/rating system for products
- Newsletter subscription with double-opt-in
- Contact form with abuse protection
- AI-powered website generator for developer portfolios
- Real-time chat interface
- Email queue management
- Database backup/restore automation
- Security audit logging and monitoring

## AI Provider Chain (`server/src/services/aiProvider.ts`)

The AI Studio (`/api/ai/generate`) never depends on a single provider. Order:

1. **OpenRouter** (`OPENROUTER_API_KEY`) — default model `anthropic/claude-haiku-5.5`, reasoning disabled (`reasoning: { effort: 'none' }`) for speed/cost. Upgrade with `AI_MODEL=anthropic/claude-sonnet-5.5`.
2. **Gemini** (`GEMINI_API_KEY` / `AI_API_KEY`) — used first instead when `AI_PROVIDER` is explicitly set to `gemini`.
3. **Groq / OpenAI** (`GROQ_API_KEY`, `OPENAI_API_KEY`).
4. **Keyless free provider** (`kilo-auto/free`) via `keylessConfig()` — keeps AI Studio usable with zero keys.

Timeouts: `AI_TIMEOUT_MS` (default 20 s) per keyed provider, 25 s for the free provider, 55 s total deadline (browser aborts at 60 s). A failed/slow provider is skipped silently, so a visitor never sees a provider timeout error; the UI only shows a "still working" hint after 8 s.

Provider order is deliberate: the paid/limited OpenRouter key is tried first while the free keyless provider acts as the safety net, so extra cost only happens when Claude is actually reachable.

## Generative Product Ad Video Pipeline (2026-12-06)

Goal: from the seller uploading ONE product photo, generate a real professional ad video with speech - not a canvas template.

Flow (client `src/app/components/AiToolsPage.tsx` -> `generateAiAdVideo`):

1. `POST /api/video/scenario` (`server/src/routes/video.ts`) - body `{ language, fields, image }`. Runs the new `generateAdScenario` in `aiProvider.ts` (prompt: HOOK/SCENE n/CTA blocks with Visual + Voiceover + On-screen text, plus CAPTION/HASHTAGS). Vision providers only (openrouter/gemini/openai) when an image is sent. Same AI trial/subscription/daily gates + `recordAiUsage` as `/api/ai/generate` (tool `product-video`).
2. Client parses the answer (`parseProductVideoScenario` in `src/app/utils/productVideo.ts`).
3. `POST /api/video/upload` - stores the compressed image data URL on the server (`server/uploads/`) and returns a public media URL for the OpenRouter `first_frame`.
4. `POST /api/video/jobs` - submits OpenRouter async video job (`POST /api/v1/videos`, `model` from `VIDEO_MODEL` default `google/veo-3.1-lite`, `duration` from scenario, `resolution` from `VIDEO_RESOLUTION` default `720p`, `aspect_ratio` from `VIDEO_ASPECT_RATIO` default `9:16`, `generate_audio: false`, `frame_images[{frame_type:"first_frame", image_url:{url}}]`). Server background-polls `polling_url` via `waitForJobVideo` and keeps the finished buffer in memory.
5. Client polls `GET /api/video/jobs/:jobId` until `completed`/`failed`, then downloads via `GET /api/video/jobs/:jobId/content`.
6. `POST /api/video/speech` - `msedge-tts` (`MsEdgeTTS.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3)`, `toFile`) -> base64 MP3.
7. Client mixes (`composeAiAdVideo` in `src/app/utils/productVideo.ts`): WebCodecs VideoEncoder (avc) from the generated video -> mp4-muxer (video avc + audio aac, `firstTimestampBehavior: 'offset'`) + OfflineAudioContext render -> AAC audio -> final MP4 Blob. Falls back to the raw generated video when audio encoding is unavailable.

Cost/access: one AI generation consumes the existing AI trial bucket (guest 1/tool, signed-in 1 preview, subscription unlimited); the video provider job itself costs OpenRouter credit (~0.40 USD for veo-3.1-lite 720p/8s at the time of writing).

Existing canvas product-video studio is untouched and remains the free fallback (manual copy + export).

## Premium Services Page (`/premium-services`)

- Served by the Vite SPA (`src/app/components/PremiumServicesPage.tsx`), not Next.js. Vercel rewrites `/premium-services` and `/Premium-services` to `/index.html` with `no-store` headers; the route is detected in `App.tsx` via `readPremiumRoute()` and rendered lazily with Header + Footer.
- Data comes from `src/app/data/highValueServices.ts` (15 services, 4 categories). Customer-facing UI shows tier prices only — the internal `margin` field is never rendered.
- Each card expands to basic/standard/premium pricing and a `/#booking` CTA; page is in the sitemap (`scripts/generate-sitemap.mjs`) and has per-language titles.
- The old `src/app/premium-services/page.tsx` (Next.js, framer-motion, leaked margins, broken links) was deleted — do not recreate it.

## AI Tools Page (`/ai-tools`)

- Real Vite route: Vercel rewrites `/ai-tools` and `/AI-tools` to `/index.html` with `no-store`; `App.tsx` detects it through `readAiToolsRoute()` and lazy-loads `src/app/components/AiToolsPage.tsx` with Header + Footer.
- 14 seller tools in 3 stages (before selling / what you write / what you analyse), defined in `src/app/data/aiTools.ts` (bilingual copy + form fields): `product-check`, `offer-maker`, `competitor`, `plan`, `ad-copy`, `product-page`, `landing-page`, `product-video`, `video-script`, `customer-reply`, `order-confirmation`, `ad-image-review`, `page-review`, `campaign-doctor`.
- Server registry is `AI_TOOLS` (17 = the 3 old AI Studio tools + these 14) in `server/src/services/aiProvider.ts`, with `TOOL_FIELDS`, `REQUIRED_FIELDS`, `FIELD_LABELS`, `buildGrowthPrompt()` and a mock response per tool for `AI_MOCK`.
- One free trial per tool is stored in `localStorage` under `aos_ai_tools_trials_v1` (result + language + timestamp, capped at 12 000 chars) so a visitor can reopen the saved result. Mock answers never consume the trial. Real cost protection is server-side: `AI_DAILY_LIMIT=200` plus `aiLimiter` (30 requests / 10 min / resolved visitor).
- `ad-image-review` sends one picture. The browser compresses it to ≤850 000 chars with a `FileReader` (**not** `URL.createObjectURL`, the CSP blocks `blob:` images) and downscales to 1280 px / JPEG. The route accepts ≤1 000 000 chars, the service caps at 950 000, and only vision providers (`VISION_PROVIDERS`) are tried.
- `express.json({ limit: '1mb' })` is enough for the compressed image; do not raise it just for this tool.
- Results are copyable and downloadable (download uses a `data:` URL, not a blob, for CSP safety).
- Entry points: desktop header (from `xl`), mobile menu, footer and the AI services banner on the home page. `/ai-tools` is in `scripts/generate-sitemap.mjs` (14 URLs total in the generated sitemap).
- Header breakpoints matter: the desktop nav/actions start at `xl`, the violet "digital services" link and the phone number text start at `2xl`. Before that, FR/EN labels made the header overflow horizontally at 1024–1440 px.

## Landing-page generator (13th seller tool, 2026-11-19)

- New card `landing-page` in `src/app/data/aiTools.ts` (Rocket icon, `create` stage, `needsImage: true`); `contact` is required so the generated CTA can link to `wa.me` or `mailto` (phone numbers are normalised to international format).
- The seller uploads a product photo (PNG/JPG/WebP, compressed client-side to ≤850 000 chars / 1280 px JPEG). **The photo is never sent to the AI provider** for this tool — it stays in the browser and is embedded directly into the exported HTML. Other image tools still send their image.
- Server: `landing-page` was added to `AI_TOOLS`, `TOOL_FIELDS` and `REQUIRED_FIELDS`; `buildGrowthPrompt()` asks for 15 fixed sections and the global prompt now enforces proofreading, short formal Arabic (max 18 words/sentence), no invented facts/placeholders, no repeated words or doubled labels, and no description of the photo. Output cap raised 8000 → 12000 chars.
- Browser: `src/app/utils/landingPage.ts` parses the English/Arabic/French headings, then `buildLandingPageHtml()` composes a self-contained responsive RTL/LTR page (SEO/meta, hero with the uploaded photo, price chip, problem/solution, benefits, audience, included, steps, offer, guarantee, social proof, FAQ, final CTA, trust strip, microcopy, footer). All values are HTML-escaped; a raw-text fallback page is used if the answer cannot be parsed.
- Preview is a sandboxed iframe pointing at `/landing-preview.html` (`sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"`); the generated HTML is posted in with `postMessage({ type: 'aos-landing-preview', html })`, so the strict site CSP needs no `frame-src` change. Download uses a `data:text/html` URL with the product name as filename (no `blob:`, which the CSP blocks). The result tab shows the raw AI text and a text download.
- The trial is saved without the image; after a reload the preview and download still work, but an explicit warning asks the seller to re-upload the photo. The gate is unchanged: guest 1/tool, signed-in 1 extra preview, subscriber unlimited within `aiLimiter`.
- Deployed: backend prompt `c6e9fa9` → `6239c97` → `d531ed9`; frontend `4c2a70b`. Vercel bundle `index-Cl2tlTky.js` live, `/ai-tools` title "13 أداة ذكاء اصطناعي".
- Production verification (2026-11-19): upload + 8 fields + generate returned 200 in **11.6 s**; preview contained 10 sections, 6 FAQs, the embedded JPEG (165 KB data URL), 4 WhatsApp links, the exact price, no scripts and no placeholders; downloaded `.html` was 184,510 chars and rendered the same page; trial survived reload; no new console/CSP errors (only the known Vercel toolbar script CSP notice and the expected 401 from `/api/subscription/me` for guests). QA consumed the landing-page free trial in the owner's test browser.

### Visual system and real 3D (2026-11-19, superseded 2026-12-06 by the editorial themes below)
- Five complete art directions live in `src/app/utils/landingThemes.ts`: `aos` (store identity, emerald/gold), `noir` (black/gold luxury), `aurora` (vivid gradient), `editorial` (clean magazine), `neon` (futuristic grid/glass), plus `auto` (deterministic pick from product name + details). A style picker appears both in the form and above the saved result, so a style can be changed without regenerating; the choice is persisted in `LandingMeta.theme` and the trial record.
- The exported page now contains pinned CDN scripts: `three@0.160.0`, `gsap@3.12.5` + ScrollTrigger (jsDelivr) and Google Fonts (Cairo / Inter / Playfair). The inline scene builds a distorted glowing sphere, wireframe shell, two orbiting rings, a particle field and the seller's photo as a floating 3D card; pointer parallax + GSAP scroll-scrub animate it, rendering pauses when the tab is hidden, DPR is capped at 2, and `prefers-reduced-motion` / missing WebGL / blocked CDN fall back to the CSS-only composition. CSS 3D tilt, glass panels, reveal-on-scroll and a single `<h1>` are shared by all themes.
- In-app preview changed from `srcdoc` to a dedicated same-origin route `/landing-preview.html`: `public/landing-preview.html` receives the generated HTML via `postMessage` (target `*`, because the sandbox gives the frame an opaque origin) and writes it into its own document. The iframe uses `sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"`; a `key` derived from the HTML hash remounts it when the style or result changes.
- `vercel.json` gives that one route its own CSP (`script-src 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com`, Google Fonts, `frame-ancestors 'self'`, no `X-Frame-Options`) and excludes it from the global header via `/:path((?!landing-preview).*)`; the global CSP gained `frame-src 'self'`. Verified in production: `/ai-tools` gets exactly one strict CSP with `frame-src 'self'`, `/landing-preview.html` gets exactly one permissive CSP, and inside the preview frame `typeof THREE === "object"` and `typeof gsap === "object"`.
- Production verification of this update: 6 style chips, switching to `neon` updated the iframe to `data-theme="neon"` and persisted `meta.theme`, downloaded file was 39,285 bytes with 4 scripts / 10 sections / WhatsApp CTA, no console errors. Local QA rendered all five themes with the same copy and confirmed visibly different art directions and a working WebGL canvas under `prefers-reduced-motion: no-preference`.
- **Superseded 2026-12-06:** the Three.js/GSAP hero and the `aurora`/`neon` themes were removed. Current themes are `aos`, `noir`, `editorial`, `sable`, `azure` plus `auto`; the generated page is script-free and only requests Google Fonts. The preview host no longer needs the jsDelivr/cdnjs CSP allowances. See the session note at the end of this file.

### Mobile image upload fix (2026-11-19)
- Upload errors are no longer only a disappearing toast: `imageError` state renders a persistent `role="alert"` block directly under the upload box and scrolls it into view after a 300 ms delay (later than the tool-focus scroll), so the message is readable on a phone.
- `compressImage` now recognises HEIC/HEIF by MIME type or extension, **tries to decode it first** (Safari can), and only then shows a specific Arabic/FR/EN message telling the seller to save the photo as JPG. Other errors now have distinct messages for unsupported type, empty file, >15 MB, and a photo that cannot be compressed enough.
- A second iOS fix (`e7dfa54`): the decoder now prefers **`createImageBitmap(file)`** and only falls back to `FileReader` data URLs when it is unavailable. A large PNG (e.g. an iPhone screenshot, 666×635 / 2.2 MB) could fail silently as an `<img src="data:...">` on iOS because of the data-URL length limit; decoding the `File` directly avoids that. The final compressed JPEG data URL is ~350 k chars. Verified on production mobile with a 1.4 MB PNG.

## Site-factory template motion (2026-11-19)
- All ~91 site templates were effectively static: `server/src/site-factory/render/styles.ts` ended with a global "No motion - all templates" block that forced `animation:none!important`, killed image/card transforms and pinned `[data-reveal]` visible. That block plus the card hover-kill rules were **removed** (`2537d67`), so the existing motion layer (kenburns, float, shine, gradient, pulse and reveal-on-scroll) now runs.
- Added a cinematic 3D layer shared by every template: `.hero` defines `--hx/--hy/--depth` defaults; `.hero-grid` has perspective; `.hero-media` is a `preserve-3d` tilted card with float + shine and a clipped rounded frame; the floating trust card and hero image get `translateZ`; the backdrop has a rotating gradient ring; and `client.ts` injects three CSS-only floating 3D orbs (`.hero-stage` / `.hero-orb3d`) and applies pointer parallax to the CSS variables with rAF easing. Cards now lift/tilt gently on hover.
- Performance/accessibility: no CDN or external script added to generated sites (they must work offline), parallax only runs on non-touch desktop widths >720 with no `prefers-reduced-motion`, and the reduced-motion media query keeps the page static. Mobile keeps the orbs but drops the tilt.
- **Product cards stay still (`b9c8569`)**: at the owner's request the hover tilt and reveal motion were removed again from `.product-card`, `.fleet-card`, `.car-card`, `.property-card`, `.room-card`, `.course-card`, `.bistro-dish`, `.boutique-card` and `.digital-card` (including their thumbnail zoom and add-button). Only `.work-card` keeps the subtle hover tilt; the hero/3D motion is unchanged.
- Template previews are static files generated at build time by `vite.config.ts` → `renderTemplateDemo()`, so deploying the frontend updates `/templates/<slug>/` on Vercel; the same renderer on Render serves customers' published sites. Verified production CSS/JS contain the motion layer, and the Render auto-deploy of `2537d67` completed.

## Profit Calculators (`/ai-tools/calculator`)

- Vercel rewrites `/ai-tools/calculator`, `/AI-tools/Calculator` and `/calculators` to `/index.html` with `no-store`; `App.tsx` detects them through `readCalculatorRoute()` and lazy-loads `src/app/components/ProfitCalculator.tsx`.
- Five client-side calculators, all in `CALCULATORS` inside that file: full product profit (`full`), product pricing (`pricing`), order cost (`orderCost`), ad ceiling (`adCeiling`) and monthly goal (`monthlyGoal`). No API call and no AI cost — the math runs in the browser.
- The full calculator reproduces the reference numbers: with 1600 / 4900 / 30 000 / 100 orders / 70 % / 65 % / 150 / 80 / 200 it shows **2,303 DZD net per delivered order**, 47 % margin and 659 DZD ad per delivered order. Formula: `confirmed = orders × confirm`, `delivered = confirmed × delivery`, `returns = confirmed − delivered`; costs use `delivered` for product/confirmation/packaging and `returns × returnCost` for returns.
- Saving requires a signed-in customer: the results are stored per user in `localStorage` under `aos_calc_saved_v1_<userId>` (max 20), with restore/delete and a "sign up free / I have an account" prompt that opens the existing `LoginPage` overlay. It is per-browser only — move it to the server when the account area gets its own API.
- Entry points: green banner at the top of `/ai-tools`, footer quick links, and the sitemap. The page is RTL/LTR aware (ar/fr/en) and has no horizontal overflow at 1295 px.

## Current Session
Session on 2026-11-18: the AI subscription gate was proven end-to-end on production with a temporary customer account, the guest-trial counter bug was fixed, and the tools page now shows the active subscription instead of the upgrade banner. The test account and its paid receipt row were deleted afterwards.

## Technical Decisions Recorded
1. **Hybrid Platform**: Combine e-commerce with website factory - different teams use the same API but separate endpoints for isolation
2. **Security First**: Multiple rate limiters per endpoint, security monitor on every request, strict CSP
3. **Render Optimized**: Keep-alive during business hours only to respect free tier limits
4. **Order Hardening**: Status events + stock restoration tracking to prevent inventory bugs
5. **Differential CORS**: Wildcard for site-factory previews (unauthenticated), strict for authenticated API

## Known Problems
1. **Render sleep mode**: Mitigated by keep-alive pings during business hours only
2. **Legacy database compatibility**: Fixed via runtime SQL migrations at boot
3. **Mojibake in settings**: Auto-repaired on startup, logged for tracking

## Last Working Session
2026-11-18 — AI providers + Premium Services.
- Added OpenRouter provider with fallback chain, `OPENROUTER_API_KEY` in Render env, `AI_TIMEOUT_MS`.
- Rebuilt `/premium-services` as a Vite route (`3b4b588`), removed the dead Next.js page (`48035e1`), added Vercel rewrites + sitemap entry.
- Verified locally: typecheck + build pass; QA on `localhost:5173/premium-services` shows h1, 15 cards, 4 category sections, RTL, prices, expandable tiers, no margin leak.
- Production deploy confirmed: `https://aos-tech.store/premium-services` → 200, 15 cards, 4 sections, RTL, no console errors, no horizontal overflow at 390 px, ar/fr/en all render (`ac643c9`, `6e5df6d`, `bcee2f5`).
- Discoverability fixed: footer quick link + link in the AI services banner (`ac643c9`); sitemap.xml has 11 URLs and robots.txt references it.
- Language switch now refreshes `document.title` immediately (`6e5df6d`), and `#premium-list` is a known anchor so the "browse services" CTA scrolls instead of being treated as a 404 (`bcee2f5`).
- OpenRouter proven in production: a real `/api/ai/generate` call took 3.6 s and OpenRouter usage rose from `0.0001843` to `0.0004173` USD — the Render server is using `anthropic/claude-haiku-5.5`.
- Temporary Render API key `aos-openrouter-setup` was revoked (API returned 401 afterwards) and its local copy deleted.
- Phone numbers are wrapped with `dir="ltr"` in the header, footer, contact, FAQ, about and announcement bar so Arabic RTL no longer reverses the groups (`0bd08f1`).
- Premium Services is now a gold link in the desktop header (right after Contact/order tracking) and in the mobile menu, plus the footer and AI banner. The header container widens at `2xl` so the longer menu stays on one line.
- The header phone chip is a `tel:` link, and the number text is hidden below `xl` to keep the menu from overflowing (icon stays).
- Removed the hero badge "خدمات مكتبية وإعلام آلي" at the user's request (`3ad3520`). The hero now starts with "مرحباً بكم في / AOS Tech Store"; verified on production with no console errors.
- Announcement bar now says free delivery over **8000 DZD** and cash on delivery in **69 wilayas** (was 5000/58). The same numbers were aligned in the product trust badges, product page (FR), testimonials, product SEO text, the Vercel `api/product-page` description, and the server/client delivery defaults (`af655b9`). The live `aos_site_settings` already had `freeThreshold: 8000`; verified on production.

## Last Working Session
2026-11-18 - 12 seller AI tools.
- `/ai-tools` added as a real Vite route with 12 tools in 3 stages, one free trial per tool, copy/download of results and ad-image analysis (`d6e44f2`).
- Server: `AI_TOOLS` grew from 3 to 15, per-tool field whitelists and required lists, new growth prompts, `image` input with `image_url` support in `callProvider`, prompt cap raised to 5000 chars.
- Production API verified on Render after its auto-deploy: `product-check`, `plan`, `campaign-doctor` and `ad-image-review` all returned real Claude answers; `ai_missing_fields` / `ai_image_required` / unknown-tool 400s behave.
- **Bug 1 (production):** the site CSP (`img-src 'self' data: https:`) blocked `blob:` URLs, so the ad-image upload silently failed. `compressImage` now reads the file with `FileReader` and the download link uses a `data:` URL (`68362be`).
- **Bug 2 (production):** with FR/EN labels the header overflowed horizontally at 1024–1440 px (nav 851 + actions 524 + logo 48 > 1232). The desktop nav/actions now start at `xl`, the mobile menu/actions hide below `xl`, the violet digital link and the phone number text start at `2xl`, and the actions gap shrank at `xl` (`c09dbb0`).
- Contrast: small `text-primary` labels on dark cards were 2.5:1, now `text-sky-700 dark:text-sky-300` (`f8abdc0`); Lighthouse on `/ai-tools` scores accessibility 0.96, best-practices 1.0, SEO 1.0, and the main content has no remaining low-contrast text.
- Verified on production: `/ai-tools` 200, 12 cards, 3 sections, RTL, ar/fr/en, no console errors, no horizontal overflow at 1295 px (AR/FR/EN), header + footer + AI banner links visible, free trial survives a reload, sitemap includes `/ai-tools`.

## Last Working Session
2026-11-18 — profit calculators (`3f28f85`).
- Added `/ai-tools/calculator` with five calculators matching the reference screenshot: product profit, pricing, order cost, ad ceiling, monthly goal. The full calculator returns 2,303 DZD net / 47 % margin / 659 DZD ad per delivered order for the reference inputs.
- Results can be saved to the signed-in customer's local space (`aos_calc_saved_v1_<userId>`, max 20) with restore/delete; signed-out visitors get the "sign up free / I have an account" prompt that opens `LoginPage`.
- Wiring: new lazy route + `readCalculatorRoute()` in `App.tsx` (title, 404, announcement bar, footer), rewrites and `no-store` headers in `vercel.json`, sitemap entry, footer link and a green banner on `/ai-tools`. The 12 AI tool cards and their trials are unchanged.
- Verified locally: typecheck + build pass; the five tabs compute, editing an input updates the result live, the login overlay opens from the save card, and FR/EN render with no horizontal overflow; `/ai-tools` still shows 12 cards plus the calculator banner.

## Last Working Session
2026-11-18 - AI subscriptions and paywall (deployed; live gate test pending).
- Server data: `Subscription`, `SubscriptionPayment`, `AiUsage` and `SavedCalculation` models in `server/prisma/schema.prisma`; Render applies them with `prisma db push` at boot.
- Server logic: `server/src/services/subscription.ts` has the three plans (1 900 / 4 900 / 17 900 DZD), activate/extend, `resolveAiAccess`, `recordAiUsage`, Chargily Pay v2 checkout, HMAC-SHA256 webhook verification and manual CCP/BaridiMob details from the site-factory settings.
- Server routes: `routes/subscription.ts` (plans, me, checkout, receipt proof, Chargily webhook, admin payments/confirm/reject/grant/cancel) and `routes/calculator.ts` (server-saved results, max 20 per account). `optionalAuth` was added; the webhook gets `rawBody` from the JSON verifier; `aiLimiter` is 30 / 10 min / IP and `checkoutLimiter` 20 / 15 min.
- Receipt uploads are validated server-side as `data:image/(jpeg|jpg|png|webp);base64` only, so an admin cannot be sent to a `data:text/html` page from the payments table.
- Gate: guest = 1 free answer per tool per IP / 30 days; signed-in = 1 extra preview in total (`403 ai_login_required` / `402 subscription_required`); active subscription = unlimited within `aiLimiter`. Mock answers do not consume usage. `app.set('trust proxy', isTrustedProxy)` resolves the real client IP behind Render/Vercel.
- Storefront: `/subscription` (Vite route + rewrites/no-store, sitemap, footer link) shows the three plans, Chargily / CCP / BaridiMob, receipt upload (canvas-compressed data URL), account status and payment history. It has a retry state if the plans API is unreachable.
- `/ai-tools` now uses `useAuth` + `/subscription/me`: the guest paywall opens `LoginPage`, the account paywall links to `/subscription`, and the last-preview result shows the subscribe CTA. `/ai-tools/calculator` saves results to the server and migrates the old localStorage rows once per account.
- Admin: new "AI Subscriptions" tab (`SubscriptionAdmin.tsx`) lists pending/paid payments, opens receipts, activates/rejects them, grants a plan by email and cancels an active subscription.
- Env: `CHARGILY_SECRET_KEY`, `CHARGILY_MODE`, `CHARGILY_WEBHOOK_SECRET` and `AI_IP_SALT` documented in `server/.env.example`. Register `https://aos-tech.store/api/subscription/chargily/webhook` in Chargily after the keys are set.
- Deployed as `5305de3`. Production verified: `/subscription` 200 with RTL hero and the three prices (1,900 / 4,900 / 17,900), `/api/subscription/plans` 200 with `chargily:false`, `/api/subscription/me` 401 for guests, `/api/calculator/results` 401, unsigned Chargily webhook 401 ("Invalid signature"), sitemap contains `/subscription`, no console errors. The checkout panel opens on a plan click, offers CCP/BaridiMob, and its "sign in to continue" button opens the login overlay. `/ai-tools` shows the post-trial gate card with the login and plans buttons.
- Local checks: `npm run typecheck`, `npx tsc --noEmit` in `server`, `npm run build`, visual QA with a mock plans API.

## Last Working Session
2026-11-18 - subscription gate proven end-to-end (production).
- Created a temporary verified customer with a disposable inbox, then walked the real gate: guest first answer 200, guest second answer 403 `ai_login_required`; signed-in preview 200 (`previewRemaining: 1`), next answer 402 `subscription_required`; manual CCP checkout created a `pending` payment with reference `AOS-SUB-...`, a valid image receipt was accepted and a `data:text/html` receipt was rejected 400; activation produced `active` monthly until 2026-12-18, payment became `paid`, and two further AI calls returned 200 with `subscribed:true`.
- **Bug fixed:** the guest counter never blocked because `req.ip` resolved to a rotating Cloudflare/Vercel edge address, so every guest row was stored under a new hash. Guests are now keyed by an `httpOnly` `aos_guest` cookie, falling back to the real client address from `x-vercel-forwarded-for` / `cf-connecting-ip`; the first cookie-less answer also seeds the IP bucket, so dropping cookies does not mint trials (`b3f5d10`, `9434706`).
- The tools page now renders a "مشترك" badge and an active-subscription banner ("اشتراكك نشط — كل الأدوات مفتوحة" / manage subscription) for subscribed customers instead of "تمّت التجربة" and the upgrade banner (`3494213`).
- Also verified: a customer token gets 401 on the admin payments endpoint, Chargily checkout returns `chargily_not_configured` while keys are absent, and `/api/calculator/results` save/list/delete round-trips for a signed-in account.
- Admin UI verified in the browser with a temporary `ADMIN` account (mandatory 2FA, password + TOTP): the "AI Subscriptions" tab lists pending payments; **Activate** changed the payment to `paid`, added a `quarterly` subscription until 2027-02-18 and showed the activation toast; the customer then saw `active` on `/subscription/me` and unlimited AI (200 `subscribed:true`). **Grant manually** by email and **Reject** also worked, and the Paid filter showed the receipt.
- **Bug fixed:** the receipt "View receipt" link used a `data:image/...` `href`, which Chrome blocks as a top-level navigation and opened an empty tab. It now opens a proper dialog with the image inside; close works by button, backdrop or Escape (`d023ed1`).
- All temporary QA accounts (40 users created during the provisioning loop), payments, subscriptions and temporary endpoints were deleted; the cleanup call returned `deleted:40`, then `deleted:0`.

## Security review (recon attempt against the live site)
- A third-party recon transcript was reviewed defensively. Findings: only Vercel edge ports 80/443, no exposed `.env`/`.git`/`vercel.json`, strong CSP on the storefront, strict origin allowlist with credentials on the Render API, and no secrets in the JS bundle.
- The `boot-guard.js` script is only a post-deploy asset-reload helper, not a bot challenge.
- Google Forms `formResponse` is a secondary order-notification sheet; spam there does not create server orders (real orders go through the rate-limited `/api/orders` proxy). It is inherent to Google Forms and cannot be server-rate-limited from our side.
- The `aos-api-production.up.railway.app` origin was dead (`Application not found`) but still listed in both CSPs and used as the admin live-feed fallback (`aeee887`). Removed from CSP and switched the live feed to the live Render Socket.IO endpoint, which was verified responding.
- The `access-control-allow-origin: *` seen on the static Vercel response applies to public assets, not authenticated API routes; the API only reflects allowlisted origins (or none for disallowed ones).

## Security session 2026-11-19 - edge block, IP attribution and API verification
- A Kali/curl recon pass tripped the Vercel Security Checkpoint (`X-Vercel-Mitigated: challenge`, `Retry-After: 30`): every `/api/*` call from curl/PowerShell returned 403 with an HTML challenge body, including `/api/health`. Browser fetches from the real site returned the expected results, so those 403s were not authorization failures.
- API status verified from the browser: `/api/health`, `/api/products`, `/api/products/status`, `/api/maintenance`, `/api/ai/status`, `/api/email/config-status`, `/api/site-factory/public/config`, `/api/data/aos_site_settings`, `/api/data/aos_site_content`, `/api/subscription/plans` -> 200; `/api/customers`, `/api/orders`, `/api/auth/me`, `/api/security/events`, `/api/subscription/admin/payments` -> 401; `/api/snapshots/run` -> 403; unknown routes -> 404; `OPTIONS /api/products` -> 200 with `Allow: GET,HEAD`; `PUT`/`DELETE /api/health` -> 404.
- A garbage bearer token returns `401 {"error":"Invalid or expired token"}` on every protected route, so signature verification is active.
- Helmet headers on API responses: HSTS `max-age=63072000; includeSubDomains; preload`, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, CSP and `Cross-Origin-Resource-Policy: same-origin`. No `Access-Control-Allow-Origin` on same-origin calls.
- Site settings scan: 231 + 154 scalar values in `aos_site_settings` / `aos_site_content`, none matching secret/token/password/chargily/smtp/api-key/private/webhook.
- JS bundle (`assets/index-BssOksFS.js`, 663 KB): no API keys, private keys or service-role strings; only `/api/contact` appears as a literal path because the API base is configurable. Source maps are 403.
- **Bug fixed:** `clientIp()` used `req.ip`, which stops at the first public hop (the Cloudflare edge, e.g. 104.22.160.12). A `sensitive_path` alert from our own probe therefore auto-blocked a shared edge address instead of the visitor. `clientIp()` now uses `resolveClientIp` (`x-vercel-forwarded-for` -> `cf-connecting-ip` -> right-most public XFF, only when the socket is a private proxy hop), and `sensitive_path` probes alert without auto-blocking (`2179f82`).
- Verified live with a temporary probe: `req.ip` was `104.22.160.48` while `resolveClientIp` returned the visitor's `x-vercel-forwarded-for` address. The probe was removed in `0d4eddb`; it now returns 404 and `/api/health` is 200 on the new deploy.
- Admin guard review: `requireRole('SUPER_ADMIN','ADMIN')` on contact/customers/reviews/orders admin routes; `requireAuth + requireRole` on the whole security and snapshot routers; `site-factory/admin` guarded; every subscription admin route guarded. `requireAuth` re-reads role, `isActive` and `tokenVersion` from the database on each request.
- Deliberately not tested on production: CORS preflight from a foreign origin (browsers cannot set `Origin`; the earlier curl evidence and the allowlist code cover it), rate-limit thresholds (tripping them would 429/block the owner's own IP), and a full customer-vs-admin token matrix (no customer account exists after the QA cleanup).

## Visitor counter (2026-11-19)
- New `SiteVisit` model (`day` + `visitorHash`, unique per day) in `server/prisma/schema.prisma`; the raw IP is never stored.
- `server/src/routes/visits.ts`: `POST /api/visits/track` records one visit per browser per day (httpOnly `aos_vid` cookie, salted hash using `AI_IP_SALT`) and returns `{ visitors, today }`; `GET /api/visits/stats` returns the same totals. Obvious bots are filtered, a cookie-less guard allows one visit per IP/day, and a 30/min per-visitor limiter stops script inflation.
- `src/app/components/VisitorCounter.tsx` shows the total and today's count in the footer bottom bar (AR/FR/EN). It respects Do Not Track by reading `/stats` without recording. The admin overview's Customers card shows today's and total visitors via `api.visits.stats()`.
- `VISIT_BASE_COUNT` (optional, default 0) adds a historical offset to the public total; documented in `server/.env.example`.
- Deployed as `0d399e3`; production verified: the first `POST /api/visits/track` returned `{ visitors: 1, today: 1 }`, a second call with and without the cookie stayed at 1, `/api/visits/stats` returned 200, and the footer rendered "1 زائر · اليوم 1" after the Vercel bundle `index-DYJb4bYS.js` went live.
- Follow-up: the older rate limiters still use the default `req.ip` key, which is the shared Cloudflare edge behind Vercel; only `visitLimiter` uses `resolveClientIp`. Consider switching the AI/checkout limiters too if traffic grows.

## Backup encryption + Render environment (2026-11-19)
- Set on Render (aos-api) through the dashboard: `BACKUP_ENCRYPTION_KEY` (64 hex chars), `AI_IP_SALT` (64 hex chars, so visitor/guest hashes no longer fall back to `JWT_SECRET`) and `BACKUP_AUTO=true`; saved with "Save, rebuild, and deploy".
- Boot logs confirmed the scheduler: `[Backup] Next automatic backup at 2026-11-20T03:00:00.000Z` and the stale-state catch-up `[Backup] Post-boot catch-up: stored aos-backup-2026-11-19T09-10-16-711Z.json.gz.enc (40538 bytes)` under `/opt/render/project/src/server/backups/`. The admin panel can now show encryption on and download a fresh encrypted copy.
- Render Free has an ephemeral disk: the daily file disappears on redeploy/restart. Download it from the admin panel, or set `BACKUP_GITHUB_REPO` + `BACKUP_GITHUB_TOKEN` (fine-grained, Contents: Read and write) for the off-server GitHub destination. The backup is AES-256-GCM (scrypt) encrypted before it leaves the process; keep `BACKUP_ENCRYPTION_KEY` outside the server (password manager) or the file cannot be restored.
- **Key is now saved outside Render (2026-11-19):** read from the Render dashboard *Export → Download .env*, extracted, validated as 64 hex chars and stored DPAPI-encrypted at `C:\Users\PC\AppData\Local\AOS-Secrets\BACKUP_ENCRYPTION_KEY.enc` (ACL limited to `DESKTOP-ALF6BCL\PC`). `Get-AosBackupKey.ps1` in the same folder copies it to the clipboard; `README.md` has the manual decrypt command. The plain `.env` export was deleted from Downloads immediately after extraction. The value itself is intentionally **not** recorded in the repo or chat.
- `.env.example` now documents `BACKUP_ENCRYPTION_KEY`, `BACKUP_AUTO`, `BACKUP_HOUR_UTC`, `BACKUP_DIR`, `BACKUP_KEEP` and the GitHub destination.
- All API rate limiters now key on `resolveClientIp` instead of `req.ip` (`2136f04`). `req.ip` is the shared Cloudflare/Vercel edge, so the old keys let one visitor exhaust a limit for every visitor on that edge — registration was only 5/hour for the whole edge. Verified after deploy: `/api/health` 200, `/api/visits/stats` 200, two `POST /api/visits/track` calls from the same page both returned the same totals (dedupe intact), and the footer rendered the count.

## nmap assessment (2026-11-19)
- `nmap -A aos-tech.store` from the owner's Kali box resolved the Vercel edge (216.198.79.1): only 80/tcp and 443/tcp open, 998 filtered. Port 80 answers 308 to HTTPS; 443 serves a Let's Encrypt certificate for `aos-tech.store` (RSA 2048, valid 2026-11-09 -> 2027-02-07) and the Vercel Security Checkpoint (403, `X-Vercel-Mitigated: challenge`) for non-browser clients.
- The OS guesses (VirtualBox/Slirp/QEMU) are meaningless for an anycast edge; nothing on the origin is exposed. `www.aos-tech.store` has its own valid certificate and 308-redirects to the apex.
- No action needed. Aggressive scans against production only extend the challenge; use a staging copy for deeper recon.

## Last Working Session
2026-11-19 — 13th AI tool: complete landing-page generator.
- Built the image→full-page flow: photo stays in the browser, AI writes structured copy, `src/app/utils/landingPage.ts` assembles a self-contained HTML page, sandboxed live preview + `.html` download.
- Server prompt commits `c6e9fa9`, `6239c97`, `d531ed9`; frontend commit `4c2a70b`. Both auto-deployed (Render + Vercel `index-Cl2tlTky.js`).
- Real production generation with a car-vacuum photo: 200 in 11.6 s, 10-section preview, 6 FAQs, embedded photo, working WhatsApp CTA, no scripts/placeholders; downloaded HTML verified; reload restored the saved result and showed the expected "re-upload photo" warning.
- Local checks: frontend and server `npx tsc --noEmit`, `npm run build`; real API responses checked for duplicate words and label repetition before the final prompt tweak.
- Remaining owner actions are unchanged (backup key, Chargily keys, CCP/BaridiMob details); the landing-page free trial was consumed in the test browser, so use another browser/profile or sign in for the extra preview if you want to try generation again.

## Next Step
1. The key is saved outside Render (`C:\Users\PC\AppData\Local\AOS-Secrets\BACKUP_ENCRYPTION_KEY.enc`). Still download the encrypted backup file itself from the admin panel (or Render Shell) before the next deploy/restart and keep both together; Render's free disk is wiped on redeploy.
2. If Chargily keys are available, set `CHARGILY_SECRET_KEY`, `CHARGILY_MODE` and `CHARGILY_WEBHOOK_SECRET` on Render and register `https://aos-tech.store/api/subscription/chargily/webhook`; otherwise keep CCP/BaridiMob + manual activation.
3. Fill the CCP/BaridiMob account fields in the site settings so the payment panel shows real details instead of only WhatsApp.
4. Add subscription status to the account area (optional) so customers see the renewal date without opening `/subscription`.
5. Run further recon on a staging copy, or temporarily allowlist the scan IP in Vercel Project -> Firewall. Looping `curl` against production only extends the Security Checkpoint.
6. Set `VISIT_BASE_COUNT` on Render if the public visitor counter should start from a historical total (default 0).
7. Optional: configure `BACKUP_GITHUB_REPO` / `BACKUP_GITHUB_TOKEN` so the daily backup leaves Render instead of landing on the ephemeral disk.

Optional follow-ups:
1. If Claude Sonnet is preferred, set `AI_MODEL=anthropic/claude-sonnet-5.5` on Render and redeploy.
2. `/ai-tools`, `/ai-tools/calculator`, `/premium-services` and `/subscription` still get their titles/meta from client-side JS only; a prerender step would give crawlers the exact per-page title.
3. `aiLimiter` is now 30 requests / 10 min / IP; watch Render logs for 429s.
4. Keep an eye on the OpenRouter `limit` ($5 lifetime) via `GET https://openrouter.ai/api/v1/key`.


## Last Working Session (2026-11-21)
Typography-only refresh, per the owner's explicit direction: keep the existing layout, colours and motion; change the writing face and remove small tells of machine-generated UI.
- Fonts: self-hosted IBM Plex Sans Arabic (UI, AR/FR/EN) + Bricolage Grotesque (Latin display). Templates load the same families from Google Fonts; per-template palettes and the hero motion layer were deliberately left intact.
- AI-tell cleanup: no gradient text, violet/fuchsia blocks, multicoloured buttons, "New" badges, coloured blur blobs or tracked uppercase labels on the public pages; one blue accent remains. The hero particle backdrop, marquee and template hero animation are unchanged.
- Fix: template previews no longer use inline onclick attributes (CSP); the to-top handler lives in assets/site.js, and the offline page's retry is a plain link.
- Routes: /Subscribe, /Abonnement, /Calculators rewrites added alongside the lowercase versions. Account dashboard shows subscription status; per-route SEO shells are generated at build time.
- QA: typecheck + build pass; 92 templates / 1104 preview files. Local preview shows fallback demo products only because the dev proxy has no backend; production API data was checked and is unchanged.
- Note: an earlier broad styling sweep was reverted in full — do not reapply whitespace-collapsing passes across src/app/components.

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
- Public page `/security-checklist`: 20 protection topics with original AOS copy and prompts, available in AR/FR/EN with full RTL support. It is a reference checklist, not a status report about this store, so no real security gap is exposed.
- Each card has a done toggle, copy prompt and command preview; the hero shows a progress bar and offers reset plus a Markdown download. Progress lives in `localStorage` under `aos_security_checklist_v1`; no API, database or auth changes.
- Routing follows the existing manual pattern in `src/app/App.tsx` (reader helper, lazy import, title for ar/fr/en, 404 list, announcement/footer conditions). Added a footer link, a `vercel.json` rewrite + no-store header, a sitemap entry in `scripts/generate-sitemap.mjs`, and a fifth SEO shell in `vite.config.ts`.
- Verified with `npm run typecheck` and `npm run build`; local preview checked toggling/persistence, copy, reset, language switching and overflow. Production `/security-checklist` returns 200 with the right title/canonical, renders 20 cards and logs no console errors.
- Commits `6d21cac` + `afd1de2` (localized download status markers) pushed; final Vercel production deploy confirmed — live chunk `SecurityChecklistPage-CsCD2iOZ.js`, 20 cards rendered, no failed resources. The real security follow-ups remain unchanged (staging pentest, offsite backup, WAF, DB least privilege, payment webhook) and must not be published on this page.

## Session 2026-11-22 - checklist shortcut in the create-website wizard
- `FactoryWizard.tsx` step 1 now shows a ShieldCheck link card immediately above the templates grid, pointing to `/security-checklist` in a new tab (`target="_blank" rel="noopener noreferrer"`). Text is localized in AR/FR/EN; the small arrow flips in RTL. This keeps the wizard draft intact while the owner reads the prompts.
- Verified: typecheck/build pass; local preview confirmed the click opens the 20-card checklist in a new tab; production `/create-website` shows the shortcut above the 91 template cards with no failed resources or overflow.
- Commit `0199650`, pushed and deployed to Vercel.

## Session 2026-11-22 - copy all prompts
- The checklist hero now has a "نسخ الكل" / "Tout copier" / "Copy all" button next to Download. `copyAll()` builds one plain-text block from all 20 localized `command` strings (numbered with their titles) and appends `REPORT_COMMAND`; it reuses the existing clipboard helper and its fallback. The button briefly switches to a "copied" label and emits a specific toast.
- Clipboard content verified by pasting back into a page textarea: ~5k chars, 20 numbered prompts and the final report prompt. Live button and toast confirmed; typecheck/build pass.
- Commit `a3e6e8e`, pushed and deployed to Vercel.

## Session 2026-11-22 - light-mode readability
- Light mode used `--muted-foreground: #64748b`, which looks faint for the small Arabic copy; the checklist prompts also used `text-foreground/80` at 12 px. No opacity/filter problem was found.
- Changed light `--muted-foreground` to #475569 (slate-600) in `src/styles/theme.css`; dark tokens untouched. In `SecurityChecklistPage.tsx`, prompt/report blocks use full `text-foreground` at 13 px and the smallest labels moved from 10 px to 11 px.
- Verified live in light mode: muted text #475569, prompt text #1e293b at 13 px, 20 cards, no console errors; typecheck/build pass.
- Commit `efb7d18`, pushed and deployed to Vercel.

## Session 2026-11-22 - site-wide light-mode contrast
- The faint text was site-wide, not just the checklist. The cause is Tailwind alpha utilities (`text-foreground/60|70|80`, `text-muted-foreground/50|60|80`) resolving to pale grey on the light background.
- `src/styles/theme.css` now has unlayered `html:not(.dark)` rules mapping those utilities to the solid `--foreground` (#1e293b) and `--muted-foreground` (#475569). Dark mode and `text-white/xx` dark panels keep their original colours; `Admin.tsx` order-id changed to `text-slate-500` to avoid darkening text inside its dark panel.
- Verified on six public routes in light mode (nav/footer links #1e293b, muted copy #475569) and confirmed the dark toggle still works. typecheck/build pass.
- Commit `4f37b0f`, pushed and deployed to Vercel.

## Session 2026-11-22 - per-site owner dashboard
- New capability: every generated site can get a private dashboard at `https://aos-tech.store/site-admin`. Generated pages.dev bundles remain static; the dashboard is hosted on the AOS origin so it reuses the existing API/CORS/cookie path.
- Owner choices: dashboard on AOS store; manage orders/messages + products/prices + content/colours; sign in via a private one-use link issued from the factory console.
- `Site` gained `adminTokenHash` / `adminLinkAt` / `adminSessionVersion`. Secret tokens are random 32-byte base64url, stored as SHA-256 only; claiming rotates the token and the session version, invalidating the old URL and prior sessions. 12-hour JWT with audience `aos-site-admin` in an HttpOnly/Secure/SameSite=Lax cookie scoped to `/api/site-admin`.
- `routes/siteAdmin.ts` + `middleware/siteAdmin.ts` implement me/logout, orders, leads, product CRUD, whitelisted content edits (with `refreshPreview`) and publish; every query is filtered by the session siteId. `SiteFactoryTab` has a "Dashboard link" button calling `/site-factory/admin/sites/:id/admin-link`. `SiteAdminPage.tsx` is the AR/FR/EN RTL/LTR dashboard UI; its API helper deliberately avoids the main client's auto token refresh.
- Vercel: `/site-admin` rewrite + no-store header; robots.txt disallows `/site-admin` and `/api/site-admin`. SECURITY_NOTES.md updated.
- Local DB env is empty; server tsc + root typecheck/build pass. Production smoke test pending after Render applies `prisma db push` and Vercel deploys.
- Vercel free storage warning: removed old unaliased deployments; keep deploy count low (each build ships ~1100 template preview files).

## Session 2026-11-23 - QA pass on the owner dashboard
- The one-use claim link now has a two-step flow: `GET /api/site-admin/claim/:token` renders a confirmation page and leaves the token untouched, and the form's POST exchanges it and sets the cookie. This stops messaging-app link previews from consuming the link. The page uses an impact-only CSP, `Referrer-Policy: no-referrer` and `X-Robots-Tag: noindex`.
- `/site-admin` is excluded from the store chrome (WhatsApp bubble, AI assistant). The page first calls `/me` and only then loads the four datasets, so invalid links yield one 401. Publishing is disabled until AOS confirms payment, and rotating a link asks for confirmation in the factory console.
- Live QA: home/create-website/checklist had zero console errors; `/api/health` 200; `/site-admin` returns the page with a single expected 401; preview route no longer loops.
- Remaining manual test: full claim → dashboard → edit → publish path (no local DB/admin session available).

## Session 2026-11-22 - package price bidi + preview redirect loop
- Prices in the factory wizard showed reversed digit groups in RTL ("45 000" → "000 45"). `money()` (`src/app/components/site-factory/factoryUtils.ts`) now wraps the numeric run with LRI `\u2066` / PDI `\u2069`; the currency label stays outside the isolate. Browser RTL snapshot confirmed the fix.
- Preview URLs (`/api/site-factory/preview/<siteId>/`) looped with ERR_TOO_MANY_REDIRECTS because Express non-strict routing let the `/preview/:siteId` redirect route also match the trailing-slash URL. That route now serves `index.html` when `req.path` already ends with `/`, and only redirects the slash-less form.
- Server tsc + root typecheck/build pass.

### Site-factory image upload fix (2026-11-23)
- The wizard's `ImageField` used the shared `compressImage()` which always made a `data:` URL and loaded it into an `<img>`; phone browsers can fail that silently (iOS data-URL limit) and HEIC files are not decodable by Chrome/Android at all. Reproduced with a real HEIC on a 390x844 emulated phone: logo showed the generic "تعذر تجهيز الصورة" error.
- `src/app/components/site-factory/factoryUtils.ts` now decodes via `createImageBitmap(File)` first (no huge data URL), falls back to a data URL + `<img>`, and only on HEIC failure dynamically imports `heic-to/csp` to convert HEIC/HEIF to JPEG in a worker. The 3.2 MB (790 KB gzip) chunk is loaded on demand; the wasm2js build needs no `unsafe-eval`/`wasm-unsafe-eval` CSP change (`worker-src blob:` already allowed).
- Encoding keeps transparency with WebP when supported, PNG as fallback, then a white-background JPEG for photo-like logos; no recursive re-read of the source file. `FactoryShared.tsx` maps new error codes to localized messages, including specific iPhone HEIC guidance, and shows a progress line while converting.
- `vercel.json` CSP unchanged: generated chunk is `'self'` and the worker is created from a `blob:` URL.
- Production verification (2026-11-23): real mobile request created from `/create-website` with the store template, HEIC logo and JPEG cover — order `WEB-20261123-7B16`, site `cmwt6ypeq00389q5eqp6d3xj4`. Preview served `assets/logo.webp` (512x341, 41 KB) and `assets/cover.jpg` (1600x1200, 23 KB), both 200; zero console errors and zero failed requests. EN error path also verified (broken HEIC -> guidance, valid PNG -> clears). Deployed commit `d72099c` (Vercel `dpl_DLitCGsuq1kQs5eY9ZTjTeVLz9GP`); old unaliased deployments removed. The QA order is stored in production and should be treated as test data.

## Customer password-reset page (2026-11-24)
- The emailed reset URL is built correctly on `https://aos-tech.store/api/auth/reset-password?token=<64 hex>`; the failure was in submitting the form, not in generating or validating the token.
- Edge CSP on `/api/*` replaces any page-level `script-src 'nonce-...'`, so the reset page must not depend on inline JavaScript. It now posts natively with a hidden token field; the endpoint parses form encoding and returns a no-JS HTML result. Never put a reset token or password in a query string after submit.
- `passwordResetLimiter` (10 per 15 min) applies only to state-changing POSTs on `/api/auth/reset-password`; GET/HEAD/OPTIONS page loads are unmetered so a customer cannot lock themselves out by refreshing or by a mail scanner prefetching.
- Verified end to end on production with a real disposable inbox and mobile emulation after Render auto-deploy (`5c83fb5`, `794e825`, `4185d07`).

## Storefront entry loader (2026-11-24)
- `index.html` renders `#aos-loader` outside `#root` (React only owns `#root`), with inline CSS only and an external `/aos-loader.js`; no inline script hashes changed in `vercel.json`.
- Loader only finishes after the app is mounted and the page is loaded, so a stale cached document cannot hide the SEO fallback with a "complete" loader. `boot-guard.js` shows its retry UI inside the loader after 12 s when the app never mounts.
- Localization reads `localStorage.language`; the hint/tagline follow ar/fr/en and `dir` flips to LTR for fr/en. `prefers-reduced-motion: reduce` skips the animation entirely.
- Assets: `/aos-loader.js`, `/aos-loader-avatar.jpg` (extracted from the owner's snippet). Both are in the service-worker precache (v14), and `sw.js` now caches GET navigations only.
- Build-time SEO fallback rewriting keys on `#aos-loader` now (was `#boot-screen`).

## Loader handover timing (2026-11-24)
- Counter reaches 100% only after `window.load` and `__AOS_MOUNTED__`; from there the loader is gone in ~340 ms (short door fade), so the mounted site is never hidden behind a long animation on desktop.
- If a user ever reports it "stuck at 100%" again, check `__AOS_MOUNTED__` (React mount) and `window.load` first — the counter is capped at 92% until both are true by design.

## Entrance loader device scope (2026-11-24)
- The AOS door loader is phone/touch only. Desktop uses `(hover: hover) and (pointer: fine)` CSS to hide it and the external loader script removes the node synchronously; the site is visible immediately.
- Recovery UI for a failed mount is independent of the loader: `boot-guard.js` builds a small overlay when no loader node exists.
- **Vercel cleanup rule:** `vercel alias ls` prints bare hostnames, while `vercel ls --prod` prints full `https://...` URLs. Never compare them directly when deciding which deployments to keep — that mistake removed the aliased deployment once; it was restored by an immediate `vercel --prod --yes` redeploy.

## SEO fallback visibility (2026-11-24)
- `#seo-fallback` is `display:none` from the head CSS and only revealed by a `<noscript>` override. It stays in the HTML for crawlers/no-JS users but can never flash before React mounts — important because the desktop entrance loader is hidden and no longer covers it.
- Check a flash with `browse.navigate({ waitUntil: 'commit' })` and inspect `getComputedStyle(document.getElementById('seo-fallback')).display`.

## Sponsor ad assets (2026-11-24)
- `assets/banners/aos-sponsor/` holds five 1080x1080 Facebook/Instagram ads plus `README.md` (captions + posting notes) and the editable `preview.template.html` / offline `preview.html`.
- All copy is grounded in existing store facts: free delivery above 8,000 DZD, cash on delivery, 69 wilayas, AR/FR/EN websites with an owner dashboard, AI logo/content/CV/chatbot. No invented prices or discounts.
- For paid Meta, lead with the low-text variants (free delivery, order now); the denser service grids are better for organic posts/retargeting.

## Edge protection (2026-11-24)
- `aos-tech.store` is added to Cloudflare Free (zone ID `91ba91b0697550ca994eaf649d2a5cc7`), SSL mode Full (strict), nameservers at Namecheap switched to `daisy.ns.cloudflare.com` / `kipp.ns.cloudflare.com` (propagation pending at time of writing).
- If Cloudflare WAF rules cannot be deployed from the dashboard, the authenticated Vercel CLI is a working fallback: `vercel firewall rules add ... --action deny -y` then `vercel firewall publish --confirm-name aos-tech-store --effects-digest <digest>`. Live rule `Block scanner paths` returns 403 for `/wp-login.php`, `/xmlrpc.php`, `/.env`, `/phpmyadmin`, `/.git`.
- Do not enable Attack Mode or broad bot challenges without the owner's explicit request; they block real customers.

## Cloudflare edge state (2026-11-24, final)
- `aos-tech.store` is Active on Cloudflare Free (zone ID `91ba91b0697550ca994eaf649d2a5cc7`), SSL Full (strict), nameservers `daisy`/`kipp` propagated. Custom WAF rule `Block scanner paths` Active; scanner paths 403, home 200. Vercel firewall keeps an equivalent deny rule as a second layer.
- When deploying a Cloudflare WAF rule via the dashboard, beware two buttons named "Deploy": `nth=0` is "Deploy with API call" (needs a token), `nth=1` is the real UI Deploy, followed by a confirmation dialog Deploy.

## DNS propagation gotcha (2026-11-24)
- After changing nameservers at the registrar, a site can appear down even when the registry RDAP and Cloudflare DNS already show the correct records: recursive resolvers keep the old NS for the old TTL (here 300 s). Confirm with `https://rdap.org/domain/<domain>` and `https://cloudflare-dns.com/dns-query?name=<domain>&type=A`, then flush local DNS / wait out the TTL. Do not revert the nameservers while this happens.
- Cloudflare Free rate limit UI only exposes 10-second periods/durations; the live rule blocks `/login` above 100 requests/10s per IP for 10 s.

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
- PayPal upgrade is free (official UI: `Open an account: Free`; fees only on received commercial payments). The conversion wizard was completed as `Vendeur particulier / Personne physique`, legal name Ayyoub Ikhlef, trading name AOS Tech Store, website aos-tech.store, MCC 5045, USD; legal agreements were ticked by the owner and submit returned 302 to /mep/dashboard. PayPal requested a fresh sign-in afterwards and the handoff timed out, so the account type has NOT been re-verified as Business.
- Owner asked for real PayPal payment on store product orders and site-factory deposits. Added a shared server-computed checkout (`server/src/services/paypalCheckout.ts`, `server/src/routes/paypalCheckout.ts`) with `ORDER:` / `SITE:` custom_id prefixes, return/cancel routes, and dispatch from the existing signed subscription webhook. Order gained `providerRef`/`checkoutUrl` via migration `20261126120000_add_order_paypal_ref`.
- Frontend: checkout offers COD or PayPal; FactoryWizard step 4 offers PayPal and redirects after creating the request; return params show a toast. `/api/paypal/config` and `/api/site-factory/public/config` expose the `paypal` flag.
- Builds pass; commit `fb2cfe3` pushed, Render deployed with migration, Vercel aliased to aos-tech.store.
- Sandbox E2E PASS: order `PAYPALQA20261126A` paid (30.74 USD), site request `WEB-20261126-8260` / `paypalqasite20261126` confirmed (92.59 USD deposit). Treat as QA junk.
- NEXT: owner signs in to verify Business status; create Live app + webhook, switch `PAYPAL_MODE=live` on Render, test a small real receipt.

## Session 2026-11-26 - Business verified and Live mode configured
- The account was still Personal, so conversion was redone. The owner completed the wizard (`Vendeur particulier / Personne physique`); `/mep/dashboard` now opens the Business dashboard, so the account is Business.
- Created Live REST app "AOS Tech Store Live" and a Live All Events webhook on `https://aos-tech.store/api/subscription/paypal/webhook`. Secrets stay in Render.
- Render now runs `PAYPAL_MODE=live` with live Client ID/Secret/Webhook ID and `PAYPAL_USD_RATE=135`; deploy completed and `/api/subscription/plans` returns `paypal:true`.
- BLOCKED: no real Live receipt tested. Need a separate buyer PayPal account (can't pay yourself) for a small purchase (monthly AI plan ~14 USD) before trusting collections in Algeria.

## Session 2026-11-26 - Uiverse brutalist flip card
- Owner chose the craig_8499 "nervous-dodo-39" card (not the warning card) and wanted it on AI tools, packages, subscription plans and premium tiers.
- Added `src/app/components/BrutalistCard.tsx` / `.css` with the Uiverse + MIT credit comment, scoped `uv-brut-` names and unique SVG pattern ids per instance. Hover tilt/scanline/noise/SVG glitch and the `:active` 3D flip are unchanged from the source.
- Used it in AiToolsPage, SubscriptionPage, FactoryWizard package step and PremiumServicesPage tier cards. Build passes; Vercel deployed and aliased; browser check confirmed 13 / 3 / 3 cards. Commit `9481f9e` pushed.
- Follow-up: removed the hard-coded "BUY NOW" pseudo-element text so each card keeps its own site label; added the card to DigitalServices service cards + digital packages (27 cards on home). Static blue backgrounds are now gray (theme light #f5f5f5 / dark #0a0a0a, hero/loading/CTA screens), animated blobs and brand-blue buttons unchanged. Commit `c3d005e` pushed.
- Mobile fixes: flip limited to hover-capable pointers so taps don't stick; CTA bar hidden under 640px; cards are 2-per-row on phones; button label is always white above a thin shine. Remaining `dark:bg-slate-*` public backgrounds switched to neutral gray. A bad PowerShell bulk script corrupted files by replacing `g` with `r`; all were restored from git and changes reapplied safely. Pre-existing untracked Uiverse demo files were left untouched. Commit `bb0fe50`.
- Card height increase scoped to the digital-services section only (`uv-brut-card--tall`). Added three more credited Uiverse elements: GenerateButton (`uv-gen-*`) as the AI generate submit, ChatBotCard (`uv-chat-*`) for multiline prompts in every AI tool, and Tailwind PricingCard (`orange-cougar-98`) as the free-tier card on /subscription. Commit `2396570`, Vercel deployed.
- Added `ProductShowcaseCard` (`uv-sheep-*`, Uiverse silent-sheep-14, MIT credit) to product cards, premium service collapsed cards (expanded detail panel untouched) and site-factory template cards, with full text preserved. Arabic GenerateButton labels render as one word to avoid broken cursive joining. Commit `dd4204b`, Vercel deployed.
- Owner later preferred the older design: reverted only Products.tsx, PremiumServicesPage.tsx and FactoryShared.tsx to `ca5efd3`; ProductShowcaseCard files remain unused in the repo. Everything else kept. Commit `a25d594`, Vercel deployed.
- Reverted the AI-tools experiment too: AiToolsPage back to `9af4c79` (plain textarea + original generate button); ChatBotCard/GenerateButton files now unused. Subscription plans keep the tall brutalist cards. Uncommitted broken edits to vite.config.ts (bare config) and brand.json (invalid JSON comments + violet palette) were restored from git. Commit `ff87908`, Vercel deployed.
- 2026-11-27: Claude Code frontend run was reviewed and mostly reverted. It had broken brand.json JSON, switched identity to violet/pink, replaced admin-driven footer links with hard-coded Arabic and dropped pages/counter, and left 12 unused demo files. Kept only a hero gradient title and a working-hours line in the footer; deleted the unused files and stray `nul`. `.agents/skills/`, `AGENTS.md` and `skills-lock.json` remain untracked (owner's Claude Code skills setup) and were NOT committed.
- Dark mode moved from neutral gray to deep navy to match the blue hero: background `#070c18`, card `#0c1526`, muted `#101b30`, border `#1b2a45`, foreground `#e8eefb`; primary stays `#0b5ed7`. All hard-coded `dark:bg-neutral-*` surfaces replaced with theme tokens across App/Header/StatsSection/Services/Contact/WhyUs/WABubble/AboutPage/WebStudioPage/DemoStorePage. theme-color and manifest background updated. Light mode untouched; LoginPage keeps its own dark gradient.

## Session 2026-11-28 — card readability + hero promo (WAITING FOR «ارفع»)
- Card text: a single scoped `.card-copy` layer at the end of `src/styles/theme.css` moves only small utilities (`.text-sm` 15px; `.text-xs` / `.text-[13px]` 14px; `.text-[11px]` 13px; `.text-[10px]` 12px, with adjusted line-heights). Large text (`text-lg`+) is never touched, so headings keep their scale. Do not add `card-copy` to decorative preview shells such as `TemplatePreview` or the WebStudio browser mockup — it is for real card copy only.
- Applied `card-copy` to the actual card roots in PremiumServicesPage (article + CTA), Services, WhyUs, StatsSection, Contact, AboutPage, PricingCard, Reviews, ProductSuggestions, FactoryShared (text block, badge, CTA), WebStudioPage (tiers, extras, estimate, benefits, steps, proof, FAQ), DemoStorePage, Testimonials, Wishlist, ProductPage (trust card + related cards), DigitalServices (process, guarantees, FAQ, quote panel), SubscriptionPage (account/info cards) and SiteFactoryPage feature cards. Products use fixed CSS sizes in `ProductCard.css`; all service/package/plan/tier cards use `BrutalistCard.css` — both were bumped directly (brutalist description/features 10→12px, badge 9→10px, button 14→15px, mobile 8→10.5px).
- Hero promo card now reads «اكتشف أدوات الذكاء الاصطناعي لتطوير تجارتك الإلكترونية» in AR, with matching FR/EN strings; the old subtitle was removed and the `href="#digital-services"` link kept. The owner's screenshot still showed the old text because nothing has been deployed yet.
- QA passed: `npm run build`; browser checks at 1440×900 and 390×844 in light and dark AR — no clipped text/overflow on product grid, digital-service cards, premium cards, templates, quote form or testimonials. Card copy measured 15/14px as intended; headings unchanged.
- Local `/subscription` error panel during QA is caused by the absent local API at `localhost:3001`; the live Render API is healthy. Pre-existing `npm run typecheck` errors only in the unused `src/lib/capture-error.ts`.
- Current state: **uncommitted and undeployed**. Wait for the owner's «ارفع» before commit/push/`npx --yes vercel --prod --yes`. `public/sitemap.xml` diff is only regenerated lastmod dates. Untracked `.agents/skills/`, `AGENTS.md`, `skills-lock.json` are the owner's Claude Code setup — leave them alone.

## Session 2026-11-28 — create-website gallery redesign (phased, Phase 2 done)
- Owner approved a phased UX redesign of `/create-website` and its 91 templates using the attached `قوالب جاهزة لمشروعك.html` as visual reference: RTL, search + filters, large preview cards, no clashing coloured buttons. Hard constraint: no route/data/logic changes, no text changes inside the real templates. Phase 1 analysis was delivered and approved before any code.
- Source map: `server/src/site-factory/defaults.ts:16-23,52` holds 91 `TemplateSeed` entries with an existing machine `category` (38 distinct keys, e.g. `visual`, `service`, `automotive`); `src/app/utils/siteFactoryConfig.ts` maps them into the client fallback. Live config comes from `GET /api/site-factory/public/config`; DB `SiteTemplate` rows are the editable copy. Previews: static `dist/templates/<slug>/` generated by the `template-previews` Vite plugin (`vite.config.ts:26-72`), plus server-rendered `/api/site-factory/public/template-preview/:slug`. There are 92 demo slugs (91 + `salon`). Playwright/ESLint are NOT installed; root has no lint script.
- Phase 2 files added: `templateCategories.ts` (display-only mapping to 9 buckets with localized labels and tints), `TemplateGallery.tsx` (search AR/FR/EN, chips with counts, empty state, 24-card batches), `TemplatePreviewDialog.tsx` (native dialog, lazy iframe, device toggle, prev/next, primary CTA, secondary new-tab link). `FactoryShared.tsx` `TemplateCard` now shows a 5:4 preview image (`/thumbs/<slug>.webp`, lazy, width/height/alt, CSS fallback) with no watermark/badges/coloured button; the whole card still selects, and a 44px eye button opens the modal. `FactoryWizard.tsx` step 1 renders `<TemplateGallery>`; intro copy updated. `siteFactoryConfig.ts` fallback/normalize now supply the required `paypal` boolean, leaving only the known `capture-error.ts` typecheck errors.
- Beware: Tailwind resets dialog margins, so RTL native `<dialog>` needs `m-auto` or it hugs the right edge. Keep that class.
- Build passes; QA at 1440px and 360px clean. Thumbnails not generated yet (Phase 3), so cards show the CSS wireframe fallback. Not committed/deployed; wait for approval to continue with Phase 3 (Playwright screenshot script) and Phase 4 (template audit).
- Phase 3 done: `playwright@^1.65.1` added as devDependency; `scripts/generate-thumbs.mjs` serves `dist/`, screenshots all 92 `/templates/<slug>/` previews at 1280×800 via system Chrome, hides preview banner/watermark/WhatsApp/toast/animation, and writes `public/thumbs/<slug>.webp` (800px wide, quality 0.8). Flags: `--force`, `--slug`, `--limit`; existing files skipped by default; failed slugs printed and exit code 1. All 92 generated (2.51 MB), 0 failures; `npm run build` copies them to `dist/thumbs`. Regenerate after any template-render change: `npm run build && node scripts/generate-thumbs.mjs --force`. Cards now show real images with the CSS preview only as onError fallback.
- Phase 4 done: `scripts/audit-templates.mjs` audits every built preview at 360×780/touch and `audit.md` holds the report and per-template table. All 92 previews pass RTL, 16px body, zero horizontal overflow, ~0 CLS, focus-visible, 56px WhatsApp, labelled inputs with tel/email, reduced-motion. Small CSS-only fixes applied to shared renderer `server/src/site-factory/render/styles.ts` (theme-toggle/btn-sm/chip/add-btn/sb-slot → ≥44px); touch-target findings fell 2445→1970. The owner then approved ONLY the typography fix: all body-ish paragraphs/lists in shared and template-specific CSS were raised from 12.8–14.7px to `1rem`; small-text count fell 2239→466 (max 48→15), leaving intentional micro-labels. Language/footer 44px targets, palette contrast and Lighthouse were explicitly not applied. After every renderer change: rebuild + regenerate thumbs + re-audit were rerun; `audit.md` reflects the final numbers.
- **Deployed 2026-11-28:** commit `6a36779` (card copy + hero promo + gallery redesign + thumbnails + renderer fixes), pushed to `origin/main`; Vercel production `aos-tech-store-fwiic6rik-ayoubikhlefs-projects.vercel.app` holds all aliases. Render auto-deployed the renderer change (verified 77 `font-size:1rem` rules in the live preview CSS). Production QA passed on desktop and 360px dark mobile. Deploy retries may be needed: first `Not authorized`, second `Upload aborted`, third succeeded. Owner's `.agents/skills/`, `AGENTS.md`, `skills-lock.json` remain untracked by design. PayPal Live receipt test is still the only blocked item.

## Session 2026-11-28 — distinct images per template (NOT deployed)
- Owner request: "put different images in each template" because two sites carrying the same photos looked bad. Investigation found the duplication only in demo previews (92 previews shared 45 photo sets; 70 slugs in 23 shared sets; 19 of 29 cover URLs reused by ≥2 slugs). Customer sites were not affected: they upload their own photos, and missing images render placeholders; demos do not flow into customer configs.
- ✅ Added slug-keyed cover assignment plus per-template photo rotation in `server/src/site-factory/demo.ts` (`overrideInterior`, `preferredGroups`, `slugHash`, `buildCoverMap`) and a `photoId()` helper in `images.ts`. Applied in `buildDemoConfig` after seed resolution; before/after-slider templates keep their first two gallery images paired. Covers are now 92/92 unique and full image sets 92/92 unique (verified by hashing all Unsplash ids per rendered preview). No names, descriptions, slugs, routes, packages, or order logic changed.
- ✅ Rebuilt, regenerated all 92 thumbnails with `--force`, no failures. Browser QA: no broken images, no horizontal overflow, real distinct previews.
- 🚀 **Deployed 2026-11-28** after owner said «ارفع»: commit `250f380` pushed to `origin/main` (97 files). Vercel prod deployment `aos-tech-store-rche13x8k-ayoubikhlefs-projects.vercel.app` is Ready/Production and holds all aliases. Render auto-deployed the renderer. Production verified: hero promo now links to `/ai-tools`; all 92 template covers distinct (92/92 unique sets); gallery and thumbnails live; 360px dark mobile clean. PayPal Live receipt test still blocked.
- **Iframe fix 2026-11-28:** owner reported "aos-tech.store refused to connect" when opening the template preview modal. Root cause: Vercel global CSP `frame-ancestors 'none'` + `X-Frame-Options: DENY` applied to `/templates/*`. Added a `/templates/(.*)` header block in `vercel.json` with `SAMEORIGIN` + `frame-ancestors 'self'` and excluded `templates` from the global carve-out regex. Commit `071b806`, pushed, deployed (`aos-tech-store-1x7k438ae-...`). Production verified: modal iframe now loads the full template with no "refused to connect".
- **Owner free access 2026-11-28:** `ayoubikhlef112@gmail.com` gets free access to all AI tools and subscriptions when logged in. Backend `server/src/services/subscription.ts` (`getActiveSubscription` returns synthetic active yearly subscription with null endsAt; `resolveAiAccess` and `resolveSiteCopyAccess` bypassed); frontend `AiToolsPage` early-returns subscribed state. Commit `6a21174`, pushed and deployed (`aos-tech-store-c6sbvlamu-...`). Production bundle `AiToolsPage-CWA8mPv3.js` contains the owner early-return. PayPal Live receipt test still blocked.
- **Zimam-style Arabic confirmation + customer confirm/reject 2026-11-29 (NOT deployed):** owner tested from phone, saw English message + empty emoji squares, sent the Zimam screenshot and said «اعملها نفس ما في الصورة بالضبط»; chose Arabic always and customer replies «تأكيد»/«رفض». `whatsapp.ts::messageFor()` now mirrors the screenshot (image preview, Arabic product/price/order lines, «تأكيد الطلب» phrase, no emoji), templates use IMAGE header + 5 vars + 2 QUICK_REPLY buttons, generic webhook gets `interactive` buttons. Fixed shared `whatsappNumber()` so `+213 06…` no longer becomes `213069…`. New runtime `WhatsAppConfirmation` table + `whatsappConfirmations.ts` (record/find/mark, HMAC signature check) and `routes/whatsappWebhook.ts` (GET handshake, signed POST, keyword/payload parsing → order `processing`/`cancelled` with stock restoration or site request `confirmed`/`rejected`, status events, Arabic follow-up). `ensureWhatsAppSchema()` runs at boot. `whatsapp-templates.json` and `.env.example` updated. Server tsc/build clean; QA proved Arabic text, buttons, messageId, phone normalization, webhook 200/403/401 flows. Deployed `be6d9ae` (Vercel `aos-tech-store-j50y4icqw-...`, Render auto-deploy); webhook route live (403 without verify token), config still `provider:'link'`. Meta app **AOS Tech Store** created via the old `apps/create/` flow (Business type, portfolio optional) after owner entered the password in the browser: App ID `1672556027855100`, App Secret + generated verify token set on Render (`WHATSAPP_APP_SECRET`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN`), webhook configured in Meta (Whatsapp Business Account object, callback `https://aos-tech.store/api/whatsapp/webhook`, `messages` subscribed) and live GET verification returned the challenge. Secrets only in local temp `meta-app.json`, never committed. WhatsApp onboarding is STILL temporarily blocked by Meta («تم حظرك مؤقتًا» / try later toast) on both portfolios, so no Phone Number ID / access token yet and auto-send remains off; owner must retry later or contact Meta support. 2026-11-30: captured the exact failure — `useCreateWAMETestAccountsMutation` returns error **2859015** («حسابك مُقيّد حاليًا», api_error_code 10, `xfb_create_wame_test_account`), an account-level restriction, and Business Support Home lists no appealable issue. Alternative path via Business Suite → Messaging accounts → إضافة reaches a reCAPTCHA gate; `browse.handoff` fails instantly here, so owner must tick the box in the visible tab themselves. Owner wants to register the current store number (must first be removed from the WhatsApp consumer app; history loss). Wizard left filled (`AOS Tech Store`, category `تسوق وبيع بالتجزئة`) waiting at captcha. Owner then complained the customer «لا يمكنه الضغط على تأكيد أو رفض»: wa.me messages have no native buttons, so implemented signed tap-to-decide links in every confirmation (`/whatsappConfirmations.ts` code column + HMAC tokens, `whatsapp.ts::messageFor()` links, `routes/whatsappDecision.ts` GET screen + POST applying the webhook's `applyDecision`). Deployed `5057c7d`; production GET verified. Keep `restoreOrderStock` exported from `routes/orders.ts`. Later same day: admin badge/stats/filter now show `مؤكد - قيد المعالجة` for `processing` (still the intended DB state for a confirmed order); wa.me cannot attach media, so confirmations use `GET /api/whatsapp/preview/:code` with og:image from new `imageUrl`/`title` columns so WhatsApp shows the product photo as a preview card. Deployed `85cc213` (Render + Vercel prod `aos-tech-store-hy1rteulk-...`), live og tags and label verified. Also added DB-driven delayed auto-confirmation (`services/confirmationScheduler.ts`, commit `9ccb464`, Render live `[k5bdj]`): new orders/site requests older than `WHATSAPP_CONFIRM_DELAY_MINUTES` (default 15) with no confirmation row get a confirmation at boot + every 2 minutes. Current `provider:'link'` means it only prepares the wa.me message; real delivery still needs the Meta WABA/captcha step. 2026-11-30 Meta update: filled missing business contact info in Business Suite (legal name AOS Tech Store, Algeria, Cité Asslam/الطاهر/جيجل/18000, phone 0674113290, site aos-tech.store; tax ID optional, left blank) which cleared the policy gate; wizard reached phone entry but `+213674113290` is rejected with «already in use by another WhatsApp account — migration not supported». Owner must free that number (delete from WhatsApp app) or give a fresh unused number; no WABA/token yet. Owner supplied a new number `+213 667663807`; a WhatsApp account was created with display name `AOS Tech Store`, status pending (name review / business not verified). Messaging account id `182933348190709`, WABA id `1029915616795359`, Phone Number ID still unknown. Graph API Explorer user-token route being used because the system-users «+ إضافة» button is disabled; first pasted token was invalid, fresh token generated but not used yet. Session paused at owner's request; next step is token exchange + ID discovery + Render env wiring. Image preview fixed (`findConfirmationByCodeAny` + `?img=` in preview URL, commits `cdaa45f`/`3213b5a`) so new messages show the real product photo; old forwarded messages show the logo until resent. Meta setup is blocked by an account gate: logged-in Meta app wizard refuses the business-portfolio step («لا تتوفر أنشطة تجارية») despite two existing portfolios with full owner access; real phone number/business verification and template approval also need the owner. Need from owner: eligible/verified Business Portfolio, finished app with WhatsApp use case, business phone number, App ID/Secret, Phone Number ID, access token, verify token — then set Render env, point webhook to `https://aos-tech.store/api/whatsapp/webhook`, submit templates and verify.
- **WhatsApp confirmation with product/service image 2026-11-29 (DEPLOYED `bc97dba`):** owner saw a Zimam promo video and asked for the same feature — automatic WhatsApp confirmation with the product/service picture so he never calls the customer. Free + strong + no owner setup; all order kinds; language per customer. Reused the existing `WHATSAPP_WEBHOOK_URL` instead of adding a paid provider. New `server/src/services/whatsapp.ts::sendConfirmation()` picks Graph image-header template (`order_confirmation_<lang>`) when `WHATSAPP_PHONE_NUMBER_ID`+token exist, else generic webhook image+caption, else a wa.me link with the hosted image URL in the text (WhatsApp renders a real image preview, one tap to send). New `server/src/services/confirmation.ts` resolves images: catalog product image, `/aos-logo.png` for digital services, `/thumbs/<templateSlug>.webp` for site requests; detects language from customer name (ar script/fr accents/en) or uses `SiteRequest.language`. New `GET /api/whatsapp/config` + admin-only `POST /api/whatsapp/confirmation` in `server/src/routes/whatsapp.ts` (mounted in index.ts). Admin order confirm (`processing`/`completed`) and site-request confirm trigger it; PayPal order/deposit capture trigger it server-side; manual WhatsApp buttons added in both Admin views. 3 new IMAGE-header templates in `whatsapp-templates.json`; env docs in `server/.env.example`. Server + frontend builds clean; Node fake-webhook QA and Playwright Admin/factory QA passed with no console errors. Owner said «ارفع كل شيء بدقة» → committed `bc97dba`, pushed to `origin/main`, Vercel prod `aos-tech-store-a5zd233qb-...` aliased to `https://aos-tech.store`, Render auto-deployed. Production checks: `/api/whatsapp/config` → `{"configured":false,"provider":"link"}` (no webhook set on Render yet, so one-tap wa.me fallback is live), admin-only POST returns 401 without sending, Admin JS chunk contains the endpoint + Arabic copy, `/subscription` cards unchanged. To enable hands-free sending later, set `WHATSAPP_WEBHOOK_URL` (+ optional Graph token/phone id) on Render and approve the 3 `order_confirmation_*` templates in Meta — no code change needed.
- **Dark-mode card restyle 2026-11-29 (DEPLOYED `f531111`):** owner said the plan cards clashed with the dark-mode navy background. `BrutalistCard.css` gained a `.dark` block that re-cuts the white/black brutalist card in the site palette: body `#0d1a2d`, border `#26436e` (2px), blue-steel radial header, `#8fb6ff` icons, `#a7bad6` body copy, primary-blue action bar, blue offset shadow/scanline; light mode untouched. `/subscription` now renders the free tier with the same `BrutalistCard` (was `PricingCard`; `PricingCard.tsx` kept but unused) and the grid is `grid-cols-2 xl:grid-cols-4` so the 4 cards fill one row instead of leaving an orphan at 3 columns. Added `.uv-brut-card--cta` so the free card keeps its action bar on touch screens. Verified at 1440/1280/1024/768/390 in both themes with Playwright; build passes, tsc only the known `capture-error.ts` errors. Owner approved with «ارفع» → committed `f531111`, pushed to `origin/main`, deployed via `npx vercel@latest --prod --yes` to `https://aos-tech.store` (deployment `aos-tech-store-cj729ac9e-...`). Production check confirmed the dark CSS is live (4 cards, `rgb(13,26,45)` body, blue 2px border, CTA class present) at 1440px and 390px.

## Session 2026-12-01 — WhatsApp Cloud API connected
- Resumed the paused Meta setup. The Graph API Explorer user token (scopes `business_management`, `whatsapp_business_management`, `whatsapp_business_messaging`, `public_profile`) is valid for ~60 days (expires 2027-01-30).
- Real Cloud API IDs: business portfolio `Royz الجزائري` `123263082894892`; **WABA `1829331348190709`**; **phone number id `1379826385223061`** (`+213 667 66 38 07`, `verified_name` `AOS Tech Store`, `name_status` AVAILABLE_WITHOUT_REVIEW, `code_verification_status` VERIFIED). The Business Suite “Messaging account” ids seen earlier (`182933348190709`, asset `1029915616795359`) are NOT the Cloud API WABA.
- `POST /{waba}/subscribed_apps` → success (app `1672556027855100`). `POST /{phone-number-id}/register` with a 6-digit two-step PIN → `{"success":true}`; phone `status` PENDING → **CONNECTED**, `account_mode` LIVE. PIN + IDs stored only in local temp `meta-app.json`; never committed.
- Render env (dashboard, “Save, rebuild, and deploy”): `WHATSAPP_PHONE_NUMBER_ID=1379826385223061`, `WHATSAPP_WEBHOOK_URL=https://graph.facebook.com/v21.0/1379826385223061/messages`, `WHATSAPP_ACCESS_TOKEN` (60-day user token). `WHATSAPP_APP_SECRET`, `WHATSAPP_WEBHOOK_VERIFY_TOKEN`, `PUBLIC_SITE_URL` were already set.
- Templates created via API with an image header sample uploaded through `/{app-id}/uploads`: `order_confirmation_ar` `3777406945745539`, `order_confirmation_fr` `1859877591712944`, `order_confirmation_en` `1128705256797565`, `order_status` `925694287203810`, `order_status_fr` `1889492509074048` — all PENDING review.
- Code `1e2b0f8`: Graph template payload no longer sends `button` parameter components (Meta rejects parameters for QUICK_REPLY buttons; taps arrive as button text, already parsed by the webhook). `whatsapp-templates.json` rewritten in the current `BUTTONS` format with example values; `order_status` emoji removed because the owner’s WhatsApp renders them as squares.
- Limitation: system-user creation returns `(#100) ... capability` and Business Suite’s «+ إضافة» is disabled while the portfolio is unverified, so the current token must be refreshed before it expires (or business verification completed for a permanent system-user token).
- Next: template approval → `/api/whatsapp/config` should report `provider:'graph'` → one real confirmation + «تأكيد»/«رفض» test → verify `processing`/`cancelled` and stock restore.
- Live status 2026-12-01: `/api/whatsapp/config` → `{"configured":true,"provider":"graph"}`; Render deploy `eb40760` Live. A direct Graph API text to the owner’s number returned HTTP 200 with a `wamid`, proving token + phone id + delivery. `eb40760` also deletes a pending row when Graph returns `132001`/`132000` (template still in review / parameter mismatch) so the scheduler retries the order after approval instead of blocking it. Templates remain `PENDING` with `rejected_reason: NONE`.

## Session 2026-12-02 - WhatsApp fully wired (templates approved, app Live, token renewed)
- All five templates are **APPROVED**: `order_confirmation_ar` `3777406945745539`, `order_confirmation_fr` `1859877591712944`, `order_confirmation_en` `1128705256797565`, `order_status` `925694287203810`, `order_status_fr` `1889492509074048`.
- The Meta app is **Live** (developer alert + email "AOS Tech Store switched to live mode"). The dashboard header still displays "App Mode: Development" because of a Meta UI caching bug; the header toggle, the alert inbox and the email all say Live.
- The 60-day user token was refreshed through `oauth/access_token` (expires ~**2027-01-30**), stored in `wa-token-long.txt` outside the repo, and saved on Render as `WHATSAPP_ACCESS_TOKEN`. A manual deploy of `db8060b` finished Live (2m 31s).
- Webhook path verified on the new deploy: `GET /{app-id}/subscriptions` shows `whatsapp_business_account` active on `https://aos-tech.store/api/whatsapp/webhook` with `messages` v27.0; `GET /{waba}/subscribed_apps` lists the app; the dashboard "Send to server" sample arrived as `[WhatsApp] Inbound text from 16315551181`; a real status callback appeared as `[WhatsApp] Status delivered for 213674113290`; a signed synthetic POST returned 200.
- Direct Graph template sends with the new token (TEST-001..004, image header + Arabic body) returned HTTP 200 and a `wamid` each time, so outbound messaging works. The four test messages were sent to the owner's number `+213 674 113 290`.
- Still open: connecting the business portfolio `Royz الجزائري` is blocked by Meta's temporary account restriction ("Your account is restricted right now"); the final real-order test (scheduler send after 15 min, button tap, `processing`/`cancelled` + stock restore) has not been executed; the token must be renewed before 2027-01-30 unless a System User is created after business verification.
- `public/privacy.html` is now tracked in git; it is required by Meta to keep the app Live and was already published at `https://aos-tech.store/privacy.html` (HTTP 200).


## 2026-12-03 - Site template photos + sitemap image normalization (reviewed & completed)

What Claude Code already did (committed in 250f380, already on main):
- Added a verified Unsplash photo library in server/src/site-factory/images.ts with a category-specific group per type (pharmacy, medical, clinic, doctor, pharmacist, food, bakery, restaurant, law, estate, hotel, construction, car, cars, tech, ...). No new network dependency; URLs only.
- demo.ts: per-template photo uniqueness. buildCoverMap gave every demo slug a distinct cover; overrideInterior rewrote cover + gallery + product images + team photos per slug; CATEGORY_GROUPS maps template category -> preferred photo groups.
- 92 demo templates are rendered; 1104 preview files generated.
- scripts/generate-sitemap.mjs: normalizeImageUrl() rewritten to convert known external image hosts (licbplus.com, wikimedia.org, placeholder.com, imgur.com, shopify.com, cloudflare.com, storage.googleapis.com) to local/Unsplash images; keyword->Unsplash category mapping (keyboard/mouse/headset/tech); local /products/* and valid absolute URLs kept. public/sitemap.xml regenerated (15 URLs, no external image hosts).

BUG FOUND AND FIXED (this session, committed):
- The original buildCoverMap assigned covers by index across ALL photo groups, ignoring template category, so non-automotive templates (pharmacy, medical, clinic, restaurant, store, visual, ...) got CAR covers/images. Live site confirmed car photos on /templates/pharmacy, /templates/medical, /templates/clinic, /templates/restaurant.
- rotatedGroups rotated the preferred groups by slug hash and primary = groups[0], so even pharmacy/medical/restaurant could pick the secondary group (medical/bakery) first.
- Product images rotated through secondary groups, e.g. pharmacy products got medical/doctor photos.
- Team photos were overwritten with category (non-people) photos, e.g. pharmacy staff shown product/shelf images instead of pharmacist photos.
- Uniqueness fallback picked any unused id across ALL groups, re-introducing car images.
- 'car' was listed in CATEGORY_GROUPS.store; automotive/showroom included 'construction'.

Fix in server/src/site-factory/demo.ts:
- groupsFor(): no rotation; mapped category first; demo-only slugs (e.g. salon) infer group from seed cover; default = photo/tech/landing.
- buildCoverMap(): only pick unused ids from the template's preferred (category-appropriate) groups; if all used, repeat a preferred photo; never leak a wrong-category id; keep global uniqueness when possible.
- primary = groups[0]; product images always from the primary group; gallery uses preferred groups in order; team members whose photo is already a people group (person/doctor/pharmacist) keep a real person (varied per slug); others use preferred groups.
- CATEGORY_GROUPS: store=['tech','office'] (removed 'car'); showroom=['car','cars']; automotive=['car','cars'] (removed 'construction').
- Removed unused rotatedGroups.

Verification:
- npx tsc --noEmit (server): clean.
- npm run build: success; 92 templates / 1104 files.
- Script over dist/templates/*: NON-AUTO WITH CAR PHOTOS = none; BAD COVERS = none. Pharmacy: cover+gallery+products all 'pharmacy'; medical/clinic -> medical; restaurant -> food/bakery; ecommerce-dz -> tech/office; salon -> beauty.
- Browser: /templates/pharmacy/ loads HTTP 200 with correct Arabic content (image viewing unavailable in this environment).
- Root npm run typecheck still has pre-existing unused errors in src/lib/capture-error.ts (unrelated, documented in TASKS).

Also this session: verified Claude Code's uncommitted work before pushing; NOT pushed .agents/skills/, AGENTS.md, skills-lock.json.

## 2026-12-03 status
- Committed 1a44ab9 on main; pushed to origin/main (b4f0656..1a44ab9).
- Vercel production deploy started (npx vercel@latest --prod --yes); result pending.
- Confirmed working-tree changes exclude .agents/skills/, AGENTS.md, skills-lock.json.

## 2026-12-03 deploy result
- Vercel production deploy READY: https://aos-tech.store (aos-tech-store-dcrackdl1-ayoubikhlefs-projects.vercel.app).
- Re-verified live https://aos-tech.store/templates/pharmacy/ HTTP 200: NO car images; uses pharmacy + pharmacist photos. Live https://aos-tech.store/templates/medical/ HTTP 200: medical/doctor photos.

## Session 2026-12-06 - 14th AI tool (product video) + premium landing redesign

### Product video from one photo (`product-video`)
- New 14th seller tool in `src/app/data/aiTools.ts` (Video icon, `needsImage: true`, `create` stage). Fields: `productName` (required), `price`, `hook`, `cta`, `details`, `contact`.
- Uploading a product photo is enough: the studio renders locally with Canvas. Formats: reel 1080x1920, square 1080x1080, wide 1920x1080. Styles: five art directions; durations 6/8/10 s.
- Export uses `WebCodecs` (`VideoEncoder` + `VideoFrame`) and `mp4-muxer@5.2.2` for H.264 MP4 at 30 fps; if WebCodecs is unavailable it falls back to `MediaRecorder` WebM. Poster PNG download and filename slug are included.
- AI is optional and only writes copy (`HOOK`, `TITLE`, `CTA`, `CAPTION`, `HASHTAGS`); `parseProductVideoCopy()` fills the form. The product photo is never sent to the server for this tool. Rendering/export stays available after the free trial is used; only AI copy is metered.
- Layout is measured before drawing: long product names and hooks step down in font size until they fit 2 lines (portrait) or 3 lines (square/wide), and only truncate with an ellipsis at the minimum size. Price is a typographic line in the copy column, not a floating chip over the photo. Stress-tested with a ~68-char name and ~82-char hook in all three formats with no overlap.
- Verified: 8 s 1080x1920 MP4 (~5.1 MB) exported and downloaded; WebM fallback exported 6 s; no console/page errors. Server `npx tsc --noEmit` passes. Frontend build passes; root `npm run typecheck` still only fails on pre-existing `src/lib/capture-error.ts` (`@sentry/nextjs` / `process`).

### Landing-page generator redesign
- `landingPage.ts` keeps parsing/types and delegates markup to `src/app/utils/landingPageTemplate.ts` (editorial hero, trust strip, story, benefits, audience, details, offer, guarantee, reviews, FAQ, final CTA, mobile order bar). The fallback page was rebuilt too.
- `landingThemes.ts` now ships five complete art directions: `aos`, `noir`, `editorial`, `sable`, `azure` (+ `auto`). Each has its own palette, type scale and surface treatment; the page is script-free and only loads Google Fonts.
- The old Three.js/GSAP hero and the `aurora`/`neon` themes are gone. `vercel.json` preview CSP no longer allows jsDelivr/cdnjs scripts; `public/landing-preview.html` still receives HTML through `postMessage`.
- Verified with mocked copy: 11 sections, embedded product image, no horizontal overflow, all five themes switch without reload; HTML download ~70 KB. Build passes.
- Committed `95ba23c`, pushed to `origin/main`, deployed to Vercel production (`dpl_5WMu8TW1vTTixWJWhJADHUNrjUMY`, aliased to `https://aos-tech.store`). Live checks: `/ai-tools` title "14 أداة ذكاء اصطناعي", 14 `.uv-brut-card` cards including video + landing; 6 s 1080x1920 MP4 exported from the live video studio; landing mock rendered 9 sections + image, all 6 theme chips present, switching to `noir` worked; `/api/ai/generate` with `product-video` returned 200 `mock:false`; preview CSP is `script-src 'unsafe-inline'` and main CSP has `media-src 'self' blob: data:`. Only the known Cloudflare Insights CSP console message remains.

## 2026-12-06 - Product video tool: generate without VIDEO_MODEL

- User reported product-video tool should generate from product image + description without requiring VIDEO_MODEL.
- Root cause: "Generate pro video with AI" path in src/app/components/AiToolsPage.tsx called server /api/video scenario+jobs (OpenRouter video job) which requires server video provider/key (VIDEO_MODEL/OpenRouter). When not configured it failed.
- Fix: generateAiAdVideo now tries scenario (optional) then tries server video job; on config-missing/not-configured/401/403 video-provider errors it falls back to local browser rendering (exportProductVideo, Canvas/WebCodecs/mp4-muxer) using product image + description/fields. If scenario generation fails, local render still runs from image+description.
- Local export button already existed and remains unchanged.
- Verified: npx tsc --noEmit shows only pre-existing src/lib/capture-error.ts errors.
- Files changed for this fix: src/app/components/AiToolsPage.tsx only. Not committed: package.json metadata edits (unrelated), .agents/skills/, AGENTS.md, skills-lock.json, server/scripts/wa-*.mjs, server/uploads/, test_prod_full_flow.cjs.

## 2026-12-06 - Product video: "complete ad" (no VIDEO_MODEL)

- User asked to make generated product videos complete ads like reference MP4 (C:\Users\PC\Downloads\ad01349b-e456-4cbf-a743-e4a52af06111.mp4). ffprobe: 15.77s, 720x1280 (9:16), 30fps H.264, AAC stereo audio.
- Changes in src/app/components/AiToolsPage.tsx: default duration 15s; local export/generate path now tries TTS (api.video.speech, no VIDEO_MODEL) and composes narration with composeAiAdVideo into the rendered canvas video; if TTS fails keeps silent video. Manual Export button also adds narration when available.
- This keeps generation working without VIDEO_MODEL (local canvas render + optional TTS). Server OpenRouter video job remains optional fallback path.
- Not deployed in this note; needs commit/push/deploy.

## Session 2026-12-08 - phone entry loader: neon GIF once per tab

- Replaced the phone boot card with a full-screen neon "secure connection" entrance. `#aos-loader` is a fixed overlay: the 398x430 GIF (`public/aos-loader-neon.gif`, 9 frames, 633 KB) is centered and scaled to fit the viewport, over a 2.3 KB blurred still frame generated from the GIF (`public/aos-loader-neon-bg.jpg`) so the `contain` letterboxing blends into the background. A dark bottom gradient keeps the progress row legible. The old door/floor/scene card and the tagline were removed; only "AOS Tech Store", the hint and the green/teal 2px progress bar (0-100 plus percentage) remain.
- `public/entry-guard.js` runs synchronously in `<head>` and sets `html[data-aos-entry]` from `sessionStorage['aos-entry-shown-v1']`: first document load in a tab -> `show`, later full loads/reloads -> `skip`. `aos-loader.js` removes the loader immediately when the value is not `show`, so internal full-page navigation never replays it and never requests the GIF. A new tab or browser session shows it again.
- Phone only: `@media (pointer: coarse)` supplies the GIF and backdrop; `(hover: hover) and (pointer: fine)` hides the overlay and `aos-loader.js` removes it while parsing, so desktop makes zero GIF requests.
- Service worker bumped to v16 and `/entry-guard.js` added to `PRECACHE_URLS`. The 633 KB GIF is intentionally not precached; it is downloaded once per tab by phones only. The old `aos-loader-avatar.jpg` stays on disk but is out of precache.
- Files: `index.html`, `public/aos-loader.js`, `public/sw.js`, `public/entry-guard.js`, `public/aos-loader-neon.gif`, `public/aos-loader-neon-bg.jpg`.
- Verified locally (`vite preview` + installed Chrome through Playwright) at 320x568, 360x800, 390x844, 412x915 and 568x320: overlay covers the viewport, no horizontal overflow, OCR reads "AOS TECH STORE" and "SECURE CONNECTION ESTABLISHED". First entry requested the GIF (200); a second load in the same tab and `/create-website` requested 0 GIFs; desktop removed the loader and requested 0 GIFs. No console/page errors; `npm run build` passes.
- Committed `f0fc2ed` (on top of `3c015a0`), pushed to `origin/main`, Vercel production `dpl_4xTJk9H58P6f5g5sJD9jFgsivkjb` READY and aliased to `https://aos-tech.store`.
- Live verification on the alias with an iPhone 13 profile: `data-aos-entry=show`, overlay 390x664, GIF 200, 0 page errors; navigating to `/create-website` afterwards removed the loader and made 0 GIF requests; desktop 1440x900 removed the loader, made 0 GIF/backdrop requests and rendered the H1.
- Caveats: the GIF is 633 KB and is fetched once per tab (then browser-cached); `contain` intentionally leaves blurred backdrop bands on tall phones. `package.json` metadata edits remain uncommitted and unrelated.

## 2026-12-08 - loader redesign v2 (local, awaiting approval)

- The owner rejected the bitmap GIF entrance as inconsistent and asked for a smooth 4K-quality result. The source GIF is only 398x430, so full-screen use upscales it; a literal 4K video would be tens of MB and delay the first phone paint.
- Replaced the GIF/backdrop with a procedural canvas scene inside `public/aos-loader.js`: vector shield, lock and check badge, orbital rings and ticks, data particles/streams, scanline, pulse rings and "SECURE CONNECTION / ESTABLISHED" status text. It renders at `min(devicePixelRatio, 3)`, so it is native-sharp on high-density phones and scales to 4K displays, with zero image requests.
- Markup now uses `<canvas id="aosNeon">`; CSS keeps it full-screen under the existing gradient, title, progress bar and hint. `aos-loader-neon.gif` and `aos-loader-neon-bg.jpg` are no longer referenced (kept on disk).
- Compact landscape uses a smaller shield and a single ring; portrait places the status text below the outer ring. Reduced-motion draws a single completed frame.
- Verified locally: build passes; 320x568, 360x800, 390x844, 412x915 and 568x320 render without overlap; zero GIF/bitmap requests; loader removes itself after mount; internal navigation removes it; desktop removes it and renders the H1. Preview API 500s come from the absent backend and are unrelated.
- Not committed or deployed yet; waiting for the owner's feedback on the visual direction.

## 2026-12-08 - entrance loader removed completely

- The owner rejected both the GIF and the canvas versions and asked to remove the screen entirely ("انزع التعديل لا تضع اي شيء خليه يدخل على طول"); there is no replacement animation.
- `index.html` no longer loads `entry-guard.js`, `boot-guard.js` or `aos-loader.js`; the `#aos-loader` markup, its CSS and the `data-aos-entry` gate are gone. The app mounts directly on the normal page background.
- Build-time SEO fallback rewriting now anchors on a new `<!-- aos-seo-fallback-end -->` marker instead of the removed `<div id="aos-loader">`, in both `vite.config.ts` (route pages) and `api/product-page.ts` (product pages).
- `public/sw.js` is v18 and precaches only `offline.html`, `favicon-192.png`, `icon-512.png` and `manifest.json`. Loader scripts are no longer precached. The loader files stay on disk but are unreferenced.
- Verified locally and on production: zero `#aos-loader`/canvas nodes, zero requests for loader assets on mobile, desktop and `/create-website`, the app mounts and renders its own H1, and the built HTML contains no loader references.
- Committed `74efe7b`, pushed to `origin/main`, deployed `aos-tech-store-lcoz3fqi6-ayoubikhlefs-projects.vercel.app` to https://aos-tech.store (service worker v18 live).

## 2026-12-08 14:30 - APLTech CSV product import (live)

- Imported C:\Users\PC\Desktop\product-scraper\exports\products_20261208_134235.csv (564 rows) into production os_products (Setting table) using server/scripts/import-apltech-products.ts.
- Result: 564 added, 0 updated, total products in DB/API became 572. All 564 imported products have image URLs from the CSV (image + images[]), SKU APL-<csv row #>, stock 10, hidden false.
- 97 rows without their own image were variant rows; importer kept them as products with inherited parent image and combined name (e.g. PC PRE BUILD HELIOS - WITH 16GB RAM). Categories were auto-guessed.
- Verified via production API GET https://iueefgma6y.onrender.com/api/products returning 572 products / 564 APL SKUs.
- Import script is local/uncommitted (server/scripts/import-apltech-products.ts); it reads CSV, is idempotent by SKU, and preserves existing product IDs/stocks on rerun. No secrets stored.

## 2026-12-08 14:56 - Products pagination UI

- Replaced the products pagination in src/app/components/Products.tsx from "render every page number + text Previous/Next" to a compact windowed pagination (first/last/current neighbors + ellipsis, icon prev/next buttons, RTL-safe chevrons).
- Fixes overflow/inconsistency on mobile and desktop when product count is large (572 products = 48 pages).
- Verified on production after deploy: desktop and mobile show compact 1 2 3 4 ... 48 pagination.
- Commit 6382dd4, deployed to https://aos-tech.store.

## 2026-12-08 15:12 - APL-564 removal

- Removed APL-564 (HEADSET ATTACK SHARK L80 PRO, id 617 at time of deletion) from production os_products.
- During first delete attempt, DB read returned 533 products (39 APL rows missing vs the 572 expected after import). Likely cause: an admin-panel/browser save overwrote DB with a stale pre-import catalog while the panel was open. Restored by rerunning idempotent server/scripts/import-apltech-products.ts (added 40, updated 524, total 572), then removed APL-564 cleanly (572 -> 571).
- Final verified production API: 571 total, 563 APL SKUs, no APL-564.

## 2026-12-09 - Scroll performance + order sheet fix + catalog restore

### Scroll performance
- Removed the three infinite `animate-blob` layers behind the whole page (`LiquidBackground` in `src/app/App.tsx`); the washes are now static and use a 100px blur instead of 120px.
- Header: removed `backdrop-blur-xl` from the sticky header; the scrolled state is now rAF-throttled and uses an opaque background plus shadow.
- `ScrollProgress` writes `scaleX()` straight to a ref instead of calling `setState` on every animation frame.
- `TiltedCard` enables perspective, `preserve-3d`, `will-change` and pointer handlers only for `(hover: hover) and (pointer: fine)`; touch devices render a flat image.
- Removed the ambient scanline animation from `BrutalistCard` (it still runs on hover).
- Removed decorative backdrop blurs from Hero, Testimonials, Services, DigitalServices, LiveActivity and NewsletterForm, using solid/opaque surfaces where needed for contrast.
- Product card images use `mix-blend-mode: normal` (the media panel is solid white, so multiply looked identical but cost an extra blend pass).
- Service worker bumped to `aos-cache-v19` / `aos-static-v19`.

Measured with Playwright/Chrome, 4x CPU throttle, 300-step full-page scroll, before -> after:
- Desktop: avg 27.2 -> 17.4 ms, p95 50 -> 27.9 ms, p99 88.9 -> 50 ms, long tasks 329 -> 0 ms, frames over 100 ms 3 -> 1.
- Mobile: avg 28.9 -> 22.2 ms, p95 50 -> 33.3 ms, p99 66.3 -> 44.5 ms, long tasks 587 -> 51 ms, frames over 50 ms 15 -> 2.

### Order sheet layout
- `src/app/components/Products.tsx`: sheet widened from `sm:max-w-4xl` to `sm:max-w-5xl`; grid changed from `1.3fr_0.9fr` to `minmax(0,1fr)_360px`; `min-w-0` added to both columns, section wrappers, field grids and field cells; divider changed from `lg:border-r` to `lg:border-s`.
- `src/styles/theme.css`: `.aos-sheet` now sets `overflow-x: hidden` so one long select/value cannot make the sheet horizontally scrollable and clip the other column.
- Verified locally and on production: 1156x870 -> sheet 1024 px, columns 662/360, zero overflowing descendants; 1024x800 -> 976 px, 614/360; 390x844 -> single column 388 px. No horizontal document overflow at any size.

### Catalog restore (445 -> 571)
- Production API had fallen to 445 products (437 APL), with 127 CSV rows missing (including `APL-564`); an admin-panel snapshot had overwritten the imported catalog again.
- Re-imported the CSV minus row 564 with the new `--only-missing` mode of the local `server/scripts/import-apltech-products.ts`, so existing products, stock and admin edits were not overwritten. Result: 126 added, 0 updated, total 571.
- Verified `GET /api/products` and `GET /api/data/aos_products`: 571 products, 563 APL SKUs, no `APL-564`, 0 products without an image, all 563 CSV SKUs (row 564 excluded) present, no duplicate IDs.
- Warning: the admin panel still saves a whole-array snapshot. Refresh the admin catalog before saving, and never save an admin tab that was opened before a direct DB import.

### Deploy and verification
- Commit `2738e19` (`fix(perf): stop scroll jank and harden order sheet layout`), pushed to `origin/main`.
- Vercel production deployment `dpl_B7bsuZ4Bc3AVyiGGpciJHHxrMVoa`, aliased to https://aos-tech.store.
- Production Playwright check at 1156x870 and 390x844: order sheet opens, no page errors, service worker v19 active, pagination shows 48 pages and the last page has 7 products.
- Unrelated local changes left uncommitted and not part of the fix commit: `package.json` metadata, `public/sitemap.xml` (regenerated by `prebuild`), `.agents/skills/`, `AGENTS.md`, `skills-lock.json`, `server/scripts/wa-*.mjs`, `server/uploads/`, `test_prod_full_flow.cjs`.

## 2026-12-09 - Pagination scroll to products

- Added `goToPage()` in `src/app/components/Products.tsx` for pagination buttons (prev/next/page number). It sets the page, then scrolls to `#products` with a 96px fixed-header offset and respects `prefers-reduced-motion`.
- Verified locally and on production: changing to page 2/3 moves the viewport to the products section top (`#products` top = 96px) and updates the active page.
- Commit `dc6b589` (`fix(products): scroll to product list on page change`), deployed to https://aos-tech.store (`dpl_4LGu48vkwwdaDj2F7p5Vp9dzuT69`).
- Follow-up requested by owner: scroll target should be the first product row, not the section heading. Updated `goToPage()` to scroll to `.product-grid .product-card` (same 96px offset, after a second rAF so the new page renders). Verified locally and on production (`cardTop` = 96px, active page updated). Commit `797f05f`, deployed `dpl_2QMcGD7ozN1f9bJWFjWsEqiW8rnW`.

## 2026-12-09 - Duplicate product cleanup (production DB)

- User reported duplicate products / "APL Tech" name in product interface and opened Brave admin panel.
- Checked production catalog: 559 products, 0 names/brands containing `APL Tech`/`apltech` text, but 49 duplicate-image groups (141 rows total, 92 removable duplicates). Duplicates were mostly APLTech-imported color variants sharing the same image/SKU base.
- Dry-run then cleaned `aos_products` in production DB by keeping one base product per image group (lowest id / non-variant shorter name) and removing 92 duplicate rows.
- Result verified on production API: 467 products, 0 duplicate-image groups, 0 `APL Tech` name matches, 0 products without image.
- Admin panel tabs opened before cleanup must be refreshed before any save, or they can re-upload the old catalog.

## 2026-12-10 - Scaling hardening + catalog restore

### Scaling layer (deployed)
- Commit `c68bf4e` (`feat(scale): cache public reads, queue side effects, and add resilience`), 23 files, pushed to `origin/main` and deployed to Render (`srv-d912u77avr4c739677og`, live `c68bf4e`).
- Added `server/src/utils/cache.ts` stale-while-revalidate plus single-flight, public CDN headers (`server/src/middleware/httpCache.ts`), optional `Idempotency-Key` replay (`server/src/middleware/idempotency.ts`), durable `BackgroundJob` queue (`server/src/utils/jobs.ts`, `services/jobHandlers.ts`), DB scheduler leases (`server/src/utils/schedulerLock.ts`), circuit breakers/timeouts/retries (`server/src/utils/resilience.ts`), bounded metrics with `X-Request-Id` and Prometheus output (`server/src/utils/metrics.ts`).
- `server/src/index.ts`: readiness/details/metrics endpoints, 1500/min `/api` safety net, queue worker, scheduler-locked stale-order/WhatsApp/backup jobs, `keepAliveTimeout=65s`, `headersTimeout=70s`, graceful SIGTERM drain, idempotency on orders/contact/newsletter/reviews.
- `orders.ts` now enqueues Telegram/Discord/WhatsApp alerts with a per-order/channel dedupe key and falls back to the direct send if the queue is unavailable. Telegram, Discord, Resend, PayPal, WhatsApp, Turnstile, Chargily and the keep-alive ping use `fetchWithResilience`.
- Prisma schema: indexes on orders/items/reviews/newsletter/audit/settings plus `BackgroundJob`, `IdempotencyKey`, `SchedulerLock`; `initDb()` creates the same indexes idempotently.
- Architecture decisions for the 15 topics are in `docs/SCALING.md` (load balancing, CDN, caching, rate limiting, horizontal scaling, indexing, replication, sharding, consistent hashing, eventual consistency, queues, idempotency, microservices, circuit breakers, observability). Replication/sharding/microservices remain deliberate non-goals at this size; the queue/locks are multi-instance safe.

### Production verification
- `GET /api/ready` 200 `{"status":"ready",...}`.
- `/api/products` 402,580 bytes, 474 products, `Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=300`, `CDN-Cache-Control` 60s, `Vary: Origin, Accept-Encoding`, `X-Request-Id` present.
- Same URL: `x-vercel-cache` MISS then HIT with growing `age` and unchanged `X-Request-Id`, so Vercel's edge absorbs bursts; `If-None-Match` returns 304 with 0 bytes.
- `/api/data/aos_site_settings` shared TTL 120s; `/api/metrics` and `/api/health/details` return 404 without `METRICS_TOKEN`.
- `/api/products?fresh=1` and `/api/data/aos_products?fresh=1` both return 474; the site shows 40 pages (12 per page) and the new products render.

### Catalog restore (456 -> 474)
- Before restore, production had 456 products but the CSV has 467 unique images. 18 CSV image groups (19 rows minus variants, excluding `APL-564`) were missing entirely: `APL-2`, `APL-4`, `APL-10`, `APL-57`, `APL-58`, `APL-59`, `APL-62`, `APL-65`, `APL-150`, `APL-154`, `APL-357`, `APL-358`, `APL-359`, `APL-360`, `APL-361`, `APL-364`, `APL-370`, `APL-536`.
- Restored one base product per missing image from the CSV with new ids 742-759 (stock 10, same fields as the importer) directly in production `aos_products`. Result: 474 products = 466 kept CSV images + 8 legacy store products; 0 duplicate image groups, 0 products without image, no `APL-564`.
- Likely cause again: a stale admin tab saved a whole-array catalog snapshot taken before the earlier cleanup. The admin panel still has no shrink guard; refresh it before saving and never save a tab opened before a direct DB import.
- The 18 restored products use the original APLTech CDN image URLs; sampled URLs return HTTP 200.

### Left uncommitted
- `package.json` and `public/sitemap.xml` (pre-existing, unrelated), `.agents/skills/`, `AGENTS.md`, `skills-lock.json`, `server/scripts/wa-*.mjs`, `server/uploads/`, `test_prod_full_flow.cjs`.

### Next step
- Deploy the shrink-guard change, then verify a normal admin product edit still saves and that a stale smaller snapshot is rejected with 409.

## 2026-12-10 - Catalog shrink guard

- Added `confirmShrink` to `POST /api/data/save` schema and a guard for `aos_products`: if the current catalog has >= 20 items and the incoming snapshot drops by more than 5 items and more than 2%, the API returns 409 `catalog_shrink_blocked` unless `confirmShrink: true`.
- This blocks stale-admin-tab overwrites like the 92/18-product incidents while allowing normal edits and small deletions.
- `server/src/routes/data.ts` typechecked (`npx tsc --noEmit`).

## 2026-12-12 - Durable product deletion

- Reported bug: deleting a product in the admin panel appeared to work, then the product returned after a reload/sync.
- Root cause: `deleteProduct()` removed the row from localStorage and fired a background `POST /api/data/save` without waiting. If Render was cold, the request timed out or failed, the toast still said success, and the next catalogue pull restored the server copy. A slow pull could also resolve after the local delete and overwrite localStorage with the old list.
- Added `POST /api/data/products/delete` (auth + role protected). It locks the `aos_products` setting row in a transaction, removes the one id, clears the product/data caches and returns `{ deleted, id, remaining }`. Deleting an already-absent id is idempotent.
- `deleteProduct()` now calls the server first and only removes the local row after the server confirms. It re-reads the shared local catalogue after the round trip so a concurrent add/edit is not lost. Failures show a real error and keep the product. The delete button has a spinner and is disabled while the request runs.
- Added a catalogue revision counter to `productStorage`: a server read that started before a local delete/edit cannot overwrite the newer local catalogue when it resolves. `isPendingLocalWrite()` now also stays true while a catalogue write is in flight, not just for 5 seconds.
- Follow-up commit `cc5799d` mirrors the revision counter in localStorage (`aos_products_revision`), so a pull in one tab can detect a delete/edit made in another tab before overwriting the shared catalogue.
- Admin add/edit/copy/visibility now wait for the server and roll back the local catalogue on failure. Saves use a 45s timeout because Render Free can take tens of seconds to wake.
- Admin pulls use `/api/products?fresh=1&v=<ts>` so the CDN cannot return a pre-delete catalogue. Public cache responses now include `Vary: Authorization`, keeping authenticated admin reads out of the anonymous CDN entry.
- Validation: `server npm run build` passed; root `npx vite build` passed; root `npx tsc --noEmit` still reports only the pre-existing `src/lib/capture-error.ts` (`@sentry/nextjs`, `process`) errors.
- Commits `d4583f9` (`fix(products): make admin deletion durable and ignore stale pulls`), `cc5799d` (`fix(products): detect cross-tab catalog changes before pulls`) and `99a1f80` (`fix(products): keep concurrent catalog changes after delete`), pushed to `origin/main`. Vercel's bundle `/assets/index-CQb1vK_v.js` contains `products/delete` and `aos_products_revision`; the deployed `ManageProductsTab` chunk contains the new delete/save error strings.
- Render deployment verified: `POST /api/data/products/delete` now returns `401 {"error":"No token provided"}` instead of 404.
- `GET /api/products` returns 456 products with `Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=300` and `Vary: Origin, Accept-Encoding, Authorization`. A `?fresh=1` request is `no-store`.
- Current production catalogue at the time of the fix: 456 products, down from 474. The 18-product drop happened before this fix; it is not reverted by this change.
- Pending: with an admin session, delete one product, reload, run a catalogue refresh, and confirm it stays gone. The route itself is deployed and rejects unauthenticated requests correctly.

## 2026-12-12 - Full package cards, card icon panel removed

- Reported: after choosing a package in the site factory, the card looked cut (features list and part of the action bar were hidden), and a white hexagonal drawing was shown at the top of every brutalist card.
- Root cause: `BrutalistCard` reserved 150px (100px on mobile) for the decorative icon panel. The factory package cards kept the default 340px height, leaving only 180px for title, price, description, four features and the button. The features list collapsed to 0px and the button was clipped.
- Removed the icon/media panel from `BrutalistCard` front and back, deleted the default hexagonal SVG and the `icon` prop, and removed the now-unused icon imports from `SubscriptionPage`, `AiToolsPage` and `DigitalServices`.
- Card content now fills 100% of the card height. The action button is pinned to the bottom with `margin-top: auto`; the description no longer grows and pushes the features down.
- The mobile feature list no longer caps at 64px, so all package features are visible on phones.
- Verified with Playwright at 390x844 and 1280/1440 wide, in both dark and light themes: factory step 4 content `scrollHeight == clientHeight`, features fully visible, selected state updates the summary and the button label, subscription and digital-service cards render fully.
- Root `npx vite build` passed; `npx tsc --noEmit` still reports only the pre-existing `src/lib/capture-error.ts` errors.
- Commit `dc791d4` (`fix(ui): show full package cards and drop the card icon panel`), pushed to `origin/main`.
- Note: the mobile/tablet product-order page redesign from the earlier request is still not started.

## 2026-12-13 - Maintenance page rebuilt from the Nicepage reference

- Replaced the old dark maintenance screen with `MaintenancePage` (`src/app/components/MaintenancePage.tsx` plus `MaintenancePage.css`), rendered only when `isMaintenanceMode()` is true and outside `#hqpanel`.
- Matched the reference measurements: 80px header, 521x474 illustration slot, Lato 700 72px/2px headline, Roboto 400 italic 20px/2px description, Montserrat 30px notify line, 564px form (356px `#e5e5e5` input, 197px `#f1c50e` button) and the dark `#333` footer.
- Every line is English with the Arabic translation underneath. The illustration is an original flat SVG in the same construction style (two workers, barrier, cones), not the Freepik asset.
- The notify form posts to the existing `/newsletter` endpoint, keeps native email validation and shows bilingual success/error messages.
- Added a font-inheritance reset inside `.mt-page`: the site-wide Tailwind `* { font-family }` rule was overriding Lato/Roboto/Montserrat/Open Sans on nested spans.
- Removed an invalid `import './styles/tailwind.css'` from `App.tsx` that was present only in the working tree; `src/styles/index.css` already imports Tailwind and the bad path broke the dev server and build.
- Verified with Playwright at 1440x900, 390x844 and 360x800: no horizontal overflow, all reference fonts load, the form success path works, and the form stacks below 380px.
- `npx vite build` passed; `npx tsc --noEmit` still reports only the pre-existing `src/lib/capture-error.ts` errors.
- Committed `388d962` (`feat(maintenance): rebuild the under-construction page in light theme`) and pushed to `origin/main`. Vercel serves `assets/index-Xb3MEDAw.js` and `assets/index-BEC6eeLu.css`; a production Playwright run with a mocked maintenance flag rendered the page correctly at 1440 and 390. Real production maintenance is still disabled (`/api/maintenance` returns `enabled:false`), so the public site is unchanged until switched on.
- The working tree still contains unrelated uncommitted changes (`Header.tsx`, `Hero.tsx`, `styles/tailwind.css`, public pages, `package.json`); leave them untouched.
- Next step: resume the mobile/tablet product-order page redesign, and ask before restoring the 17 missing products (IDs `742-757`, `759`).

## 2026-12-13 - Google Search Console audit and sitemap fix

- Property `sc-domain:aos-tech.store` already exists in Search Console (domain property, account `ayoubikhlef112@gmail.com`); ownership is proven by the `google-site-verification` meta tag in `index.html`. No DNS or hosting change was needed.
- Sitemap `https://aos-tech.store/sitemap.xml` was submitted but reported "Sitemap can be read, but has errors / Invalid URL, 9 instances" with 474 discovered pages. All nine were `<image:loc>` values written as relative paths (`/products/07.jpg`, ...), which the sitemap protocol rejects.
- Fixed `scripts/generate-sitemap.mjs` to run every image URL through the existing `absoluteUrl()` helper. Rebuilt, resubmitted the sitemap, and Google re-read it immediately: status **Success**, 459 discovered pages, 0 errors, last read 2026-12-13.
- Found that `/create-website` served the storefront shell with `<link rel="canonical" href="https://aos-tech.store/">` and the homepage title. Added it to `SEO_ROUTES` in `vite.config.ts` (own title, description, canonical, OG/Twitter tags and a no-JS fallback) and pointed the Vercel rewrite at `/create-website/index.html`, matching the existing `/premium-services` pattern. Production `/create-website` now serves canonical `https://aos-tech.store/create-website` and renders the factory page correctly.
- Indexing state: homepage, `/create-website`, `/ai-tools`, `/subscription` and `/security-checklist` are on Google; two product pages are indexed (`/product/3-wireless-mouse`, `/product/14-attack-shark-x11-wireless-gaming-mouse`). The Pages report (last updated 2026-12-07) still shows 4 indexed and 14 not indexed (11 "Discovered - currently not indexed", 3 "Page with redirect"), so it lags the live state.
- Requested indexing for `/`, `/premium-services` and `/ai-tools/calculator`; the other commercial pages were already indexed, so they were not resubmitted (the daily quota is limited).
- Product JSON-LD was checked on a live product page: Product, Offer, shipping and return policy, BreadcrumbList and the LocalBusiness graph all parse correctly, so no snippet fix is needed.
- Noted but not changed: the CSP blocks the Cloudflare Web Analytics beacon (`static.cloudflareinsights.com`) on `/create-website`; this is pre-existing and unrelated to indexing.
- `npx vite build` passed (6 route SEO shells); commit `9f24b62` (`fix(seo): valid sitemap image URLs and dedicated /create-website shell`) pushed to `origin/main` and deployed to Vercel. `public/sitemap.xml` was regenerated locally by the build and remains uncommitted user work.
- Next step: request indexing for a few high-value product pages over the next days, then resume the mobile/tablet product-order page redesign.

## 2026-12-14 - Indexing grew to 36 pages; thin product data is the blocker

- The Search Console Pages report refreshed (last update 2026-12-11): **36 indexed** (up from 4), 35 not indexed. Reasons: 23 "Crawled - currently not indexed", 8 "Discovered - currently not indexed", 3 "Page with redirect" (the `www`/`http` variants), 1 "Alternate page with proper canonical tag".
- The 23 crawled-but-rejected URLs are PC-hardware product pages crawled on 12-13 December (keyboards, motherboards, PSUs, coolers, CPUs, fans), not service pages. The sitemap itself is healthy (Success, 459 URLs).
- Root cause is product data, not code: 441 of 452 visible products have an Arabic description shorter than 80 characters **and** zero specs. Only 11 products have real content (descriptions and/or specs). Brand is filled for 8 products, category for all 452, SKU for 451; warranty, weight, dimensions and barcode are empty for every product. Example `/product/99-asus-rog-crosshair-x870e-dark-hero` renders only 266 characters of text: name, price, stock.
- Requested indexing for the six content-rich products that were not yet indexed: `/product/7-canon-2206-printer`, `/product/11-dell-laptop`, `/product/12-mechanical-keyboard`, `/product/13-headset-spirit-of-gamer-xpert-h1300`, `/product/116-aoc-agon-pro-27-240z-4k-uhd-oled-0-03ms-ag276uzd-speakers-hd`, `/product/119-ram-corsair-vengeance-rgb-32gb-2x16gb-ddr5-dram-6000mt-s-cl3`. A seventh request (`/product/572-...`) returned "Oops! Something went wrong", probably the daily quota, so requests stopped.
- Recommendation: do not spend indexing requests on products with no description/specs. Either enrich the highest-value products first (owner-approved AI drafts or supplier copy), or mark the still-empty ones `noindex` until they are filled so Google stops crawling thin pages.
- Production rechecked: homepage 200, `/create-website` 200 with its own canonical, sitemap 459 URLs and 0 relative image URLs.
- Next step: get the owner's decision on enriching product content (and which products first); the product-page redesign still waits for the four reference screenshots.

## 2026-12-15 - Template gallery thumbnails now show the right photography

- Reported problem: the `/create-website` template cards showed images from unrelated businesses (a car-showroom card with a pizza, the cleaning card with shrimp, the dark art-gallery card with yoga).
- Root cause was two-fold. First, `public/thumbs/*.webp` were generated on 2026-11-28 (commit `250f380`) and never regenerated after commit `1a44ab9` (2026-12-03) fixed the demo photo logic, so every card was a screenshot of an outdated demo page. Second, even regenerated, the photo picker still produced weak matches, because sources stayed inside the verified Unsplash library in `server/src/site-factory/images.ts`.
- `server/src/site-factory/demo.ts` changes:
  - `CATEGORY_GROUPS` tightened to business-primary groups (e.g. `store: ['tech']`, `portfolio: ['photo','design']`, `cleaning: ['estate','office']`); `tech` removed from portfolio/visual/agency.
  - New `SLUG_GROUPS` per-trade overrides (plumbing/electrician → construction, pest → estate, moving → office/estate, landscaping → estate/agriculture, translation/accounting/financial → law/office, e-commerce/web/content/marketing/seo/graphic-design → design/tech, video → photo/events, jewelry → fashion, handcrafts → design …).
  - New `PREFERRED_COVERS` map for cards where the automatic pick was technically relevant but weak (pizzeria → pizza, restaurant-mediterranean → seafood bowl, construction → workers on site, electrician → building plans, agency → design desks, video-production → camera, dental-center → masked surgical team, private-clinic → patient rooms, moving-service → house keys, insurance-company → car (it sells car insurance), digital-marketing → team at laptops, content-writer → hand writing, seo → corporate towers, handcrafts → colour swatches, pest-control → home with lawn, cleaning/cleaning-service/landscaping/yoga/coffee-cafe/jewelry-showroom).
  - `buildCoverMap()` now reserves the hand-picked ids first and gives every other slug the least-used photo inside its own relevant groups, so uniqueness yields to relevance (a repeated matching photo beats a wrong one) and no single picture lands on eight cards.
  - Galleries are filled from the relevant groups' distinct ids (walks each group in turn, never reuses a photo, stops instead of repeating), which removed the old DUP2/DUP3 repeats (six-slot galleries used to show one photo three times).
  - Products keep their curated seed images (real Jetour/Geely/Bestune photos, printers …); only missing images fall back to the primary group. `overrideInterior` no longer replaces the showroom's real car photography, and demo pages served by the API now receive absolute `https://aos-tech.store/...` asset URLs (`demoAssetUrl`) because the API host has no `public/` folder. `isProjectPhoto()` is the shared check for bundled photography.
  - Removed the dead `distinctGallery()` helper.
- `server/src/site-factory/images.ts`: removed the construction-site photo from the `office` group, and ordered `estate`/`construction` by the strongest image first.
- Regenerated all 92 thumbnails: `npm run build` (rebuilds `dist/templates/<slug>/`, 92 templates/1104 files) then `node scripts/generate-thumbs.mjs --force` (92 generated, 0 failed). Every `public/thumbs/*.webp` changed.
- Verified by building contact sheets of all 92 cards and reviewing each one (3 sheets) plus spot-checking full-size cards (bakery, pizzeria, yoga-studio, car-showroom-dz). Car showroom now shows the six real Jetour/Geely/Bestune photos; cleaning shows clean modern homes; dark-gallery shows the camera/creative studio; template galleries no longer repeat one photo.
- Known remaining generic-but-not-wrong cards (no matching photo exists in the library): plumbing-service (modern office corridor), travel-tourism (sky through a plane window), dental-center (masked surgical team rather than a dentist's chair).
- Verification: `npx tsc --noEmit` in `server/` passes; `npm run build` passes. Root `npm run typecheck` still shows only the pre-existing `src/lib/capture-error.ts` errors.
- Files touched: `server/src/site-factory/demo.ts`, `server/src/site-factory/images.ts`, `public/thumbs/*.webp` (92 files). The working tree still has unrelated user changes (`Header.tsx`, `Hero.tsx`, `src/styles/tailwind.css`, `public/404.html`, `offline.html`, `privacy.html`, `sitemap.xml`, `package.json`, `package-lock.json`, untracked `opencode.jsonc`, `server/uploads/`, `server/scripts/wa-*.mjs`) - leave them alone.
- Next step: committed `d7a5714` (`fix(site-factory): match template demo photos and regenerate thumbnails`) with only the three fix groups, pushed to `origin/main`; Vercel serves the new thumbnails (live `thumbs/car-showroom-dz.webp` SHA-256 matches local). Optional follow-up: add a few hand-picked CC0 photos under `public/` for the three still-generic cards above.

## 2026-12-16 - Local CC0 photos for the last three generic template cards

- Three cards still had only generic (not wrong) imagery because the verified Unsplash library has no matching photo: plumbing-service (office corridor), dental-center (masked surgical team), travel-tourism (sky through a plane window).
- Sourced three license-clean photos, stored them in `public/photos/` as WebP (max width 1280, quality 84) and wired them as hand-picked covers in `server/src/site-factory/demo.ts` (`PREFERRED_COVERS` now accepts project paths as well as Unsplash ids; `uniqueCoverUrl`/`demoAssetUrl` already pass `/...` through and make it absolute for API-served demos):
  - `plumbing-service.webp` - "Plumber uses two wrenches to tighten a fitting" by Tomwsulcer, Wikimedia Commons, CC0 1.0, 1096x894 (master plumber Robert Beveridge tightening a fitting).
  - `dental-center.webp` - "Chair Dentist" by Daniel Frank, StockSnap.io, CC0 1.0, 3888x2592 (bright dental surgery chair), downloaded at 960x640.
  - `travel-tourism.webp` - "Travel Concept" by Chatree Petjan, StockSnap.io, CC0 1.0, 3240x2160 (plane, map, camera flat lay), downloaded at 960x640.
- All three are CC0/public-domain: no attribution is legally required, the credits above are recorded only for provenance. Downloads were converted with the server's `sharp` (no new dependency) and committed under `public/photos/`.
- Rebuilt `dist/templates/` and regenerated only those three thumbnails (`node scripts/generate-thumbs.mjs --slug <slug> --force`); reviewed each card full-size: a real plumber at work under the sink, a dental chair in a clean clinic, and a travel flat lay. No template card now shows an unrelated business.
- Production check: `https://aos-tech.store/photos/{plumbing-service,dental-center,travel-tourism}.webp` returned 200 with SHA-256 matching the local files, so the demo pages and their thumbnails load the bundled photos.
- Verification: `npx tsc --noEmit` in `server/` and `npm run build` pass.

## 2026-12-16 - Reverted a build-breaking CSS experiment and audited all 92 templates

- Found uncommitted work in the tree (from another agent, 2026-12-15 17:36-17:47): a 372-line `ENHANCED TEMPLATE STYLING IMPROVEMENTS` block appended to `server/src/site-factory/render/styles.ts` plus an unreferenced `samples/test-template.html`. The block closed the template literal with `` `}; `` instead of `` `; ``, so `npx tsc --noEmit` failed with `TS1128` at line 2243 and the server could not build.
- Reverted `styles.ts` to `HEAD` and deleted `samples/` (user approved). `npx tsc --noEmit` in `server/` passes again.
- Why the experiment was not worth rescuing: 23 dead `::part(root)` selectors (no shadow DOM anywhere in the generator), `.hero-orb` classes absent from every markup, wrong slug names (`tpl-real-estate`, `tpl-travel`, `tpl-cleaning`, `tpl-tech`, `tpl-beauty` vs the real `tpl-realestate`, `tpl-clinic`, `tpl-fitness`, `tpl-electronics`, `tpl-pharmacy`), invalid `rgba(var(--p), .18)` (`--p` is a hex color) combined with `outline:none`, `--bg` turned into gradients (breaks `color-mix(in srgb, var(--bg) 86%, transparent)` in `.site-header`), and `!important` hover shadows that fight each template's own styles and the deliberate "product imagery stays still" block.
- Full gallery audit at 390x844 over the 92 built pages in `dist/templates/`: no horizontal overflow, no broken images, no console errors, and every page has real demo copy (avg ~3.1k chars). `card` is intentionally a short digital business card (~400 chars).
- Structural picture: 92 cards map to 35 layouts and 56 distinct demo brands. About 8 pairs are content clones that only swap the hero photo (medical/mental-health, cleaning/cleaning-service, hotel/hotel-resort, bakery/bakery-patisserie, lawyer/lawyer-corporate, travel/travel-tourism, store/ecommerce-dz, dark-gallery/portfolio), so the gallery can read as repetitive.
- Content bugs found in inner sections (not covered by the earlier hero-photo fix): the `person` photo group (`images.ts`) contains four male portraits, yet it is used for female team members across many layouts (e.g. lawyer `فاطمة الزهراء`, construction `فاطمة زكري`, hotel `ليلى بن علي`, agency `ياسمين بلقاسم`); some "team" cards show non-portrait photos (construction `خالد تميمي` uses a construction site, lawyer `يوسف مولاي` uses a law/pen photo); and `demo.ts:959` still has the untranslated role `مهندس site`.

## 2026-12-16 - Team photos: female portraits and non-portrait replacements

- Added a `woman` photo group to `server/src/site-factory/images.ts` with four verified Unsplash female portraits (`1573496359142-b8d87734a5a2`, `1607746882042-944635dfe10e`, `1531123897727-8f129e1688ce`, `1580489944761-15a19d654956`).
- Important mechanism: `overrideInterior()` in `demo.ts` keeps only photos whose group is listed in `PEOPLE_GROUPS` and re-indexes them with `slugHash`; any other group is treated as a non-people photo and replaced by an industry image. `woman` was added to `PEOPLE_GROUPS` (alongside `person`, `doctor`, `pharmacist`) so team portraits now survive the rewrite.
- Re-pointed all 18 female team members in `demo.ts` from `photo('person', ...)` (four male portraits) to `photo('woman', ...)`; the explicit index only selects the seed group, the final portrait index still comes from `slugHash`.
- Replaced the two non-portrait team photos with real portraits: lawyer `يوسف مولاي` (`law` pen photo -> `person`) and construction `خالد تميمي` (`construction` site photo -> `person`).
- Text fixes: `مهندس site` -> `مهندس موقع` (construction), `طبيب أسنان رئيس` -> `طبيبة أسنان رئيسة` (dental-center, female doctor).
- Verified: `npx tsc --noEmit` and `npm run build` pass (92 templates, 1104 files); visually checked the team sections of lawyer, construction, agency, dental-center (and spot-checked the others): every female name is now on a female portrait, every male name on a male portrait, no site/pen photos left in team cards. Hero photos are unchanged, so no thumbnails needed regeneration.
