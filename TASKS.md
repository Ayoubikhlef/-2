# TASKS

> Compact task list (updated 2026-12-17). Full history is archived at
> `docs/archive/TASKS_full_2026-12-17.md`.

## P1 — Product content and SEO (owner decision needed)
- [ ] Choose enrichment source: owner-approved AI drafts, supplier copy, or manual writing.
- [ ] Enrich top 20-30 high-value products first: description, specs, brand, warranty.
- [ ] Optional: `noindex` products with no description/specs until they are filled.
- [ ] Optional: allow `static.cloudflareinsights.com` in the CSP.
- Exact next step: owner picks the first products and supplies margin/cost data.

## P1 — Mobile/tablet product-order page redesign (blocked)
- [ ] Obtain the four Desktop reference screenshots again (files are missing).
- [ ] Redesign `src/app/components/ProductPage.tsx` and `src/styles/theme.css` for mobile/tablet only.
- [ ] Include the fixed purchase bar and the order page.
- [ ] Keep existing content, functionality, desktop design, and CSV products/images intact.
- Exact next step: screenshots from the owner.

## P2 — Missing products decision
- [ ] Ask whether to restore IDs `742-757`, `759` (17 products). Do not restore without approval.
- Note: catalog is 452 visible (455 total, 3 hidden); `POST /api/data/save` shrink guard is active.

## P2 — Security remediations (2026-12-01 audit)
- [ ] Upgrade root/server lockfiles; prioritize `engine.io` >= 6.6.12 and the Vercel toolchain (`cross-spawn`).
- [ ] Remove the WhatsApp decision-link fallback HMAC key; fail closed when no configured secret exists.
- [ ] Escape `<` in product-page JSON-LD serialization.
- [ ] Replace `prisma db push --accept-data-loss` in `render.yaml` with reviewed migrations.
- Exact next step: implement the four fixes, then rerun both npm audits, server build, and root typecheck.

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
