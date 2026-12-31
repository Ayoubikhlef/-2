/**
 * Template digital assets: prompt text + downloadable file, gated by SlickPay.
 * Purchases are stored as Setting rows (no schema migration).
 */
import crypto from 'node:crypto';
import { prisma } from '../utils/prisma';
import { BadRequest, NotFound } from '../utils/errors';
import { DEFAULT_FACTORY_SETTINGS, TEMPLATES } from './defaults';
import { CUI_TEMPLATE_DETAILS } from './cuiTemplates';
import { hasStaticDemo, readStaticDemoFiles } from './render/static-demo';
import { createZip } from './zip';

type Action = 'prompt' | 'download';

type UnlockRecord = {
  token: string;
  slug: string;
  action: Action;
  paid: boolean;
  invoiceId: number | null;
  amount: number;
  createdAt: string;
  paidAt?: string;
};

const TOKEN_RE = /^[a-f0-9]{24,64}$/;
const FREE_TEMPLATE_EMAILS = new Set(['ayoubikhlef112@gmail.com']);

export function isFreeTemplateEmail(email?: string | null): boolean {
  return FREE_TEMPLATE_EMAILS.has(String(email || '').trim().toLowerCase());
}

function settingKey(token: string) { return `tpl_unlock_${token}`; }
function nowIso() { return new Date().toISOString(); }
function randomToken() { return crypto.randomBytes(16).toString('hex'); }

export function normalizeAction(value: unknown): Action {
  const v = String(value || '').trim().toLowerCase();
  if (v === 'download' || v === 'file' || v === 'zip') return 'download';
  return 'prompt';
}

export async function getTemplateAssetPrice(slug?: string): Promise<number> {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  const fromMap = (map: unknown): number | null => {
    if (!cleanSlug || !map || typeof map !== 'object') return null;
    const v = Number((map as Record<string, unknown>)[cleanSlug]);
    return Number.isFinite(v) && v >= 0 ? Math.round(v) : null;
  };
  const fromDefault = (): number => {
    const n = Number((DEFAULT_FACTORY_SETTINGS as any).templateAssetPrice);
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : 500;
  };
  try {
    const row = await prisma.setting.findUnique({ where: { key: 'site_factory_settings' } });
    if (!row) return fromMap((DEFAULT_FACTORY_SETTINGS as any).templateAssetPrices) ?? fromDefault();
    const parsed = JSON.parse(row.value || '{}');
    const dbSlug = fromMap(parsed.templateAssetPrices);
    if (dbSlug != null) return dbSlug;
    const dbDefault = Number(parsed.templateAssetPrice);
    // If DB has an explicit per-slug map but not this slug, prefer the code default map over the DB flat default.
    const codeSlug = fromMap((DEFAULT_FACTORY_SETTINGS as any).templateAssetPrices);
    if (codeSlug != null) return codeSlug;
    if (Number.isFinite(dbDefault) && dbDefault >= 0) return Math.round(dbDefault);
    return fromDefault();
  } catch {
    return fromMap((DEFAULT_FACTORY_SETTINGS as any).templateAssetPrices) ?? fromDefault();
  }
}

export function assertTemplateSlug(slug: string): string {
  const clean = String(slug || '').trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9-]{1,80}$/.test(clean)) throw new BadRequest('Invalid template slug.');
  return clean;
}

export async function templateExists(slug: string): Promise<boolean> {
  if (TEMPLATES.some((t) => t.slug === slug)) return true;
  if (hasStaticDemo(slug)) return true;
  const row = await prisma.siteTemplate.findUnique({ where: { slug }, select: { id: true } }).catch(() => null);
  return Boolean(row);
}

export async function createTemplateUnlock(slug: string, action: Action, amount: number, paid = false): Promise<UnlockRecord> {
  const token = randomToken();
  const rec: UnlockRecord = { token, slug, action, paid, invoiceId: null, amount, createdAt: nowIso(), ...(paid ? { paidAt: nowIso() } : {}) };
  await prisma.setting.create({ data: { key: settingKey(token), value: JSON.stringify(rec) } });
  return rec;
}

export async function attachUnlockInvoice(token: string, invoiceId: number | null): Promise<void> {
  if (!TOKEN_RE.test(token)) return;
  const row = await prisma.setting.findUnique({ where: { key: settingKey(token) } });
  if (!row) return;
  const rec = JSON.parse(row.value) as UnlockRecord;
  rec.invoiceId = invoiceId;
  await prisma.setting.update({ where: { key: settingKey(token) }, data: { value: JSON.stringify(rec) } });
}

export async function markUnlockPaidByToken(token: string): Promise<UnlockRecord | null> {
  if (!TOKEN_RE.test(token)) return null;
  const row = await prisma.setting.findUnique({ where: { key: settingKey(token) } });
  if (!row) return null;
  const rec = JSON.parse(row.value) as UnlockRecord;
  if (!rec.paid) {
    rec.paid = true;
    rec.paidAt = nowIso();
    await prisma.setting.update({ where: { key: settingKey(token) }, data: { value: JSON.stringify(rec) } });
  }
  return rec;
}

export async function markUnlockPaidByInvoiceId(invoiceId: number | string): Promise<UnlockRecord | null> {
  const id = Number(invoiceId);
  if (!Number.isFinite(id)) return null;
  const rows = await prisma.setting.findMany({ where: { key: { startsWith: 'tpl_unlock_' } }, orderBy: { updatedAt: 'desc' }, take: 300 });
  for (const row of rows) {
    try {
      const rec = JSON.parse(row.value) as UnlockRecord;
      if (Number(rec.invoiceId) === id) {
        if (!rec.paid) {
          rec.paid = true;
          rec.paidAt = nowIso();
          await prisma.setting.update({ where: { key: row.key }, data: { value: JSON.stringify(rec) } });
        }
        return rec;
      }
    } catch { /* ignore */ }
  }
  return null;
}

export async function getUnlock(token: string): Promise<UnlockRecord | null> {
  if (!TOKEN_RE.test(token)) return null;
  const row = await prisma.setting.findUnique({ where: { key: settingKey(token) } });
  if (!row) return null;
  try { return JSON.parse(row.value) as UnlockRecord; } catch { return null; }
}

const CATEGORY_EN: Record<string, string> = {
  business: 'business', company: 'company', tech: 'technology/SaaS', saas: 'SaaS', agency: 'creative agency',
  portfolio: 'portfolio', landing: 'landing page', ecommerce: 'e-commerce store', store: 'online store',
  restaurant: 'restaurant', cafe: 'cafe', food: 'food & restaurant', health: 'health & medical', clinic: 'medical clinic',
  education: 'education', realestate: 'real estate', property: 'property & real estate', travel: 'travel & tourism',
  beauty: 'beauty & wellness', fashion: 'fashion', auto: 'automotive', automotive: 'automotive',
  services: 'professional services', cleaning: 'cleaning service', legal: 'law firm', hotel: 'hotel',
  finance: 'finance', crypto: 'crypto/fintech', gym: 'fitness & gym', event: 'event', photography: 'photography',
  blog: 'blog', news: 'news', nonprofit: 'nonprofit', dashboard: 'dashboard', '3d': '3D interactive',
};

const CUI_KIND_LABEL: Record<string, string> = {
  pages: 'landing page',
  pricing: 'pricing page',
  dashboards: 'dashboard / app screen',
  games: 'interactive game',
  heroes: 'hero section',
  sections: 'website section',
};

const CUI_KIND_REQUIREMENTS: Record<string, string[]> = {
  pages: [
    'Reproduce every section of the landing page in order: navigation, hero, all content blocks, social proof, CTA and footer.',
    'Keep the exact section count, pacing and interactions (menus, tabs, sliders, forms, filters, modals, scroll/sticky effects).',
  ],
  pricing: [
    'Reproduce the full pricing page: headline, billing toggle, all plan cards with prices and features, comparison table, FAQ and CTA.',
    'Keep the billing-toggle behaviour and plan highlighting/hover interactions.',
  ],
  dashboards: [
    'Reproduce the complete dashboard/app screen: sidebar, top bar, metric cards, charts/tables/lists and any detail panels.',
    'Keep the data visualizations, filters, sorting, tabs, drawers and simulated interactions responsive.',
  ],
  games: [
    'Reproduce the full game screen: board/arena, score, timer, controls, instructions and win/lose or result states.',
    'Keep the game loop and input handling working (mouse/touch/keyboard as in the original design) with smooth animation.',
  ],
  heroes: [
    'Reproduce the hero section exactly: navigation/eyebrow, headline, supporting copy, CTAs, visual/media and any decorative motion.',
    'Keep entrance animations, hover effects and scroll or pointer interactions contained to the hero.',
  ],
  sections: [
    'Reproduce the complete standalone section: layout, typography, cards/media, controls and CTA within the section.',
    'Keep all hover, scroll, filter, form or interactive behaviours and make the section responsive.',
  ],
};

function buildCuiTemplatePrompt(slug: string, meta: (typeof TEMPLATES)[number] | undefined): string {
  const detail = CUI_TEMPLATE_DETAILS[slug];
  const name = meta?.name.en || slug;
  const nameAr = meta?.name.ar || name;
  const nameFr = meta?.name.fr || name;
  const accent = meta?.accent || '#0b5ed7';
  const kindLabel = CUI_KIND_LABEL[detail?.kind || 'sections'] || 'website';
  const title = detail?.title || name;
  const about = detail?.about || meta?.description.en || '';
  const design = detail?.design || title;
  const fonts = detail?.fonts?.length
    ? detail.fonts.map((font) => font.replace(/_/g, ' ')).join(', ')
    : 'the original font pairing';
  const requirements = CUI_KIND_REQUIREMENTS[detail?.kind || 'sections'] || CUI_KIND_REQUIREMENTS.sections;

  return [
    `# ${title} — Website Template Prompt`,
    '',
    `Build a premium, production-ready ${kindLabel} template for AOS Tech Store, faithfully recreating the layout, motion and visual details of the "${design}" design.`,
    `Arabic name: ${nameAr}`,
    `French name: ${nameFr}`,
    '',
    '## Concept',
    about,
    '',
    '## Visual Direction',
    `- Preserve the original design's composition, grid, spacing, colour palette, imagery treatment and micro-interactions; do not flatten it into a generic template.`,
    `- Primary accent color: ${accent}; use it for CTAs, highlights and key accents the same way the reference does.`,
    `- Typography: load ${fonts} from Google Fonts, keeping the original type scale, weights, italic styles and variable width/optical-size settings where used.`,
    `- Detailed, intentional visual polish: layered backgrounds, crisp borders/shadows, custom icons and smooth motion that serves the layout.`,
    `- Fully responsive on mobile, tablet and desktop; no horizontal overflow, accessible contrast, focus states and touch targets.`,
    '',
    '## Required Sections & Behaviour',
    ...requirements.map((line) => `- ${line}`),
    `- Respect prefers-reduced-motion while keeping reduced-motion state fully usable.`,
    `- Structure content in one editable data/config object so text, prices, links and images are easy to customize.`,
    '',
    '## AOS Tech Store Branding',
    `- Site name: AOS Tech Store — "Digital services, AI tools, and web solutions".`,
    `- Page title: "AOS Tech Store - ${title}".`,
    `- Replace all sample contact details with AOS Tech Store: phone 0674113290, WhatsApp 213674113290, email ayoub.office.services@gmail.com, Algeria.`,
    `- Keep the design's original English content, or localize cleanly to Arabic (RTL) / French (LTR) when asked.`,
    `- Expose window.__AOS_SITE__ = { siteName, tagline, description, category, phone, whatsapp, email, address, city, language, products: [], services: [] } for AOS branding injection.`,
    '',
    '## Tech',
    `- HTML5 + CSS (CSS Modules or clean scoped CSS) + React 18/19 (or minimal JS) for interactions.`,
    `- Self-contained static package: index.html, styles.css, app.js, fonts setup, local pictures/ and LICENSE.txt for any MIT-adapted design.`,
    `- Include AOS contact block and keep all required images local/optimized.`,
    '',
    '## Deliverable',
    `Return complete, working code for the full ${kindLabel} with realistic, polished sample content, ready to customize and deploy on any static host.`,
  ].join('\n');
}

export function buildTemplatePrompt(slug: string): string {
  const meta = TEMPLATES.find((t) => t.slug === slug);
  if (slug.startsWith('cui-') && CUI_TEMPLATE_DETAILS[slug]) {
    return buildCuiTemplatePrompt(slug, meta);
  }
  const name = meta?.name.en || slug;
  const nameAr = meta?.name.ar || name;
  const nameFr = meta?.name.fr || name;
  const category = (meta?.category || 'business').toLowerCase();
  const catLabel = CATEGORY_EN[category] || category.replace(/[-_]/g, ' ');
  const desc = meta?.description.en || `A premium ${catLabel} website template.`;
  const accent = meta?.accent || '#0b5ed7';

  return [
    `# ${name} — Website Template Prompt`,
    '',
    `Build a premium, production-ready ${catLabel} website template named "${name}".`,
    `Arabic name: ${nameAr}`,
    `French name: ${nameFr}`,
    '',
    `## Concept`,
    desc,
    '',
    `## Visual Direction`,
    `- Modern, high-end, motion-rich design with strong typography and confident spacing.`,
    `- Primary accent color: ${accent} (use for CTAs, highlights, and key UI accents).`,
    `- Distinctive aesthetic that fits a ${catLabel} brand; avoid generic template look.`,
    `- Fully responsive (mobile/tablet/desktop) with accessible contrast and touch targets.`,
    '',
    `## Required Sections`,
    `1. Hero: bold headline, supporting copy, primary CTA, secondary CTA, strong visual.`,
    `2. Trust/value strip (numbers or trust points).`,
    `3. Services/offer cards with icons and short descriptions.`,
    `4. Featured work/products/menu/items adapted to the ${catLabel} niche.`,
    `5. About/story section with image and credibility points.`,
    `6. Testimonials / social proof.`,
    `7. FAQ or process section.`,
    `8. Contact/CTA with form (name, phone, message) and WhatsApp button.`,
    `9. Footer with links, contact info, social icons.`,
    '',
    `## Functional Requirements`,
    `- Smooth scroll and tasteful entrance animations (respect prefers-reduced-motion).`,
    `- Mobile navigation menu and sticky header on scroll.`,
    `- SEO-ready semantic HTML, meta title/description, Open Graph, fast loading.`,
    `- Support RTL Arabic layout and LTR French/English content.`,
    `- Optimized images, no layout shift, no horizontal overflow.`,
    '',
    `## Tech`,
    `- HTML5 + Tailwind CSS (or clean CSS) + minimal JavaScript for interactions.`,
    `- Keep content editable in one config/object for easy customization.`,
    '',
    `## Deliverable`,
    `Return complete, working code for the full page with realistic sample content for a ${catLabel} business, ready to customize and deploy.`,
  ].join('\n');
}

function filesToDownload(slug: string, files: Record<string, { content: string; encoding: 'utf8' | 'base64' }>): { filename: string; body: Buffer; contentType: string } {
  const names = Object.keys(files);
  if (names.length === 0) throw new NotFound('Template file not available for this template.');
  if (names.length === 1 && names[0].toLowerCase().endsWith('.html')) {
    const file = files[names[0]];
    const body = file.encoding === 'base64' ? Buffer.from(file.content, 'base64') : Buffer.from(file.content, 'utf8');
    return { filename: slug + '.html', body, contentType: 'text/html; charset=utf-8' };
  }
  // zip with folder prefix
  const prefixed: Record<string, { content: string; encoding: 'utf8' | 'base64' }> = {};
  for (const name of names) prefixed[slug + '/' + name] = files[name];
  const zip = createZip(prefixed as any);
  return { filename: slug + '.zip', body: zip, contentType: 'application/zip' };
}

export async function buildTemplateDownload(slug: string): Promise<{ filename: string; body: Buffer; contentType: string }> {
  // 1) static demo (html file or folder)
  if (hasStaticDemo(slug)) {
    const files = readStaticDemoFiles(slug);
    if (Object.keys(files).length > 0) return filesToDownload(slug, files as any);
  }
  // 2) demo-rendered template (generated from demo.ts)
  try {
    const { isDemoTemplate, renderTemplateDemo } = await import('./demo');
    if (isDemoTemplate(slug)) {
      const site = renderTemplateDemo(slug, 'en' as any);
      if (site?.files && Object.keys(site.files).length > 0) return filesToDownload(slug, site.files as any);
    }
  } catch { /* fall through */ }
  // 3) fallback: render via renderSite
  try {
    const { renderSite } = await import('./render');
    const meta = TEMPLATES.find((t) => t.slug === slug);
    if (meta) {
      const site = renderSite({
        siteId: 'demo',
        siteName: meta.name.en,
        tagline: meta.description.en,
        description: meta.description.en,
        category: meta.category,
        phone: '+213000000000',
        whatsapp: '+213000000000',
        email: 'hello@example.com',
        address: 'Algiers, Algeria',
        city: 'Algiers',
        language: 'en',
        primaryColor: meta.accent || '#0b5ed7',
        secondaryColor: '#1e3a8a',
        templateSlug: slug,
        subdomain: slug,
        services: [],
        products: [],
        socials: {},
        logoUrl: null,
        coverUrl: null,
        hours: '',
      } as any);
      if (site?.files && Object.keys(site.files).length > 0) return filesToDownload(slug, site.files as any);
    }
  } catch { /* fall through */ }
  throw new NotFound('Template file not available for this template.');
}
