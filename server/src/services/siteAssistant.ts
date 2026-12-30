/**
 * Self-contained site/template knowledge for the server /chat endpoint.
 *
 * The public client answers these questions from the client data files; this
 * module keeps the API usable when called directly (for example from scripts
 * or other clients) without importing client-only modules.
 */

import { TEMPLATES } from '../site-factory/defaults';

export type Lang = 'ar' | 'fr' | 'en';

export interface TemplateMatch {
  slug: string;
  name: string;
  description: string;
  category: string;
}

export interface TemplateSearchResult {
  matches: TemplateMatch[];
  total: number;
  generic: boolean;
}

export interface SiteLink {
  label: string;
  href: string;
}

export interface SiteAnswer {
  reply: string;
  links?: SiteLink[];
  templates?: TemplateMatch[];
  templateTotal?: number;
  kind: 'templates' | 'site';
}

/* --------------------------------------------------------------- normalize */

export function normalizeText(input: string): string {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u0655\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[’'`]/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

const keywordCache: Map<string, string> = new Map();

function normalizedKeyword(keyword: string): string {
  const cached = keywordCache.get(keyword);
  if (cached !== undefined) return cached;
  const value = normalizeText(keyword);
  keywordCache.set(keyword, value);
  return value;
}

export function hasKeyword(normalizedMessage: string, keyword: string): boolean {
  const key = normalizedKeyword(keyword);
  if (!key) return false;
  if (/^[a-z0-9 ]+$/.test(key)) {
    const escaped = key
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/\s+/g, '\\s+');
    try {
      return new RegExp(`(^|[^a-z0-9])${escaped}(s|es)?(?=$|[^a-z0-9])`).test(normalizedMessage);
    } catch {
      return normalizedMessage.includes(key);
    }
  }
  return normalizedMessage.includes(key);
}

/* ------------------------------------------------------- template intents */

const TEMPLATE_INTENT_WORDS = ['قالب', 'قوالب', 'ثيم', 'template', 'templates', 'modele', 'modeles', 'maquette'];
const SITE_CREATION_WORDS = ['موقع', 'مواقع', 'site', 'sites', 'website', 'websites', 'web', 'صفحه', 'صفحات', 'landing'];

const QUERY_STOP_WORDS = [
  'قالب', 'قوالب', 'ثيم', 'template', 'templates', 'modele', 'modeles', 'maquette',
  'اريد', 'أريد', 'ابحث', 'عن', 'لي', 'ل', 'لـ', 'في', 'من', 'الى', 'إلى', 'على',
  'مع', 'هل', 'عندكم', 'عندك', 'ممكن', 'جاهز', 'افضل', 'أفضل', 'احسن', 'شي', 'شيء',
  'هناك', 'موجود', 'show', 'me', 'need', 'want', 'for', 'a', 'an', 'the', 'of', 'with',
  'have', 'any', 'some', 'please', 'un', 'une', 'des', 'de', 'du', 'pour', 'sur', 'les', 'le', 'la', 'en', 'et', 'ou', 'site', 'web', 'landing', 'page', 'business', 'commerce', 'store',
];

const NICHE_CONCEPTS: Array<{
  id: string;
  keywords: string[];
  terms: string[];
  categories: string[];
}> = [
  { id: 'pharmacy', keywords: ['صيدلي', 'صيدليات', 'دواء', 'ادوية', 'pharmacie', 'pharmacy'], terms: ['pharmacy', 'pharmacie', 'صيدلي'], categories: ['pharmacy'] },
  { id: 'bakery', keywords: ['مخبز', 'مخابز', 'بقلاوة', 'معجنات', 'حلويات', 'كيك', 'croissant', 'cake', 'bakery', 'boulangerie', 'patisserie', 'pastry'], terms: ['bakery', 'boulangerie', 'patisserie', 'pastry', 'مخبز', 'حلويات', 'croissant'], categories: ['bakery'] },
  { id: 'restaurant', keywords: ['مطعم', 'مطاعم', 'بيتزا', 'برغر', 'burger', 'pizza', 'restaurant', 'bistro', 'food'], terms: ['restaurant', 'bistro', 'food', 'pizzeria', 'pizza', 'burger'], categories: ['restaurant', 'bistro', 'food'] },
  { id: 'medical', keywords: ['عيادات', 'طبيب', 'clinic', 'clinique', 'medical', 'medecin', 'doctor', 'health'], terms: ['clinic', 'clinique', 'medical', 'doctor', 'health'], categories: ['medical', 'clinic'] },
  { id: 'beauty', keywords: ['تجميل', 'spa', 'skincare', 'beauty', 'barber'], terms: ['beauty', 'spa', 'skincare'], categories: ['beauty'] },
  { id: 'store', keywords: ['متجر', 'store', 'shop', 'commerce', 'ecommerce'], terms: ['store', 'shop', 'commerce', 'ecommerce'], categories: ['store', 'ecommerce'] },
  { id: 'saas', keywords: ['saas', 'تطبيق'], terms: ['saas'], categories: ['saas'] },
  { id: 'agency', keywords: ['وكاله', 'وكالات', 'تسويق', 'agency', 'agence', 'marketing'], terms: ['agency', 'agence', 'marketing'], categories: ['agency'] },
];

export function hasTemplateIntent(message: string): boolean {
  const norm = normalizeText(message);
  if (!norm) return false;
  if (TEMPLATE_INTENT_WORDS.some((word) => hasKeyword(norm, word))) return true;
  if (!SITE_CREATION_WORDS.some((word) => hasKeyword(norm, word))) return false;
  return NICHE_CONCEPTS.some((concept) => concept.keywords.some((keyword) => hasKeyword(norm, keyword)));
}

function collectTerms(norm: string): string[] {
  const tokens = norm.split(' ').filter((token) => token.length >= 3);
  const stop = new Set(QUERY_STOP_WORDS.map(normalizeText));
  return [...new Set(tokens.filter((token) => !stop.has(token)))];
}

/* --------------------------------------------------------------- searching */

interface Scored {
  template: any;
  score: number;
}

function templateHaystack(template: any): string {
  return normalizeText([
    template.slug,
    template.category,
    template.name.ar,
    template.name.fr,
    template.name.en,
    template.description.ar,
    template.description.fr,
    template.description.en,
  ].join(' '));
}

export function searchTemplates(message: string, lang: Lang): TemplateSearchResult {
  const norm = normalizeText(message);
  const matchedConcepts = NICHE_CONCEPTS.filter((concept) => concept.keywords.some((keyword) => hasKeyword(norm, keyword)));
  const terms = new Set<string>();
  for (const concept of matchedConcepts) {
    for (const term of concept.terms) terms.add(normalizeText(term));
    for (const category of concept.categories) terms.add(normalizeText(category));
  }
  for (const token of collectTerms(norm)) terms.add(token);

  const generic = matchedConcepts.length === 0 && terms.size === 0;

  const active = TEMPLATES;
  const scored: Scored[] = active.map((template) => {
    let score = 0;
    const haystack = templateHaystack(template);
    for (const term of terms) {
      if (!term) continue;
      if (haystack.includes(term)) score += 1;
      if (template.category === term || template.slug === term) score += 3;
    }
    return { template, score };
  });

  const candidates = scored.filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score);
  const total = candidates.length;
  const matches: TemplateMatch[] = candidates.slice(0, 30).map(({ template }) => ({
    slug: template.slug,
    name: template.name[lang] || template.name.en,
    description: template.description[lang] || template.description.en,
    category: template.category,
  }));
  return { matches, total, generic };
}

/* ------------------------------------------------------------ site answers */

const LINKS: SiteLink[] = [
  { label: 'Create a website', href: '/create-website' },
  { label: 'Contact', href: '/#contact' },
  { label: 'Security checklist', href: '/security-checklist' },
];

function siteAnswer(reply: string, kind: 'templates' | 'site', templates?: TemplateMatch[], templateTotal?: number): SiteAnswer {
  return { reply, kind, templates, templateTotal, links: LINKS };
}

function buildTemplateAnswer(message: string, lang: Lang): SiteAnswer {
  const result = searchTemplates(message, lang);
  if (result.total > 0) {
    return siteAnswer(
      `Found **${result.total}** matching template(s). Open a preview or use a template to start a site.`,
      'templates',
      result.matches,
      result.total,
    );
  }
  if (result.generic) {
    const count = TEMPLATES.length;
    return siteAnswer(
      `There are ${count} ready-made templates. Browse them on the create-website page.`,
      'templates',
    );
  }
  return siteAnswer(
    'No template matches this search. Try a niche like "pharmacy" or "bakery".',
    'templates',
  );
}

/**
 * Answers template queries and simple site questions. Returns null when the
 * message does not look like a site/template question.
 */
export async function answerSiteQuestion(message: string, lang: Lang): Promise<SiteAnswer | null> {
  if (hasTemplateIntent(message)) {
    return buildTemplateAnswer(message, lang);
  }
  const lower = message.toLowerCase();
  if (['دفع', 'payment', 'cash', 'paypal', 'slickpay', 'baridi'].some((w) => lower.includes(w))) {
    return siteAnswer('We accept Cash on Delivery for orders, and BaridiMob/CCP/WhatsApp for site creation with a 50% deposit.', 'site');
  }
  if (['توصيل', 'delivery', 'shipping'].some((w) => lower.includes(w))) {
    return siteAnswer('We deliver to all wilayas; delivery is usually 1-3 business days after order confirmation.', 'site', undefined, undefined);
  }
  if (['ضمان', 'garantie', 'warranty'].some((w) => lower.includes(w))) {
    return siteAnswer('All products have an official warranty; details are on each product page.', 'site');
  }
  if (['اتصل', 'contact', 'هاتف', 'phone'].some((w) => lower.includes(w))) {
    return siteAnswer('Contact: 0674113290, ayoub.office.services@gmail.com, Grand Boulevard, El Milia, Jijel 18300.', 'site');
  }
  return null;
}
