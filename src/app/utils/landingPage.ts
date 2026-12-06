import type { AiStudioLanguage } from './api';
import type { LandingThemeChoice } from './landingThemes';
import { buildLandingPageHtml } from './landingPageTemplate';
/**
 * The landing-page tool asks the AI for strictly labelled copy, then turns it
 * into a self-contained HTML page. Building the page locally keeps the answer
 * fast, guarantees valid markup, and lets the seller's product photo stay in
 * the browser instead of being uploaded to the AI provider.
 */
export type LandingPageContent = {
  seoTitle: string;
  metaDescription: string;
  hero: {
    headline: string;
    subheadline: string;
    cta: string;
    trust: string;
  };
  problem: string[];
  solution: string[];
  benefits: string[];
  audience: string[];
  included: string[];
  steps: string[];
  offer: { price: string; lines: string[] };
  guarantee: string[];
  socialProof: string[];
  faq: Array<{ question: string; answer: string }>;
  finalCta: { headline: string; line: string; button: string };
  microcopy: string[];
  rawText?: string;
};

export type LandingPageOptions = {
  image?: string;
  language: AiStudioLanguage;
  productName?: string;
  price?: string;
  contact?: string;
  theme?: LandingThemeChoice;
};

type SectionKey =
  | 'seoTitle'
  | 'meta'
  | 'hero'
  | 'problem'
  | 'solution'
  | 'benefits'
  | 'audience'
  | 'included'
  | 'steps'
  | 'offer'
  | 'guarantee'
  | 'social'
  | 'faq'
  | 'final'
  | 'micro';

const HEADING_ALIASES: Record<string, SectionKey> = {
  'SEO TITLE': 'seoTitle',
  'TITRE SEO': 'seoTitle',
  'TITRE DE LA PAGE': 'seoTitle',
  'عنوان SEO': 'seoTitle',
  'عنوان محرك البحث': 'seoTitle',

  'META DESCRIPTION': 'meta',
  'META DESC': 'meta',
  'DESCRIPTION META': 'meta',
  'وصف الميتا': 'meta',
  'الوصف التعريفي': 'meta',

  HERO: 'hero',
  'SECTION HERO': 'hero',
  'الهيرو': 'hero',
  'القسم الرئيسي': 'hero',
  'الواجهة الرئيسية': 'hero',

  PROBLEM: 'problem',
  'LE PROBLEME': 'problem',
  'المشكلة': 'problem',

  SOLUTION: 'solution',
  'LA SOLUTION': 'solution',
  'الحل': 'solution',

  'KEY BENEFITS': 'benefits',
  BENEFITS: 'benefits',
  AVANTAGES: 'benefits',
  'الفوائد': 'benefits',
  'المميزات': 'benefits',
  'الفوائد الرئيسية': 'benefits',

  'WHO IT IS FOR': 'audience',
  "WHO IT'S FOR": 'audience',
  'POUR QUI': 'audience',
  'لمن هذا المنتج': 'audience',
  'لمن': 'audience',

  'WHAT IS INCLUDED': 'included',
  "WHAT'S INCLUDED": 'included',
  'CE QUI EST INCLUS': 'included',
  'ماذا تحصل عليه': 'included',
  'محتويات العلبة': 'included',

  'HOW IT WORKS': 'steps',
  'COMMENT CA MARCHE': 'steps',
  'كيف يعمل': 'steps',
  'كيف يعمل المنتج': 'steps',

  'OFFER AND PRICE': 'offer',
  'OFFER & PRICE': 'offer',
  'OFFRE ET PRIX': 'offer',
  'العرض والسعر': 'offer',
  'العرض': 'offer',

  'GUARANTEE AND DELIVERY': 'guarantee',
  'GUARANTEE & DELIVERY': 'guarantee',
  'GARANTIE ET LIVRAISON': 'guarantee',
  'الضمان والتوصيل': 'guarantee',

  'SOCIAL PROOF': 'social',
  'PREUVE SOCIALE': 'social',
  'آراء العملاء': 'social',
  'الدليل الاجتماعي': 'social',

  FAQ: 'faq',
  'QUESTIONS FREQUENTES': 'faq',
  'الأسئلة الشائعة': 'faq',
  'الاسئلة الشائعة': 'faq',

  'FINAL CTA': 'final',
  'DERNIER CTA': 'final',
  'الدعوة الأخيرة': 'final',
  'النداء الأخير': 'final',
  'دعوة الشراء': 'final',

  MICROCOPY: 'micro',
  'MICRO COPY': 'micro',
  'نصوص صغيرة': 'micro',
};

const LABELS: Record<
  AiStudioLanguage,
  {
    navLabel: string;
    navBenefits: string;
    navHow: string;
    navFaq: string;
    order: string;
    seeOffer: string;
    price: string;
    problem: string;
    solution: string;
    benefits: string;
    audience: string;
    included: string;
    how: string;
    offer: string;
    guarantee: string;
    social: string;
    faq: string;
    final: string;
    details: string;
    productFallback: string;
    footerNote: string;
    defaultMicro: string;
  }
> = {
  ar: {
    navLabel: 'أقسام الصفحة',
    navBenefits: 'المميزات',
    navHow: 'كيف يعمل',
    navFaq: 'الأسئلة',
    order: 'اطلب الآن',
    seeOffer: 'شاهد العرض',
    price: 'السعر',
    problem: 'المشكلة',
    solution: 'الحل',
    benefits: 'لماذا هذا المنتج؟',
    audience: 'لمن هذا المنتج؟',
    included: 'ماذا تحصل عليه؟',
    how: 'كيف يعمل؟',
    offer: 'عرض المنتج',
    guarantee: 'الضمان والتوصيل',
    social: 'آراء العملاء',
    faq: 'الأسئلة الشائعة',
    final: 'جاهز للطلب؟',
    details: 'تفاصيل إضافية',
    productFallback: 'صفحة المنتج',
    footerNote: 'راجع تفاصيل المنتج والضمان قبل الطلب.',
    defaultMicro: 'للاستفسار والطلب، تواصل معنا مباشرة.',
  },
  fr: {
    navLabel: 'Sections de la page',
    navBenefits: 'Avantages',
    navHow: 'Comment ça marche',
    navFaq: 'FAQ',
    order: 'Commander',
    seeOffer: 'Voir l’offre',
    price: 'Prix',
    problem: 'Le problème',
    solution: 'La solution',
    benefits: 'Pourquoi ce produit ?',
    audience: 'Pour qui ?',
    included: 'Ce que vous recevez',
    how: 'Comment ça marche ?',
    offer: 'L’offre',
    guarantee: 'Garantie et livraison',
    social: 'Avis clients',
    faq: 'Questions fréquentes',
    final: 'Prêt à commander ?',
    details: 'Détails supplémentaires',
    productFallback: 'Page produit',
    footerNote: 'Vérifiez les détails et la garantie avant de commander.',
    defaultMicro: 'Pour toute question ou commande, contactez-nous directement.',
  },
  en: {
    navLabel: 'Page sections',
    navBenefits: 'Benefits',
    navHow: 'How it works',
    navFaq: 'FAQ',
    order: 'Order now',
    seeOffer: 'View the offer',
    price: 'Price',
    problem: 'The problem',
    solution: 'The solution',
    benefits: 'Why this product?',
    audience: 'Who is it for?',
    included: 'What you get',
    how: 'How it works',
    offer: 'The offer',
    guarantee: 'Guarantee and delivery',
    social: 'Customer reviews',
    faq: 'Frequently asked questions',
    final: 'Ready to order?',
    details: 'Additional details',
    productFallback: 'Product page',
    footerNote: 'Review the product details and guarantee before ordering.',
    defaultMicro: 'For questions or orders, contact us directly.',
  },
};

const IMAGE_DATA_URL = /^data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/;
const PLACEHOLDER = /\[[^\]\n]{1,120}\]/;

function normalizeLabel(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[：]/g, ':')
    .replace(/[^A-Z0-9\u0600-\u06FF ]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

function cleanLine(line: string): string {
  return line
    .replace(/^\s*(?:[-–—•*]+|\d+[.)])\s*/, '')
    .replace(/^\s*>\s*/, '')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .trim();
}

function isRule(line: string): boolean {
  return /^\s*[-–—_=]{3,}\s*$/.test(line);
}

function display(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function isPublic(value: string): boolean {
  return Boolean(value) && !PLACEHOLDER.test(value);
}

function dedupe(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

function toBullets(lines: string[]): string[] {
  const out: string[] = [];
  for (const raw of lines) {
    if (isRule(raw)) continue;
    const cleaned = cleanLine(raw);
    if (!cleaned) continue;
    for (const part of cleaned.split(/\s+•\s+/)) {
      const item = part.trim();
      if (item) out.push(item);
    }
  }
  return dedupe(out);
}

function toParagraphs(lines: string[]): string[] {
  const blocks: string[] = [];
  let buffer: string[] = [];
  const flush = () => {
    const text = buffer.map(cleanLine).filter(Boolean).join(' ').trim();
    if (text) blocks.push(text);
    buffer = [];
  };
  for (const line of lines) {
    if (!line.trim() || isRule(line)) {
      flush();
      continue;
    }
    // Keep a bulleted list as separate short paragraphs instead of joining the
    // bullets into one long block.
    if (/^\s*(?:[-–—•*]|\d+[.)])\s+/.test(line)) {
      flush();
      const item = cleanLine(line);
      if (item) blocks.push(item);
      continue;
    }
    buffer.push(line);
  }
  flush();
  return blocks;
}

function readKeyValues(lines: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  let current = '';
  for (const raw of lines) {
    // A bullet starts a new item, not a continuation of the previous value.
    if (/^\s*(?:[-–—•*]|\d+[.)])\s+/.test(raw)) {
      current = '';
      continue;
    }
    const line = cleanLine(raw);
    if (!line) continue;
    const match = line.match(/^([^:]{2,40}):\s*(.*)$/);
    if (match) {
      current = normalizeLabel(match[1]).toLowerCase();
      map[current] = match[2].trim();
    } else if (current) {
      map[current] = `${map[current]} ${line}`.trim();
    }
  }
  return map;
}

function pick(map: Record<string, string>, keys: string[]): string {
  for (const key of keys) {
    const value = display(map[key] || '');
    if (value) return value;
  }
  return '';
}

function detectHeading(line: string): { key: SectionKey; rest: string } | null {
  const trimmed = line
    .trim()
    .replace(/^[\s>*#_`-]+/, '')
    .replace(/[*_`#]+$/, '')
    .trim();
  if (!trimmed || trimmed.startsWith('```')) return null;

  const colon = trimmed.indexOf(':');
  const label = colon >= 0 ? trimmed.slice(0, colon) : trimmed;
  if (label.length > 48) return null;
  const key = HEADING_ALIASES[normalizeLabel(label)];
  if (!key) return null;
  return { key, rest: colon >= 0 ? trimmed.slice(colon + 1).trim() : '' };
}

function firstLine(lines: string[]): string {
  for (const raw of lines) {
    const line = cleanLine(raw).replace(/^["'“”«»]+|["'“”«»]+$/g, '').trim();
    if (line) return line;
  }
  return '';
}

function parseHero(lines: string[]): LandingPageContent['hero'] {
  const map = readKeyValues(lines);
  const headline = pick(map, ['headline', 'title', 'عنوان', 'العنوان الرئيسي', 'titre']);
  const subheadline = pick(map, [
    'subheadline',
    'sub title',
    'subtitle',
    'الوصف',
    'العنوان الفرعي',
    'sous titre',
  ]);
  const cta = pick(map, [
    'primary cta',
    'cta',
    'button',
    'call to action',
    'زر الشراء',
    'دعوة الشراء',
    'bouton',
  ]);
  const trust = pick(map, ['trust line', 'trust', 'سطر الثقة', 'الثقة']);

  if (headline) return { headline, subheadline, cta, trust };

  const fallback = toBullets(lines);
  return {
    headline: fallback[0] || '',
    subheadline: fallback[1] || '',
    cta: fallback[2] || '',
    trust: fallback[3] || '',
  };
}

function parseFinalCta(lines: string[]): LandingPageContent['finalCta'] {
  const map = readKeyValues(lines);
  return {
    headline: pick(map, ['headline', 'title', 'عنوان', 'العنوان']),
    line: pick(map, ['line', 'text', 'description', 'الوصف', 'السطر', 'ligne']),
    button: pick(map, ['button', 'cta', 'primary cta', 'زر', 'زر الشراء', 'bouton']),
  };
}

function parseFaq(lines: string[]): Array<{ question: string; answer: string }> {
  const items: Array<{ question: string; answer: string }> = [];
  let question = '';
  let answer: string[] = [];

  const flush = () => {
    const q = display(question);
    const a = display(answer.map(cleanLine).filter(Boolean).join(' '));
    if (q) items.push({ question: q, answer: a });
    question = '';
    answer = [];
  };

  for (const raw of lines) {
    const line = cleanLine(raw);
    if (!line) {
      if (answer.length > 0) answer.push('');
      continue;
    }
    const q = line.match(/^(?:Q\d*|س\d*|سؤال)\s*[:.)-]\s*(.+)$/i);
    const a = line.match(/^(?:A\d*|R\d*|ج\d*|جواب|إجابة)\s*[:.)-]\s*(.+)$/i);
    if (q) {
      flush();
      question = q[1].trim();
      continue;
    }
    if (a) {
      answer.push(a[1]);
      continue;
    }
    if (question) answer.push(line);
  }
  flush();
  return items.filter((item) => item.question && item.answer);
}

function parseOffer(lines: string[]): LandingPageContent['offer'] {
  const map = readKeyValues(lines);
  let price = pick(map, ['price', 'سعر', 'السعر', 'prix']);
  const bullets = toBullets(lines).filter(
    (line) => !/^(?:price|سعر|السعر|prix)\s*:/i.test(line),
  );

  if (!price) {
    const priceLine = lines
      .map(cleanLine)
      .find((line) => /\d/.test(line) && /(?:دج|da\b|dzd|€|\$|£|درهم|ريال)/i.test(line));
    if (priceLine) {
      price = display(priceLine);
      const index = bullets.indexOf(priceLine);
      if (index >= 0) bullets.splice(index, 1);
    }
  }

  return { price, lines: bullets };
}

/**
 * Parses the labelled AI answer. It is deliberately tolerant of Markdown
 * decorations and of the common heading translations, because models
 * occasionally format a section differently from the requested plain text.
 */
export function parseLandingPage(text: string): LandingPageContent | null {
  const buckets: Record<SectionKey, string[]> = {
    seoTitle: [],
    meta: [],
    hero: [],
    problem: [],
    solution: [],
    benefits: [],
    audience: [],
    included: [],
    steps: [],
    offer: [],
    guarantee: [],
    social: [],
    faq: [],
    final: [],
    micro: [],
  };

  let current: SectionKey | null = null;
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const hit = detectHeading(line);
    if (hit) {
      current = hit.key;
      if (hit.rest) buckets[current].push(hit.rest);
      continue;
    }
    if (current) buckets[current].push(line);
  }

  const content: LandingPageContent = {
    seoTitle: firstLine(buckets.seoTitle),
    metaDescription: firstLine(buckets.meta),
    hero: parseHero(buckets.hero),
    problem: toParagraphs(buckets.problem),
    solution: toParagraphs(buckets.solution),
    benefits: toBullets(buckets.benefits),
    audience: toBullets(buckets.audience),
    included: toBullets(buckets.included),
    steps: toBullets(buckets.steps),
    offer: parseOffer(buckets.offer),
    guarantee: toParagraphs(buckets.guarantee),
    socialProof: toParagraphs(buckets.social),
    faq: parseFaq(buckets.faq),
    finalCta: parseFinalCta(buckets.final),
    microcopy: toBullets(buckets.micro),
  };

  const filledSections = [
    content.problem.length,
    content.solution.length,
    content.benefits.length,
    content.audience.length,
    content.included.length,
    content.steps.length,
    content.guarantee.length,
    content.faq.length,
  ].filter((count) => count > 0).length;

  if (!content.hero.headline && filledSections < 3) return null;
  return content;
}

export { buildLandingPageHtml };

/** Fallback when the provider ignored the section headings: still a full page. */
export function buildFallbackLandingHtml(
  rawText: string,
  options: LandingPageOptions,
): string {
  const productName = display(options.productName || '');
  const content: LandingPageContent = {
    seoTitle: productName,
    metaDescription: '',
    hero: {
      headline: productName,
      subheadline: '',
      cta: '',
      trust: '',
    },
    problem: [],
    solution: [],
    benefits: [],
    audience: [],
    included: [],
    steps: [],
    offer: { price: display(options.price || ''), lines: [] },
    guarantee: [],
    socialProof: [],
    faq: [],
    finalCta: { headline: '', line: '', button: '' },
    microcopy: [],
    rawText,
  };
  return buildLandingPageHtml(content, options);
}
