import type { AiStudioLanguage } from './api';
import type { LandingPageContent, LandingPageOptions } from './landingPage';
import {
  LANDING_THEME_COLOR,
  LANDING_THEME_CSS,
  resolveLandingTheme,
  type LandingThemeId,
} from './landingThemes';

/**
 * Premium, self-contained landing page.
 *
 * The page is deliberately editorial rather than "SaaS landing page": a real
 * product plate, restrained palette, hairline rules, large display type and a
 * short conversion path. It uses no external scripts, so the downloaded file
 * keeps working on any host and the preview stays fast. Only the Google Fonts
 * stylesheet is external, with system fallbacks.
 */

type LabelSet = {
  navLabel: string;
  navOffer: string;
  navDetails: string;
  navFaq: string;
  heroEyebrow: string;
  heroSecondary: string;
  order: string;
  storyLabel: string;
  storyHeading: string;
  problem: string;
  solution: string;
  benefitsLabel: string;
  benefitsHeading: string;
  benefitsNote: string;
  audienceLabel: string;
  detailsLabel: string;
  detailsHeading: string;
  included: string;
  steps: string;
  offerLabel: string;
  price: string;
  offerNote: string;
  guarantee: string;
  socialLabel: string;
  socialHeading: string;
  faqLabel: string;
  faqHeading: string;
  finalLabel: string;
  finalLine: string;
  detailsExtra: string;
  footerNote: string;
  productFallback: string;
  stickyOrder: string;
  imageCaption: string;
  defaultMicro: string;
  skipToContent: string;
};

const LABELS: Record<AiStudioLanguage, LabelSet> = {
  ar: {
    navLabel: 'أقسام الصفحة',
    navOffer: 'العرض',
    navDetails: 'التفاصيل',
    navFaq: 'الأسئلة',
    heroEyebrow: 'منتج مختار',
    heroSecondary: 'اكتشف التفاصيل',
    order: 'اطلب الآن',
    storyLabel: 'القصة',
    storyHeading: 'لماذا هذا المنتج؟',
    problem: 'المشكلة',
    solution: 'الحل',
    benefitsLabel: 'ما يميزه',
    benefitsHeading: 'التفاصيل التي تُقنع',
    benefitsNote: 'أسباب عملية تجعله اختياراً يستحق.',
    audienceLabel: 'لمن اخترناه',
    detailsLabel: 'تفاصيل المنتج',
    detailsHeading: 'كل ما تحتاج معرفته',
    included: 'ما تحصل عليه',
    steps: 'كيف تستخدمه',
    offerLabel: 'اطلبه اليوم',
    price: 'السعر',
    offerNote: 'الطلب يتم مباشرة مع المتجر.',
    guarantee: 'الضمان والتوصيل',
    socialLabel: 'آراء العملاء',
    socialHeading: 'كلمات من التجربة',
    faqLabel: 'الأسئلة الشائعة',
    faqHeading: 'أسئلة قبل الطلب',
    finalLabel: 'خطوة واحدة تفصلك عنه',
    finalLine: 'اختر المنتج، أكد طلبك، ونحن نتكفل بالباقي.',
    detailsExtra: 'تفاصيل إضافية',
    footerNote: 'راجع تفاصيل المنتج والضمان والتوصيل قبل الطلب.',
    productFallback: 'صفحة المنتج',
    stickyOrder: 'اطلب الآن',
    imageCaption: 'المنتج',
    defaultMicro: 'للاستفسار والطلب، تواصل معنا مباشرة.',
    skipToContent: 'انتقل إلى المحتوى',
  },
  fr: {
    navLabel: 'Sections de la page',
    navOffer: 'L’offre',
    navDetails: 'Les détails',
    navFaq: 'FAQ',
    heroEyebrow: 'Produit sélectionné',
    heroSecondary: 'Découvrir les détails',
    order: 'Commander',
    storyLabel: 'L’histoire',
    storyHeading: 'Pourquoi ce produit ?',
    problem: 'Le problème',
    solution: 'La réponse',
    benefitsLabel: 'Ce qui le distingue',
    benefitsHeading: 'Les détails qui convainquent',
    benefitsNote: 'Des raisons concrètes d’en faire votre choix.',
    audienceLabel: 'Pour qui nous l’avons choisi',
    detailsLabel: 'Les détails',
    detailsHeading: 'Tout ce qu’il faut savoir',
    included: 'Ce que vous recevez',
    steps: 'Mode d’emploi',
    offerLabel: 'Commandez aujourd’hui',
    price: 'Prix',
    offerNote: 'La commande se fait directement avec la boutique.',
    guarantee: 'Garantie et livraison',
    socialLabel: 'Avis clients',
    socialHeading: 'Ils en parlent',
    faqLabel: 'FAQ',
    faqHeading: 'Questions avant de commander',
    finalLabel: 'Une étape vous sépare',
    finalLine: 'Choisissez le produit, confirmez votre commande, nous nous occupons du reste.',
    detailsExtra: 'Détails supplémentaires',
    footerNote: 'Vérifiez les détails, la garantie et la livraison avant de commander.',
    productFallback: 'Page produit',
    stickyOrder: 'Commander',
    imageCaption: 'Le produit',
    defaultMicro: 'Pour toute question ou commande, contactez-nous directement.',
    skipToContent: 'Aller au contenu',
  },
  en: {
    navLabel: 'Page sections',
    navOffer: 'The offer',
    navDetails: 'Details',
    navFaq: 'FAQ',
    heroEyebrow: 'Selected product',
    heroSecondary: 'See the details',
    order: 'Order now',
    storyLabel: 'The story',
    storyHeading: 'Why this product?',
    problem: 'The problem',
    solution: 'The answer',
    benefitsLabel: 'What sets it apart',
    benefitsHeading: 'The details that convince',
    benefitsNote: 'Practical reasons to make it your choice.',
    audienceLabel: 'Who we picked it for',
    detailsLabel: 'The details',
    detailsHeading: 'Everything you need to know',
    included: 'What you get',
    steps: 'How to use it',
    offerLabel: 'Order it today',
    price: 'Price',
    offerNote: 'Orders are placed directly with the store.',
    guarantee: 'Guarantee and delivery',
    socialLabel: 'Customer reviews',
    socialHeading: 'In their words',
    faqLabel: 'FAQ',
    faqHeading: 'Questions before you order',
    finalLabel: 'One step away',
    finalLine: 'Choose the product, confirm your order, and we take care of the rest.',
    detailsExtra: 'Additional details',
    footerNote: 'Review the product details, guarantee and delivery before ordering.',
    productFallback: 'Product page',
    stickyOrder: 'Order now',
    imageCaption: 'The product',
    defaultMicro: 'For questions or orders, contact us directly.',
    skipToContent: 'Skip to content',
  },
};

const IMAGE_DATA_URL = /^data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/;
const PLACEHOLDER = /\[[^\]\n]{1,120}\]/;

const FAVICON_COLORS: Record<LandingThemeId, { bg: string; fg: string }> = {
  aos: { bg: '#123c33', fg: '#f6f2e8' },
  noir: { bg: '#0c0c0b', fg: '#c8a96b' },
  editorial: { bg: '#151412', fg: '#f3f0e8' },
  sable: { bg: '#2a211a', fg: '#efe7d8' },
  azure: { bg: '#0e2238', fg: '#f3f6f8' },
};

function escapeHtml(value: string): string {
  const escapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return value.replace(/[&<>"']/g, (character) => escapes[character] || character);
}

function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  return `${value.slice(0, Math.max(0, max - 1)).trimEnd()}…`;
}

function display(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function isPublic(value: string): boolean {
  return Boolean(value) && !PLACEHOLDER.test(value);
}

function splitBenefit(value: string): { title: string; body: string } {
  const dash = value.match(/^(.{3,90}?)\s+[—–]\s+(.+)$/);
  if (dash) return { title: dash[1].trim(), body: dash[2].trim() };
  const colon = value.match(/^(.{3,70}?):\s+(.+)$/);
  if (colon) return { title: colon[1].trim(), body: colon[2].trim() };
  return { title: value, body: '' };
}

function actionHref(contact: string, fallback: string): { href: string; external: boolean } {
  const email = contact.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  if (email) return { href: `mailto:${email}`, external: false };

  // Direct links pasted by the seller (store page, Instagram, Facebook, Telegram...).
  const urlMatch = contact.match(/(?:https?:\/\/|www\.)[^\s<>"']+|(?:instagram\.com|facebook\.com|t\.me|wa\.me|tiktok\.com)\/[^\s<>"']+/i);
  if (urlMatch) {
    const raw = urlMatch[0].replace(/[).,;]+$/, '');
    const href = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    return { href, external: true };
  }

  let digits = (contact.match(/\+?[\d\s().-]{8,}/)?.[0] || '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  if (digits.startsWith('0')) digits = `213${digits.slice(1)}`;
  if (/^[567]\d{8}$/.test(digits)) digits = `213${digits}`;

  if (digits.length >= 9 && digits.length <= 15) {
    return { href: `https://wa.me/${digits}`, external: true };
  }
  return { href: fallback, external: false };
}

function linkAttributes(external: boolean): string {
  return external ? ' target="_blank" rel="noopener noreferrer"' : '';
}

function paragraphHtml(lines: string[]): string {
  return lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('');
}

const BASE_CSS = `
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--font-body);font-size:16px;line-height:1.75;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;overflow-x:hidden}
html[lang="ar"] body{line-height:1.85}
::selection{background:var(--selection);color:var(--ink)}
a{color:inherit;text-decoration:none}
img{display:block;max-width:100%}
button{font:inherit}
[id]{scroll-margin-top:92px}
.container{width:min(1200px,calc(100% - 48px));margin-inline:auto}
.skip-link{position:fixed;top:10px;inset-inline-start:12px;z-index:100;padding:10px 16px;border-radius:var(--radius);background:var(--ink);color:var(--paper);font-size:12px;font-weight:600;transform:translateY(-180%);transition:transform .2s}
.skip-link:focus{transform:none}
:where(a,button,summary):focus-visible{outline:2px solid var(--accent);outline-offset:3px;border-radius:2px}
.scroll-progress{position:absolute;inset-inline-start:0;bottom:-1px;width:100%;height:1px;background:var(--accent);transform:scaleX(0);transform-origin:0 50%;pointer-events:none}
html[dir="rtl"] .scroll-progress{transform-origin:100% 50%}
.topbar{background:var(--dark);color:var(--dark-text);font-size:10.5px;letter-spacing:.18em;text-transform:uppercase}
html[lang="ar"] .topbar{letter-spacing:0;text-transform:none;font-size:12px}
.topbar-inner{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 24px;padding:8px 0}
.topbar-inner span{opacity:.85}
.site-header{position:sticky;top:0;z-index:40;background:var(--paper);border-bottom:1px solid transparent;transition:border-color .25s ease,box-shadow .25s ease}
.site-header.is-scrolled{border-bottom-color:var(--line);box-shadow:0 1px 0 rgba(0,0,0,.02)}
.header-inner{display:flex;align-items:center;gap:clamp(16px,3vw,32px);min-height:76px}
.brand{display:flex;align-items:center;gap:12px;min-width:0}
.brand-mark{display:grid;place-items:center;width:34px;height:34px;border:1px solid var(--ink);border-radius:50%;font-family:var(--font-display);font-size:11px;font-weight:600;letter-spacing:.02em;flex:0 0 auto}
.brand-name{font-size:14px;font-weight:600;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px}
.nav{display:flex;gap:24px;margin-inline-start:auto;font-size:12.5px;color:var(--muted)}
.nav a{padding:6px 0;border-bottom:1px solid transparent;transition:color .2s,border-color .2s}
.nav a:hover{color:var(--ink);border-bottom-color:var(--accent)}
.header-inner>.btn{flex:0 0 auto}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:46px;padding:0 22px;border:1px solid var(--brand);border-radius:var(--radius);background:var(--brand);color:var(--brand-ink);font-size:12.5px;font-weight:600;letter-spacing:.03em;white-space:nowrap;transition:background .2s,border-color .2s,color .2s,transform .2s}
.btn:hover{background:var(--brand-2);border-color:var(--brand-2);transform:translateY(-1px)}
.btn-ghost{background:transparent;color:var(--ink);border-color:var(--line)}
.btn-ghost:hover{background:var(--panel);border-color:var(--muted);color:var(--ink)}
.btn-light{background:var(--paper);border-color:var(--paper);color:var(--ink)}
.btn-light:hover{background:#fff;border-color:#fff;color:var(--ink)}
.btn-lg{min-height:52px;padding:0 28px;font-size:13.5px}
.btn-small{min-height:38px;padding:0 16px;font-size:11.5px}
.arrow{font-size:1.05em;line-height:1;transition:transform .2s}
.btn:hover .arrow,.text-link:hover .arrow{transform:translateX(3px)}
html[dir="rtl"] .arrow{display:inline-block;transform:scaleX(-1)}
html[dir="rtl"] .btn:hover .arrow,html[dir="rtl"] .text-link:hover .arrow{transform:scaleX(-1) translateX(3px)}
.hero{padding:clamp(44px,7vw,96px) 0 clamp(42px,6vw,84px);border-bottom:1px solid var(--line);position:relative}
.hero-grid{display:grid;grid-template-columns:minmax(0,1.02fr) minmax(0,.98fr);gap:clamp(36px,5vw,80px);align-items:center}
.hero-copy{min-width:0}
.eyebrow{display:flex;align-items:center;gap:10px;margin:0 0 22px;font-size:10.5px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
html[lang="ar"] .eyebrow{letter-spacing:0;text-transform:none;font-size:12px}
.eyebrow::before{content:"";width:32px;height:1px;background:var(--accent);flex:0 0 auto}
.eyebrow span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hero h1{font-family:var(--font-display);font-size:clamp(2.55rem,6vw,5.5rem);font-weight:500;line-height:1.02;letter-spacing:-.045em;margin:0 0 22px;text-wrap:balance;max-width:13ch}
html[lang="ar"] .hero h1{font-weight:600;line-height:1.18;letter-spacing:0;max-width:16ch}
.lead{font-size:clamp(1rem,1.35vw,1.14rem);line-height:1.85;color:var(--muted);max-width:48ch;margin:0 0 30px}
.hero-actions{display:flex;flex-wrap:wrap;align-items:center;gap:16px 26px}
.text-link{display:inline-flex;align-items:center;gap:8px;padding-bottom:4px;border-bottom:1px solid var(--ink);font-size:12.5px;font-weight:600}
.trust{display:flex;align-items:center;gap:10px;margin:24px 0 0;font-size:12.5px;color:var(--muted)}
.trust::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--accent);flex:0 0 auto}
.hero-figure{margin:0;min-width:0}
.hero-media{position:relative;display:flex;align-items:center;justify-content:center;aspect-ratio:4/5;padding:clamp(14px,2.5vw,30px);background:var(--image-bg);border:1px solid var(--line);overflow:hidden}
.hero-media::after{content:"";position:absolute;inset:9px;border:1px solid var(--line);opacity:.45;pointer-events:none}
.hero-media img{position:relative;z-index:1;width:100%;height:100%;object-fit:contain;filter:saturate(.96) contrast(1.02);transition:transform 1.4s cubic-bezier(.2,.8,.2,1)}
.hero-figure:hover .hero-media img{transform:scale(1.018)}
.media-placeholder{position:relative;z-index:1;display:grid;place-items:center;width:100%;height:100%;border:1px solid var(--line);background:var(--card);font-family:var(--font-display);font-size:clamp(3rem,8vw,5rem);color:var(--brand)}
.figcaption{display:flex;align-items:baseline;justify-content:space-between;gap:18px;padding-top:12px;margin-top:14px;border-top:1px solid var(--line);font-size:11.5px;color:var(--muted)}
.figcaption .fig-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.figprice{font-family:var(--font-display);font-size:20px;font-weight:600;color:var(--ink);white-space:nowrap}
.trust-strip{border-bottom:1px solid var(--line);background:var(--panel)}
.trust-strip-inner{display:flex;flex-wrap:wrap;gap:10px 36px;padding:15px 0;font-size:11.5px;color:var(--muted)}
.trust-strip-inner span{display:inline-flex;align-items:center;gap:9px}
.trust-strip-inner span::before{content:"";width:14px;height:1px;background:var(--accent)}
.section{padding:clamp(58px,8vw,110px) 0;border-bottom:1px solid var(--line)}
.section-tight{padding:clamp(40px,6vw,72px) 0}
.section-head{display:grid;grid-template-columns:170px minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:start;margin-bottom:clamp(32px,5vw,56px)}
.section-label{margin:0;padding-top:10px;border-top:1px solid var(--ink);font-size:10.5px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
html[lang="ar"] .section-label{letter-spacing:0;text-transform:none;font-size:12px}
.section h2{font-family:var(--font-display);font-size:clamp(2rem,4.2vw,3.5rem);font-weight:500;line-height:1.06;letter-spacing:-.04em;margin:0;text-wrap:balance;max-width:18ch}
html[lang="ar"] .section h2{font-weight:600;line-height:1.25;letter-spacing:0;max-width:22ch}
.section-intro{margin:16px 0 0;color:var(--muted);max-width:54ch;font-size:14.5px}
.story-grid{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,72px)}
.story-block{border-top:1px solid var(--line);padding-top:22px}
.story-block h3{margin:0 0 14px;font-size:11px;font-weight:600;letter-spacing:.18em;text-transform:uppercase;color:var(--muted)}
html[lang="ar"] .story-block h3{letter-spacing:0;text-transform:none;font-size:13px}
.story-block p{font-family:var(--font-display);font-size:clamp(1.08rem,1.7vw,1.35rem);line-height:1.6;margin:0 0 14px;color:var(--ink)}
.story-block:first-child p{color:var(--muted)}
.benefit-list{display:grid;border-top:1px solid var(--line)}
.benefit{display:grid;grid-template-columns:64px minmax(0,1fr);gap:clamp(16px,3vw,40px);padding:clamp(20px,3vw,30px) 0;border-bottom:1px solid var(--line)}
.benefit-num{font-family:var(--font-display);font-size:12px;letter-spacing:.12em;color:var(--accent);padding-top:5px}
.benefit h3{margin:0 0 7px;font-family:var(--font-display);font-size:clamp(1.18rem,2vw,1.55rem);font-weight:600;line-height:1.28;letter-spacing:-.015em}
html[lang="ar"] .benefit h3{letter-spacing:0}
.benefit p{margin:0;color:var(--muted);max-width:62ch;font-size:14.5px;line-height:1.8}
.audience-band{display:grid;grid-template-columns:170px minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:start}
.audience-list{display:grid;border-top:1px solid var(--line)}
.audience-item{display:flex;align-items:baseline;gap:16px;padding:15px 0;border-bottom:1px solid var(--line);font-family:var(--font-display);font-size:clamp(1.1rem,2vw,1.45rem);line-height:1.4;font-weight:500}
.audience-item::before{content:"→";font-family:var(--font-body);font-size:14px;color:var(--accent);flex:0 0 auto}
html[dir="rtl"] .audience-item::before{content:"←"}
.detail-grid{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:clamp(30px,5vw,72px);align-items:start}
.detail-media{position:sticky;top:104px;margin:0;background:var(--image-bg);border:1px solid var(--line);padding:clamp(12px,2vw,24px);aspect-ratio:4/5;display:flex;align-items:center;justify-content:center}
.detail-media img{width:100%;height:100%;object-fit:contain;filter:saturate(.96) contrast(1.02)}
.detail-caption{margin-top:12px;font-size:11.5px;color:var(--muted);border-top:1px solid var(--line);padding-top:10px}
.detail-copy{display:grid;gap:clamp(30px,5vw,52px)}
.detail-block h3{margin:0 0 16px;font-family:var(--font-display);font-size:clamp(1.3rem,2.2vw,1.7rem);font-weight:600}
.included-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.included-list li{display:flex;gap:12px;padding:13px 0;border-bottom:1px solid var(--line);color:var(--muted);font-size:14.5px}
.included-list li::before{content:"✓";color:var(--accent);font-weight:700;flex:0 0 auto}
.steps{list-style:none;margin:0;padding:0;border-top:1px solid var(--line);counter-reset:step}
.steps li{display:grid;grid-template-columns:38px 1fr;gap:16px;padding:16px 0;border-bottom:1px solid var(--line)}
.steps li span{display:grid;place-items:center;width:30px;height:30px;border:1px solid var(--line);border-radius:50%;font-family:var(--font-display);font-size:11px;color:var(--accent)}
.steps li p{margin:2px 0 0;color:var(--muted);font-size:14.5px;line-height:1.75}
.offer-band{background:var(--dark);color:var(--dark-text);padding:clamp(58px,8vw,100px) 0;border-bottom:1px solid var(--dark-line)}
.offer-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:clamp(32px,5vw,72px);align-items:center}
.offer-band .section-label{border-top-color:var(--dark-line);color:var(--dark-muted)}
.offer-band h2{color:var(--dark-text);max-width:14ch}
.offer-lead{margin:16px 0 26px;color:var(--dark-muted);max-width:50ch;font-size:15px}
.offer-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--dark-line)}
.offer-list li{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--dark-line);color:var(--dark-muted);font-size:14px}
.offer-list li::before{content:"—";color:var(--accent);flex:0 0 auto}
.offer-panel{border:1px solid var(--dark-line);padding:clamp(24px,4vw,38px);background:var(--dark-2)}
.offer-price-label{display:block;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--dark-muted)}
html[lang="ar"] .offer-price-label{letter-spacing:0;text-transform:none;font-size:12px}
.offer-price{display:block;margin:8px 0 22px;font-family:var(--font-display);font-size:clamp(2.6rem,6vw,4.6rem);font-weight:500;line-height:1;color:var(--dark-text)}
.offer-panel .btn{width:100%}
.offer-note{margin:16px 0 0;font-size:12px;line-height:1.6;color:var(--dark-muted)}
.offer-micro{margin:10px 0 0;font-size:11px;line-height:1.6;color:var(--dark-muted);opacity:.8}
.guarantee-grid{display:grid;grid-template-columns:56px minmax(0,1fr);gap:clamp(18px,3vw,32px);align-items:start}
.guarantee-icon{display:grid;place-items:center;width:48px;height:48px;border:1px solid var(--line);border-radius:50%;color:var(--accent)}
.guarantee-grid h2{font-size:clamp(1.6rem,3vw,2.3rem);margin-bottom:14px}
.guarantee-grid p{color:var(--muted);max-width:70ch;margin:0 0 10px;font-size:14.5px}
.quote-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0;border-top:1px solid var(--line)}
.quote{margin:0;padding-block:clamp(20px,3vw,30px);padding-inline-end:clamp(18px,3vw,40px);border-bottom:1px solid var(--line)}
.quote p{font-family:var(--font-display);font-size:clamp(1.05rem,1.8vw,1.3rem);line-height:1.6;margin:0;color:var(--ink)}
.quote::before{content:"“";display:block;font-family:var(--font-display);font-size:2.2rem;line-height:.6;color:var(--accent);margin-bottom:12px}
.faq-grid{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:clamp(30px,5vw,72px);align-items:start}
.faq-head{position:sticky;top:104px}
.faq-head h2{max-width:10ch}
.faq-list{display:grid;border-top:1px solid var(--line)}
.faq-item{border-bottom:1px solid var(--line)}
.faq-item summary{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;padding:17px 0;cursor:pointer;list-style:none;font-weight:500;font-size:15px;line-height:1.6}
.faq-item summary::-webkit-details-marker{display:none}
.faq-item summary span{flex:0 0 auto;display:grid;place-items:center;width:22px;height:22px;border:1px solid var(--line);border-radius:50%;font-size:14px;line-height:1;color:var(--accent);transition:transform .2s}
.faq-item[open] summary span{transform:rotate(45deg)}
.faq-item p{margin:0 0 18px;color:var(--muted);font-size:14px;line-height:1.8;max-width:62ch}
.final-band{background:var(--dark);color:var(--dark-text);padding:clamp(64px,9vw,120px) 0;border-bottom:1px solid var(--dark-line)}
.final-inner{max-width:880px;margin-inline:auto;text-align:center}
.final-band .section-label{display:inline-block;border-top:0;padding:0;color:var(--dark-muted);margin-bottom:20px}
.final-band h2{color:var(--dark-text);margin:0 auto 18px;max-width:20ch;font-size:clamp(2.1rem,5vw,4rem);font-weight:500;line-height:1.05;letter-spacing:-.04em}
html[lang="ar"] .final-band h2{font-weight:600;line-height:1.22;letter-spacing:0}
.final-band p{color:var(--dark-muted);max-width:56ch;margin:0 auto 26px}
.final-band .btn{margin-top:6px}
.final-micro{margin:22px auto 0;font-size:11px;line-height:1.7;color:var(--dark-muted);opacity:.75;max-width:60ch}
.site-footer{padding:26px 0;background:var(--paper)}
.footer-inner{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 28px;font-size:11.5px;color:var(--muted)}
.footer-brand{font-family:var(--font-display);font-size:14px;color:var(--ink);margin:0}
.footer-inner p{margin:0}
.raw-text{white-space:pre-line;font-size:15px;line-height:1.9;color:var(--muted);max-width:70ch;border-top:1px solid var(--line);padding-top:24px}
.reveal{opacity:1;transform:none}
.js-ready .reveal{opacity:0;transform:translateY(18px);transition:opacity .7s cubic-bezier(.2,.8,.2,1),transform .7s cubic-bezier(.2,.8,.2,1)}
.js-ready .reveal.in{opacity:1;transform:none}
.mobile-bar{display:none}
@media(prefers-reduced-motion:reduce){
  *,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}
  .reveal,.js-ready .reveal{opacity:1!important;transform:none!important}
}
@media(max-width:960px){
  .hero-grid{grid-template-columns:1fr;gap:40px}
  .hero-copy{max-width:720px}
  .hero h1{max-width:16ch}
  .hero-figure{max-width:560px;margin-inline:auto;width:100%}
  .section-head,.audience-band{grid-template-columns:1fr;gap:16px}
  .section-label{max-width:100%;border-top:1px solid var(--line);padding-top:8px}
  .story-grid{grid-template-columns:1fr;gap:32px}
  .detail-grid{grid-template-columns:1fr}
  .detail-media{position:static;max-width:560px;margin-inline:auto;width:100%}
  .offer-grid{grid-template-columns:1fr}
  .faq-grid{grid-template-columns:1fr}
  .faq-head{position:static}
  .quote-grid{grid-template-columns:1fr}
}
@media(max-width:760px){
  .container{width:min(100% - 32px,1200px)}
  .nav{display:none}
  .header-inner{min-height:64px;gap:12px}
  .brand-name{max-width:190px;font-size:13px}
  .header-inner>.btn{display:none}
  .topbar{display:none}
  .hero{padding-top:36px}
  .hero h1{font-size:clamp(2.4rem,10vw,3.6rem)}
  .hero-actions .btn{width:100%}
  .text-link{font-size:12px}
  .section{padding:52px 0}
  .benefit{grid-template-columns:38px 1fr;gap:14px}
  .audience-item{font-size:1.08rem}
  .offer-band,.final-band{padding:52px 0}
  .site-footer{padding:24px 0 86px}
  .mobile-bar{display:flex;position:fixed;inset-inline:0;bottom:0;z-index:50;align-items:center;justify-content:space-between;gap:12px;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:var(--paper);border-top:1px solid var(--line);box-shadow:0 -10px 30px rgba(0,0,0,.06)}
  .mobile-meta{display:flex;flex-direction:column;gap:2px;min-width:0}
  .mobile-meta span{font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted)}
  html[lang="ar"] .mobile-meta span{letter-spacing:0;text-transform:none;font-size:11px}
  .mobile-meta strong{font-family:var(--font-display);font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:46vw}
  .mobile-bar .btn{min-height:42px;padding:0 18px;font-size:12px;flex:0 0 auto}
}
`;

function faviconDataUrl(initials: string, theme: LandingThemeId): string {
  const colors = FAVICON_COLORS[theme];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="${colors.bg}"/><text x="32" y="41" font-family="Georgia,serif" font-size="24" fill="${colors.fg}" text-anchor="middle">${escapeHtml(initials)}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function buildLandingPageHtml(
  content: LandingPageContent,
  options: LandingPageOptions,
): string {
  const language = options.language;
  const l = LABELS[language];
  const dir = language === 'ar' ? 'rtl' : 'ltr';
  const locale = language === 'ar' ? 'ar_DZ' : language === 'fr' ? 'fr_DZ' : 'en_DZ';

  const productName = display(options.productName || content.hero.headline || l.productFallback);
  const theme = resolveLandingTheme(options.theme, `${productName}|${content.hero.headline || ''}`);
  const heroHeadline = display(content.hero.headline) || productName;
  const heroSubheadline = isPublic(content.hero.subheadline) ? display(content.hero.subheadline) : '';
  const heroTrust = isPublic(content.hero.trust) ? display(content.hero.trust) : '';
  const ctaLabel = isPublic(content.hero.cta) ? display(content.hero.cta) : l.order;
  const price = display(options.price || content.offer.price);
  const image = options.image && IMAGE_DATA_URL.test(options.image) ? options.image : '';
  const initials = Array.from(productName.replace(/\s+/g, '')).slice(0, 2).join('') || '•';
  const action = actionHref(display(options.contact || ''), '#offer');

  const benefits = content.benefits.filter(isPublic);
  const audience = content.audience.filter(isPublic);
  const included = content.included.filter(isPublic);
  const steps = content.steps.filter(isPublic);
  const guarantee = content.guarantee.filter(isPublic);
  const social = content.socialProof.filter(isPublic);
  const faq = content.faq.filter((item) => isPublic(item.question) && isPublic(item.answer));
  const microcopy = content.microcopy.filter(isPublic);
  const offerLines = content.offer.lines.filter(isPublic);
  const problem = content.problem.filter(isPublic);
  const solution = content.solution.filter(isPublic);

  const seoTitle = truncate(
    display(content.seoTitle) && isPublic(content.seoTitle) ? display(content.seoTitle) : productName,
    60,
  );
  const metaDescription = truncate(
    isPublic(content.metaDescription) && display(content.metaDescription)
      ? display(content.metaDescription)
      : heroSubheadline || l.defaultMicro,
    155,
  );

  const hasDetails = included.length > 0 || steps.length > 0;
  const secondaryHref = hasDetails ? '#details' : '#offer';

  const navItems = [
    `<a href="#offer">${escapeHtml(l.navOffer)}</a>`,
    hasDetails ? `<a href="#details">${escapeHtml(l.navDetails)}</a>` : '',
    faq.length > 0 ? `<a href="#faq">${escapeHtml(l.navFaq)}</a>` : '',
  ]
    .filter(Boolean)
    .join('');

  const topbarHtml =
    microcopy.length > 0
      ? `<div class="topbar"><div class="container topbar-inner"><span>${escapeHtml(microcopy[0])}</span><span>${escapeHtml(microcopy[1] || productName)}</span></div></div>`
      : '';

  const trustItems = microcopy.length > 0 ? microcopy.slice(0, 4) : [l.defaultMicro];
  const trustStripHtml = `<section class="trust-strip" aria-label="${escapeHtml(productName)}"><div class="container trust-strip-inner">${trustItems
    .map((item) => `<span>${escapeHtml(item)}</span>`)
    .join('')}</div></section>`;

  const storyHtml =
    problem.length > 0 || solution.length > 0
      ? `<section class="section reveal" id="story">
          <div class="container">
            <header class="section-head">
              <p class="section-label">${escapeHtml(l.storyLabel)}</p>
              <div><h2>${escapeHtml(l.storyHeading)}</h2></div>
            </header>
            <div class="story-grid">
              ${problem.length > 0 ? `<article class="story-block"><h3>${escapeHtml(l.problem)}</h3>${paragraphHtml(problem)}</article>` : ''}
              ${solution.length > 0 ? `<article class="story-block"><h3>${escapeHtml(l.solution)}</h3>${paragraphHtml(solution)}</article>` : ''}
            </div>
          </div>
        </section>`
      : '';

  const benefitsHtml =
    benefits.length > 0
      ? `<section class="section reveal" id="benefits">
          <div class="container">
            <header class="section-head">
              <p class="section-label">${escapeHtml(l.benefitsLabel)}</p>
              <div>
                <h2>${escapeHtml(l.benefitsHeading)}</h2>
                <p class="section-intro">${escapeHtml(l.benefitsNote)}</p>
              </div>
            </header>
            <div class="benefit-list">
              ${benefits
                .map((benefit, index) => {
                  const parts = splitBenefit(benefit);
                  return `<article class="benefit">
                    <span class="benefit-num">${String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <h3>${escapeHtml(parts.title)}</h3>
                      ${parts.body ? `<p>${escapeHtml(parts.body)}</p>` : ''}
                    </div>
                  </article>`;
                })
                .join('')}
            </div>
          </div>
        </section>`
      : '';

  const audienceHtml =
    audience.length > 0
      ? `<section class="section section-tight reveal" id="audience">
          <div class="container audience-band">
            <p class="section-label">${escapeHtml(l.audienceLabel)}</p>
            <div class="audience-list">
              ${audience.map((item) => `<div class="audience-item">${escapeHtml(item)}</div>`).join('')}
            </div>
          </div>
        </section>`
      : '';

  const detailsHtml = hasDetails
    ? `<section class="section reveal" id="details">
        <div class="container">
          <header class="section-head">
            <p class="section-label">${escapeHtml(l.detailsLabel)}</p>
            <div><h2>${escapeHtml(l.detailsHeading)}</h2></div>
          </header>
          <div class="detail-grid">
            <figure>
              <div class="detail-media">
                ${
                  image
                    ? `<img src="${image}" alt="${escapeHtml(productName)}" loading="lazy" decoding="async">`
                    : `<div class="media-placeholder" aria-hidden="true"><span>${escapeHtml(initials)}</span></div>`
                }
              </div>
              <figcaption class="detail-caption">${escapeHtml(productName)}${price ? ` — ${escapeHtml(price)}` : ''}</figcaption>
            </figure>
            <div class="detail-copy">
              ${
                included.length > 0
                  ? `<div class="detail-block"><h3>${escapeHtml(l.included)}</h3><ul class="included-list">${included
                      .map((item) => `<li>${escapeHtml(item)}</li>`)
                      .join('')}</ul></div>`
                  : ''
              }
              ${
                steps.length > 0
                  ? `<div class="detail-block"><h3>${escapeHtml(l.steps)}</h3><ol class="steps">${steps
                      .map((step, index) => `<li><span>${index + 1}</span><p>${escapeHtml(step)}</p></li>`)
                      .join('')}</ol></div>`
                  : ''
              }
            </div>
          </div>
        </div>
      </section>`
    : '';

  const offerHtml = `<section class="offer-band" id="offer">
    <div class="container offer-grid">
      <div>
        <p class="section-label">${escapeHtml(l.offerLabel)}</p>
        <h2>${escapeHtml(productName)}</h2>
        <p class="offer-lead">${escapeHtml(heroSubheadline || l.offerNote)}</p>
        ${
          offerLines.length > 0
            ? `<ul class="offer-list">${offerLines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>`
            : ''
        }
      </div>
      <div class="offer-panel">
        ${price ? `<span class="offer-price-label">${escapeHtml(l.price)}</span><strong class="offer-price" dir="auto">${escapeHtml(price)}</strong>` : ''}
        <a class="btn btn-light btn-lg" href="${escapeHtml(action.href)}"${linkAttributes(action.external)}>${escapeHtml(ctaLabel)}<span class="arrow" aria-hidden="true">→</span></a>
        <p class="offer-note">${escapeHtml(guarantee[0] || l.offerNote)}</p>
        ${microcopy.length > 0 ? `<p class="offer-micro">${microcopy.slice(0, 2).map(escapeHtml).join(' · ')}</p>` : ''}
      </div>
    </div>
  </section>`;

  const guaranteeHtml =
    guarantee.length > 0
      ? `<section class="section section-tight reveal" id="guarantee">
          <div class="container guarantee-grid">
            <span class="guarantee-icon" aria-hidden="true">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v5c0 4.4 2.9 7.6 7 9 4.1-1.4 7-4.6 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>
            </span>
            <div>
              <h2>${escapeHtml(l.guarantee)}</h2>
              ${paragraphHtml(guarantee)}
            </div>
          </div>
        </section>`
      : '';

  const socialHtml =
    social.length > 0
      ? `<section class="section reveal" id="reviews">
          <div class="container">
            <header class="section-head">
              <p class="section-label">${escapeHtml(l.socialLabel)}</p>
              <div><h2>${escapeHtml(l.socialHeading)}</h2></div>
            </header>
            <div class="quote-grid">
              ${social.map((quote) => `<blockquote class="quote"><p>${escapeHtml(quote)}</p></blockquote>`).join('')}
            </div>
          </div>
        </section>`
      : '';

  const faqHtml =
    faq.length > 0
      ? `<section class="section reveal" id="faq">
          <div class="container faq-grid">
            <div class="faq-head">
              <p class="section-label">${escapeHtml(l.faqLabel)}</p>
              <h2>${escapeHtml(l.faqHeading)}</h2>
            </div>
            <div class="faq-list">
              ${faq
                .map(
                  (item) =>
                    `<details class="faq-item"><summary>${escapeHtml(item.question)}<span aria-hidden="true">+</span></summary><p>${escapeHtml(item.answer)}</p></details>`,
                )
                .join('')}
            </div>
          </div>
        </section>`
      : '';

  const finalHeadline = isPublic(content.finalCta.headline)
    ? display(content.finalCta.headline)
    : heroHeadline;
  const finalLine = isPublic(content.finalCta.line)
    ? display(content.finalCta.line)
    : heroSubheadline || l.finalLine;
  const finalButton = isPublic(content.finalCta.button) ? display(content.finalCta.button) : ctaLabel;
  const micro = microcopy.length > 0 ? microcopy : [l.defaultMicro];

  const rawHtml = content.rawText
    ? `<section class="section">
        <div class="container">
          <header class="section-head">
            <p class="section-label">${escapeHtml(l.detailsExtra)}</p>
            <div><h2>${escapeHtml(l.detailsHeading)}</h2></div>
          </header>
          <div class="raw-text">${escapeHtml(content.rawText)}</div>
        </div>
      </section>`
    : '';

  const finalHtml = `<section class="final-band reveal">
    <div class="container final-inner">
      <p class="section-label">${escapeHtml(l.finalLabel)}</p>
      <h2>${escapeHtml(finalHeadline)}</h2>
      ${finalLine ? `<p>${escapeHtml(finalLine)}</p>` : ''}
      <a class="btn btn-light btn-lg" href="${escapeHtml(action.href)}"${linkAttributes(action.external)}>${escapeHtml(finalButton)}<span class="arrow" aria-hidden="true">→</span></a>
      <p class="final-micro">${micro.map(escapeHtml).join(' • ')}</p>
    </div>
  </section>`;

  const heroImageHtml = image
    ? `<img src="${image}" alt="${escapeHtml(productName)}" loading="eager" decoding="async">`
    : `<div class="media-placeholder" aria-hidden="true"><span>${escapeHtml(initials)}</span></div>`;

  const year = new Date().getFullYear();
  const favicon = faviconDataUrl(initials, theme);
  const schemaGraph: Array<Record<string, unknown>> = [
    {
      '@type': 'Product',
      name: productName,
      description: metaDescription,
      brand: { '@type': 'Brand', name: productName },
    },
  ];
  if (faq.length > 0) {
    schemaGraph.push({
      '@type': 'FAQPage',
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer },
      })),
    });
  }
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': schemaGraph,
  })
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');

  return `<!DOCTYPE html>
<html lang="${language}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="${theme === 'noir' ? 'dark' : 'light'}">
<title>${escapeHtml(seoTitle)}</title>
<meta name="description" content="${escapeHtml(metaDescription)}">
<meta name="theme-color" content="${LANDING_THEME_COLOR[theme]}">
<meta property="og:type" content="product">
<meta property="og:title" content="${escapeHtml(seoTitle)}">
<meta property="og:description" content="${escapeHtml(metaDescription)}">
<meta property="og:locale" content="${locale}">
<link rel="icon" href="${favicon}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300..700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&family=Playfair+Display:wght@500;600&display=swap" rel="stylesheet">
<style>${BASE_CSS}\n${LANDING_THEME_CSS}</style>
<script type="application/ld+json">${schema}</script>
</head>
<body data-theme="${theme}" data-template="${theme}">
<a class="skip-link" href="#hero">${escapeHtml(l.skipToContent)}</a>
${topbarHtml}
<header class="site-header">
  <div class="container header-inner">
    <a class="brand" href="#top" aria-label="${escapeHtml(productName)}">
      <span class="brand-mark" aria-hidden="true">${escapeHtml(initials)}</span>
      <span class="brand-name">${escapeHtml(productName)}</span>
    </a>
    ${navItems ? `<nav class="nav" aria-label="${escapeHtml(l.navLabel)}">${navItems}</nav>` : ''}
    <a class="btn btn-small" href="${escapeHtml(action.href)}"${linkAttributes(action.external)}>${escapeHtml(ctaLabel)}</a>
  </div>
  <span class="scroll-progress" aria-hidden="true"></span>
</header>
<main id="top">
  <section class="hero" id="hero">
    <div class="container hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">${escapeHtml(l.heroEyebrow)}<span>${escapeHtml(productName)}</span></p>
        <h1 dir="auto">${escapeHtml(heroHeadline)}</h1>
        ${heroSubheadline ? `<p class="lead" dir="auto">${escapeHtml(heroSubheadline)}</p>` : ''}
        <div class="hero-actions">
          <a class="btn btn-lg" href="${escapeHtml(action.href)}"${linkAttributes(action.external)}>${escapeHtml(ctaLabel)}<span class="arrow" aria-hidden="true">→</span></a>
          <a class="text-link" href="${secondaryHref}">${escapeHtml(l.heroSecondary)}<span class="arrow" aria-hidden="true">→</span></a>
        </div>
        ${heroTrust ? `<p class="trust">${escapeHtml(heroTrust)}</p>` : ''}
      </div>
      <figure class="hero-figure">
        <div class="hero-media">${heroImageHtml}</div>
        <figcaption class="figcaption">
          <span class="fig-name">${escapeHtml(l.imageCaption)} — ${escapeHtml(productName)}</span>
          ${price ? `<span class="figprice" dir="auto">${escapeHtml(price)}</span>` : ''}
        </figcaption>
      </figure>
    </div>
  </section>
  ${trustStripHtml}
  ${storyHtml}
  ${benefitsHtml}
  ${audienceHtml}
  ${detailsHtml}
  ${offerHtml}
  ${guaranteeHtml}
  ${socialHtml}
  ${faqHtml}
  ${rawHtml}
  ${finalHtml}
</main>
<footer class="site-footer">
  <div class="container footer-inner">
    <p class="footer-brand">${escapeHtml(productName)}</p>
    <p>${escapeHtml(l.footerNote)}</p>
    <p>© ${year}</p>
  </div>
</footer>
<div class="mobile-bar">
  <div class="mobile-meta">
    ${price ? `<span>${escapeHtml(l.price)}</span><strong dir="auto">${escapeHtml(price)}</strong>` : `<strong>${escapeHtml(productName)}</strong>`}
  </div>
  <a class="btn" href="${escapeHtml(action.href)}"${linkAttributes(action.external)}>${escapeHtml(l.stickyOrder)}<span class="arrow" aria-hidden="true">→</span></a>
</div>
<script>
(function(){
  var root=document.documentElement;
  root.classList.add('js-ready');
  var header=document.querySelector('.site-header');
  var progress=document.querySelector('.scroll-progress');
  function onScroll(){
    var y=window.scrollY||root.scrollTop||0;
    if(header){ header.classList.toggle('is-scrolled', y>8); }
    if(progress){
      var max=Math.max(1,root.scrollHeight-window.innerHeight);
      progress.style.transform='scaleX('+Math.min(1,Math.max(0,y/max)).toFixed(4)+')';
    }
  }
  onScroll();
  window.addEventListener('scroll', onScroll, {passive:true});
  window.addEventListener('resize', onScroll, {passive:true});
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items=[].slice.call(document.querySelectorAll('.reveal'));
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){ entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    },{threshold:0.12});
    items.forEach(function(el){ io.observe(el); });
  }else{
    items.forEach(function(el){ el.classList.add('in'); });
  }
})();
<\/script>
</body>
</html>`;
}
