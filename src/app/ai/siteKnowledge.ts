/**
 * Site-wide knowledge for the public AI assistant.
 *
 * The assistant must be able to answer everything about the website: product
 * search stays on the existing /chat + smartSearch flow, but site questions
 * (services, digital services, AI tools, subscriptions, templates, contact,
 * delivery, payment, warranty, FAQ, policies, account) are answered here
 * from the real data files.
 */

import { brand } from '../config/brand';
import { getSiteSettings } from '../utils/siteSettingsStorage';
import {
  DIGITAL_SERVICES,
  DIGITAL_PACKAGES,
  DIGITAL_STEPS,
  DIGITAL_GUARANTEES,
  DIGITAL_FAQS,
} from '../data/digitalServices';
import { aiSellerTools } from '../data/aiTools';
import { premiumServices } from '../data/highValueServices';
import { faqItems } from '../data/faq';
import { defaultServices } from '../data/services';
import { SECURITY_CHECKLIST } from '../data/securityChecklist';
import {
  hasTemplateIntent,
  hasKeyword,
  normalizeText,
  searchTemplates,
  templateCategoriesSummary,
} from './templateSearch';
import type { TemplateMatch, TemplateSearchResult } from './templateSearch';
import type { FactoryTemplate } from '../components/site-factory/factoryUtils';

export type Lang = 'ar' | 'fr' | 'en';
export type LangString = Record<Lang, string>;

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

/* ------------------------------------------------------------------ helpers */

function tx(lang: Lang, ar: string, fr: string, en: string): string {
  return lang === 'ar' ? ar : lang === 'fr' ? fr : en;
}

function fromLText(value: { ar: string; fr: string; en: string } | undefined, lang: Lang): string {
  if (!value) return '';
  return value[lang] || value.fr || value.ar || value.en || '';
}

function fromLabel(value: LangString | undefined, lang: Lang): string {
  if (!value) return '';
  return value[lang] || value.fr || value.ar || value.en;
}

function formatPrice(amount: number, lang: Lang): string {
  return amount.toLocaleString(lang === 'ar' ? 'ar-EG' : lang === 'fr' ? 'fr-FR' : 'en-US');
}

function makeLink(label: string, href: string): SiteLink {
  return { label, href };
}

const SITE_LINKS: SiteLink[] = [
  makeLink('الخدمات والمنتجات', '/#products'),
  makeLink('الخدمات الرقمية', '/#digital-services'),
  makeLink('إنشاء موقع', '/create-website'),
  makeLink('القوالب الجاهزة', '/create-website'),
  makeLink('أدوات الذكاء الاصطناعي', '/ai-tools'),
  makeLink('اشتراك الخدمات الرقمية', '/subscription'),
  makeLink('الضمان والأمان', '/security-checklist'),
  makeLink('اتصل بنا', '/#contact'),
];

/* Small shared facts from brand.json and the site settings. */
/* -------------------------------------------------------------------- topics */

interface Topic {
  id: string;
  keywords: string[];
  build: (message: string, lang: Lang) => SiteAnswer;
}

const TOPICS: Topic[] = [];

function addTopic(id: string, keywords: string[], build: (message: string, lang: Lang) => SiteAnswer) {
  TOPICS.push({ id, keywords, build });
}

/* 1. Working hours */
addTopic(
  'hours',
  ['ساعات', 'ساعة', 'دوام', 'مواعيد', 'المواعيد', 'horaire', 'heures', 'hours', 'open', 'closed'],
  (_message, lang) => {
    const workingHours = brand.contact.workingHours[lang] || brand.contact.workingHours.en;
    return {
      kind: 'site',
      reply: tx(lang, `🕐 **ساعات العمل:**\n\n${workingHours}`, '🕐 **Horaires :**\n\n' + workingHours, `🕐 **Working hours:**\n\n${workingHours}`),
      links: [makeLink(lang === 'ar' ? 'اتصل بنا' : lang === 'fr' ? 'Contactez-nous' : 'Contact us', '/#contact')],
    };
  },
);

/* 2. Contact details */
addTopic(
  'contact',
  ['اتصل', 'هاتف', 'بريد', 'عنوان', 'من نحن', 'كيف تعمل', 'أين', 'contact', 'phone', 'email', 'address', 'whatsapp'],
  (_message, lang) => {
    const c = {
      phone: brand.contact.phone,
      phoneDisplay: brand.contact.phoneDisplay,
      email: brand.contact.email,
      addressFull: brand.contact.addressFull[lang] || brand.contact.addressFull.en,
      whatsapp: brand.contact.phoneInternational,
    };
    const langLabel = lang === 'ar' ? 'معلومات التواصل' : lang === 'fr' ? 'Coordonnées' : 'Contact info';
    const langPhoneLabel = lang === 'ar' ? 'الهاتف' : lang === 'fr' ? 'Téléphone' : 'Phone';
    const langEmailLabel = lang === 'ar' ? 'البريد' : lang === 'fr' ? 'E-mail' : 'Email';
    const langAddressLabel = lang === 'ar' ? 'العنوان' : lang === 'fr' ? 'Adresse' : 'Address';
    const langWhatsappLabel = lang === 'ar' ? 'واتساب' : 'WhatsApp';
    const langMapLabel = lang === 'ar' ? 'خريطة الموقع' : lang === 'fr' ? 'Carte du site' : 'Site map';
    const langContactLink = lang === 'ar' ? 'صفحة الاتصال' : lang === 'fr' ? 'Page de contact' : 'Contact page';
    return {
      kind: 'site',
      reply: [
        `**${langLabel}**`,
        `- ${langPhoneLabel}: ${c.phoneDisplay} (أو ${c.phone})`,
        `- ${langEmailLabel}: ${c.email}`,
        `- ${langAddressLabel}: ${c.addressFull}`,
        `- ${langWhatsappLabel}: ${c.whatsapp}`,
      ].join('\n'),
      links: [makeLink(langMapLabel, brand.contact.mapsEmbedUrl), makeLink(langContactLink, '/#contact')],
    };
  },
);

/* 3. Delivery */
addTopic(
  'delivery',
  ['توصيل', 'شحن', 'delivery', 'livraison', 'ولاية', 'shipping', 'transport', 'wilaya'],
  (_message, lang) => {
    const s = getSiteSettings();
    const freeThreshold = s.delivery.freeThreshold;
    const rules = s.delivery.rules;
    return {
      kind: 'site',
      reply: [
        '**التوصيل:**',
        '- نوصّل لجميع ولايات الجزائر 🇩🇿',
        '- عادةً في 1-3 أيام عمل بعد تأكيد الطلب',
        `- توصيل مجاني للطلبات التي تتجاوز ${formatPrice(freeThreshold, lang)}`,
        `- أول ${rules.includedWeightKg} كغ مدفوع، ثم ${formatPrice(rules.extraKgFee, lang)} لكل كغ إضافي`,
        '- المناطق البعيدة تستخدم 100 د.ج إضافية (تقريباً)',
        '- الحد الأقصى للوزن: 30 كغ',
      ].join('\n'),
      links: [makeLink('محاسبة التوصيل', '/')],
    };
  },
);

/* 4. Payment */
addTopic(
  'payment',
  ['دفع', 'كاش', 'baridimob', 'بلغي', 'paypal', 'slickpay', 'paddle', 'cib', 'chargily', 'الدفع', 'payment', 'cash', 'paypal', 'slickpay', 'paddle', 'cib', 'chargily'],
  (_message, lang) => {
    return {
      kind: 'site',
      reply: [
        '**طرق الدفع:**',
        '- للطلبات: كاش عند الاستلام، أو تحويل بنكي حسب اتفاق مع فريقنا',
        '- لإنشاء المواقع: بارودي موب، CCP، كاش، أو التنسيق عبر واتساب — مع دفعة أولى 50%',
      ].join('\n'),
      links: [makeLink('إنشاء موقع', '/create-website')],
    };
  },
);

/* 5. Warranty / returns */
addTopic(
  'warranty',
  ['ضمان', 'استرجاع', 'تبديل', 'إرجاع', 'ضماني', 'garantie', 'return', 'refund', 'exchange'],
  (_message, lang) => {
    return {
      kind: 'site',
      reply: [
        '**الضمان والإرجاع:**',
        '- جميع منتجاتنا عليها ضمان رسمي؛ تفاصيله موجودة في صفحة كل منتج',
        '- لخدمات الرقمية: ضمان الجودة، مواعيد منضبطة، سعر ثابت وشفاف، ملكية باسمك، دفع مرن على مراحل، دعم 30 يوماً بعد التسليم',
      ].join('\n'),
      links: [makeLink('صفحة الضمان', '/#products')],
    };
  },
);

/* 6. FAQ */
addTopic(
  'faq',
  ['أسئلة', 'faq', 'استفسار', 'questions', 'help'],
  (_message, lang) => {
    const lines = faqItems.map((item) => `**${fromLText(item.question, lang)}**\n${fromLText(item.answer, lang)}`);
    return {
      kind: 'site',
      reply: `**الأسئلة الشائعة**\n\n${lines.join('\n\n')}`,
      links: [makeLink('الأسئلة الشائعة', '/#faq')],
    };
  },
);

/* 7. Terms */
addTopic(
  'terms',
  ['شروط', 'conditions', 'الشروط', 'terms'],
  (_message, lang) => ({
    kind: 'site',
    reply: 'الشروط والأحكام متاحة في صفحة الشروط والأحكام. استخدم الموقع فقط بعد قراءتها.',
    links: [makeLink('الشروط والأحكام', '/#terms')],
  }),
);

/* 8. Privacy */
addTopic(
  'privacy',
  ['خصوصية', 'confidentialité', 'privacy'],
  (_message, lang) => ({
    kind: 'site',
    reply: 'سياسة الخصوصية متاحة في صفحة سياسة الخصوصية. نستخدم بياناتك فقط لتشغيل الخدمات.',
    links: [makeLink('سياسة الخصوصية', '/#privacy')],
  }),
);

/* 9. Security checklist */
addTopic(
  'security',
  ['أمان', 'أمن', 'security', 'secure', 'pentest', 'https'],
  (_message, lang) => ({
    kind: 'site',
    reply: `هناك قائمة ضوابط أمان عملية (${SECURITY_CHECKLIST.length} نقاط) لموقع مبني بـ React و Express و Prisma و قاعدة بيانات مبرد. يمكنك تنزيلها من صفحة قائمة الأمان.`,
    links: [makeLink('قائمة الأمان', '/security-checklist')],
  }),
);

/* 10. Subscription / account */
addTopic(
  'account',
  ['حساب', 'loyalty', 'نقاط', 'points', 'abonnement', 'اشتراك', 'subscription', 'account', 'subscribe', 'plans', 'pricing', 'tarifs', 'تسعير'],
  (_message, lang) => {
    return {
      kind: 'site',
      reply: [
        `**${tx(lang, 'الحساب والاشتراك:', 'Compte et abonnement :', 'Account & subscription:')}`,
        '- سجل الدخول يفتح حسابك: الطلبات، العناوين، ونقاط الولاء (100 د.ج = نقطة واحدة)',
        '- اشتراك الخدمات الرقمية: 1900 د.ج الشهري، 4900 د.ج للربع (الأكثر تفضيلاً)، 17900 د.ج للسنوي',
        '- لكل أداة ذكاء اصطناعي أخذت محاولة مجانية واحدة، ثم سجّل الدخول للحصول على نسخة إضافية مجانية',
      ].join('\n'),
      links: [makeLink('صفحة الحساب', '/#account'), makeLink('اشتراك الخدمات الرقمية', '/subscription')],
    };
  },
);

/* 11. About */
addTopic(
  'about',
  ['من نحن', 'عننا', 'عن المتجر', 'about'],
  (_message, lang) => ({
    kind: 'site',
    reply: `**${tx(lang, 'من نحن', 'À propos', 'About us')}\n\n${brand.about[lang] || brand.about.en}`,
    links: [makeLink('من نحن', '/#about')],
  }),
);

/* 12. Order process */
addTopic(
  'order',
  ['كيف أطلب', 'طلب منتج', 'how to order', 'order a product', 'طلبك'],
  (_message, lang) => {
    const item = faqItems.find((f) => f.id === 'order-process');
    return {
      kind: 'site',
      reply: `**${fromLText(item!.question, lang)}**\n\n${fromLText(item!.answer, lang)}`,
      links: [makeLink('كيف أطلب', '/#products')],
    };
  },
);

/* 13. Wishlist / order tracking */
addTopic(
  'tracking',
  ['مفضلة', 'رغبات', 'تتبع الطلب', 'order tracking', 'wishlist', 'tracking', 'رغبتك'],
  (_message, lang) => ({
    kind: 'site',
    reply: 'يمكنك متابعة المفضلة والتتبع بمعرّف الطلب من صفحة التتبع. استخدم الرابط أدناه.',
    links: [makeLink('المفضلة', '/#wishlist'), makeLink('تتبع الطلب', '/#order-tracking')],
  }),
);

/* 14. Site creation / factory */
addTopic(
  'siteCreation',
  ['انشاء موقع', 'صنع موقع', 'تصميم موقع', 'موقع جديد', 'مصنع المواقع', 'create a website', 'build a website', 'design a website', 'factory', 'منصة'],
  (_message, lang) => {
    return {
      kind: 'site',
      reply: [
        '**إنشاء موقع (مصنع المواقع):**',
        '- الباقة الأساسية: 25,000 د.ج — موقع من 3 صفحات، 3 أيام، 2 تعديل',
        '- الباقة الأعمال (الأكثر شعبية): 45,000 د.ج — موقع كامل مع خدمات وعائد العملاء وتحسين SEO، 5 أيام، 4 تعديل',
        '- الباقة Pro: 75,000 د.ج — سلاسل البيع والطلبات وإدارة المنتجات والنطاق المخصص والدعم، 7 أيام، 7 تعديل',
        '- سعر القوالب الجاهزة يبدأ من 500 د.ج حسب القالب',
        '- النطاق الفرعي (subdomain name.pages.dev) مجاني',
        '- الدفع: 50% عند البدء عبر بارودي موب أو CCP، ثم إثبات الدفع، أو الدفع نقداً/واتساب كما هو مذكور',
      ].join('\n'),
      links: [makeLink('ابدأ بإنشاء موقع', '/create-website')],
    };
  },
);

/* 15. Generic office services */
addTopic(
  'services',
  ['خدماتنا', 'service', 'services', 'طباعة', 'نسخ', 'مسح ضوئي', 'ترجمة', 'design'],
  (_message, lang) => {
    const lines = defaultServices.map((s) => `**${fromLabel(s.label, lang)}** — ${s.options.map((o) => (o[lang] || o.fr || o.ar || o.en)).join(' / ')}`);
    return {
      kind: 'site',
      reply: `**${tx(lang, 'خدماتنا', 'Nos services', 'Our services')}\n\n${lines.join('\n')}`,
      links: [makeLink('صفحة الخدمات', '/#services')],
    };
  },
);

/* 16. Digital services & packages */
addTopic(
  'digital',
  ['خدمات رقمية', 'خدمات الرقمية', 'digital services', 'packages', 'باقة', 'pricing'],
  (_message, lang) => {
    const lines = DIGITAL_SERVICES.filter((s) => s.visible !== false).map(
      (s) => `**${fromLText(s.title, lang)}** — ${formatPrice(s.startingPrice, lang)} ${fromLText(s.priceUnit, lang)}`,
    );
    const pkgLines = DIGITAL_PACKAGES.map(
      (p) => `**${fromLText(p.name, lang)}** — ${formatPrice(p.price, lang)} ${fromLText(p.period, lang)}`,
    );
    return {
      kind: 'site',
      reply: [
        `**${tx(lang, 'الخدمات الرقمية', 'Services numériques', 'Digital services')}\n\n${lines.join('\n')}`,
        `**${tx(lang, 'الباقات', 'Les packs', 'Packages')}\n\n${pkgLines.join('\n')}`,
      ].join('\n'),
      links: [makeLink('الخدمات الرقمية', '/#digital-services')],
    };
  },
);

/* 17. AI tools */
addTopic(
  'ai',
  ['ذكاء اصطناعي', 'tools ai', 'ai tools', 'chatbot', 'الذكاء الاصطناعي', 'artificial intelligence', 'intelligence artificielle'],
  (_message, lang) => {
    const names = aiSellerTools.map((tool) => `**${fromLText(tool.name, lang)}** — ${fromLText(tool.tagline, lang)}`);
    return {
      kind: 'site',
      reply: [
        `**${fromLText({ ar: 'أدوات الذكاء الاصطناعي', fr: 'Outils d’IA', en: 'AI tools' }, lang)}** (${aiSellerTools.length})`,
        names.join('\n'),
        'كل أداة واحدة محاولة مجانية، ثم سجّل الدخول للحصول على نسخة إضافية مجانية.',
      ].join('\n'),
      links: [makeLink('صفحة الأدوات', '/ai-tools')],
    };
  },
);

/* 18. Premium services */
addTopic(
  'premium',
  ['خدمات مميزة', 'premium services', 'premium'],
  (_message, lang) => {
    const lines = premiumServices.filter((s) => s.isActive).map((s) => `**${fromLText({ ar: s.nameAr, fr: s.nameFr, en: s.nameEn }, lang)}** — ${formatPrice(s.basePrice, lang)}`);
    return {
      kind: 'site',
      reply: `**${fromLText({ ar: 'الخدمات المميزة', fr: 'Services premium', en: 'Premium services' }, lang)}**\n\n${lines.join('\n')}`,
      links: [makeLink('الخدمات المميزة', '/premium-services')],
    };
  },
);

/* ---------------------------------------------------------------- detection */

function isGenericQuestion(message: string): boolean {
  const norm = normalizeText(message);
  return ['ماذا', 'كيف', 'هل', 'كم', 'ما هي', 'شو', 'أخبر', 'اذكر', 'اكتب', 'ما هي'].some((w) => hasKeyword(norm, w)) ||
    ['what', 'how', 'which', 'where', 'who', 'is there', 'are there', 'tell me', 'list'].some((w) => hasKeyword(norm, w));
}

function detectTopic(message: string): Topic | null {
  const norm = normalizeText(message);
  for (const topic of TOPICS) {
    if (topic.keywords.some((kw) => hasKeyword(norm, kw))) return topic;
  }
  return null;
}

/* ------------------------------------------------------------ template search */

function templateSummaryReply(lang: Lang, templates: FactoryTemplate[]): SiteAnswer {
  const summary = templateCategoriesSummary(templates, lang);
  const lines = summary.map((c) => `- ${c.label}: ${c.count}`);
  return {
    kind: 'templates',
    reply: `يوجد ${summary.reduce((sum, c) => sum + c.count, 0)} قالب جاهز في المجموعة الكاملة.\n\n${lines.join('\n')}`,
    links: [makeLink('ابدأ بإنشاء موقع', '/create-website')],
  };
}

function buildTemplateAnswer(message: string, lang: Lang, templates: FactoryTemplate[]): SiteAnswer {
  const result: TemplateSearchResult = searchTemplates(message, lang, templates);
  if (result.total > 0) {
    const countText = result.total === 1 ? tx(lang, 'قالب واحد', 'un modèle', 'one template') : tx(lang, 'قوالب', 'des modèles', 'templates');
    let reply = `لقيت **${result.total}** ${countText} مطابقة لسؤالك.`;
    if (result.matches.length < result.total) {
      reply += `\nأعرض هنا أول ${result.matches.length} من ${result.total} — باقي القوالب متاحة في صفحة القوالب.`;
    }
    reply += '\n\nاضغط «معاينة» لفتح الموقع، أو «استخدم القالب» لبدء إنشاء موقع به.';
    return { kind: 'templates', reply, templates: result.matches, templateTotal: result.total };
  }
  return templateSummaryReply(lang, templates);
}

/* ------------------------------------------------------------ site directory */

function buildDirectory(lang: Lang): SiteAnswer {
  const title = lang === 'ar' ? '**مرجع سريع عن الموقع**' : lang === 'fr' ? '**Aide rapide sur le site**' : '**Quick guide to the site**';
  return {
    kind: 'site',
    reply: `${title}\n\n- المنتجات والخدمات: /#products\n- الخدمات الرقمية والباقات: /#digital-services\n- أدوات الذكاء الاصطناعي: /ai-tools\n- الاشتراك: /subscription\n- إنشاء موقع من القوالب: /create-website\n- قائمة الأمان: /security-checklist`,
    links: SITE_LINKS,
  };
}

/* -------------------------------------------------------------- main entry */

export async function answerSiteQuestion(
  message: string,
  lang: Lang,
  templates?: FactoryTemplate[],
): Promise<SiteAnswer | null> {
  if (hasTemplateIntent(message)) {
    let catalog = templates;
    if (!catalog) {
      const mod = await import('../utils/siteFactoryConfig');
      catalog = mod.getInitialFactoryConfig().templates;
    }
    return buildTemplateAnswer(message, lang, catalog);
  }

  const topic = detectTopic(message);
  if (topic) return topic.build(message, lang);

  if (isGenericQuestion(message)) return buildDirectory(lang);

  return null;
}
