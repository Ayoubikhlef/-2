const STORAGE_KEY = 'aos_site_content';

import { syncToServer, loadFromServer } from './serverSync';
import { brand } from '../config/brand';
const SERVER_KEY = 'aos_site_content';

export interface LangString {
  ar: string;
  fr: string;
  en: string;
}

export interface WhyUsFeature {
  id: string;
  title: LangString;
  description: LangString;
  color: string;
}

export interface FAQItem {
  id: string;
  question: LangString;
  answer: LangString;
}

export interface ServiceCard {
  id: string;
  title: LangString;
  description: LangString;
  image: string;
  color: string;
}

export interface DigitizationItem {
  title: LangString;
  description: LangString;
  color: string;
  /** Optional photo from the site settings; older saved content keeps the icon. */
  image?: string;
}

export interface SiteContent {
  hero: {
    title: LangString;
    brandName: LangString;
    subtitle: LangString;
    bgImage: string;
  };
  whyUs: {
    title: LangString;
    subtitle: LangString;
    features: WhyUsFeature[];
  };
  faq: {
    title: LangString;
    subtitle: LangString;
    items: FAQItem[];
  };
  about: {
    title: LangString;
    content: LangString;
  };
  services: {
    title: LangString;
    subtitle: LangString;
    cards: ServiceCard[];
    digitizationItems: DigitizationItem[];
  };
  footer: {
    description: LangString;
  };
}

const defaultContent: SiteContent = {
  hero: {
    title: {
      ar: 'مرحباً بكم في',
      fr: 'Bienvenue chez',
      en: 'Welcome to',
    },
    brandName: {
      ar: brand.name,
      fr: brand.name,
      en: brand.name,
    },
    subtitle: {
      ar: 'نقدم لكم مجموعة واسعة من الخدمات ومستلزمات الإعلام الآلي',
      fr: 'Nous offrons une large gamme de services et fournitures informatiques',
      en: 'We offer a wide range of services and IT supplies',
    },
    // Empty means "use the animated technology background". A custom URL can
    // still override it from the admin content tab.
    bgImage: '',
  },
  whyUs: {
    title: {
      ar: `لماذا تختار ${brand.name}؟`,
      fr: `Pourquoi choisir ${brand.name} ?`,
      en: `Why Choose ${brand.name}?`,
    },
    subtitle: {
      ar: 'نحن نقدم أكثر من مجرد خدمات - نقدم تجربة متميزة تجعل عملك أسهل وأسرع',
      fr: 'Nous offrons plus que des services - une expérience exceptionnelle qui facilite et accélère votre travail',
      en: 'We offer more than just services - an exceptional experience that makes your work easier and faster',
    },
    features: [
      {
        id: 'quality',
        title: { ar: 'جودة عالية', fr: 'Haute Qualité', en: 'High Quality' },
        description: { ar: 'نضمن أعلى مستويات الجودة في جميع خدماتنا', fr: 'Nous garantissons les plus hauts niveaux de qualité', en: 'We guarantee the highest quality standards' },
        color: 'from-blue-500 to-blue-600',
      },
      {
        id: 'speed',
        title: { ar: 'سرعة في الإنجاز', fr: 'Rapidité d\'exécution', en: 'Fast Delivery' },
        description: { ar: 'نحترم وقتك ونقدم خدمات سريعة وفعالة', fr: 'Nous respectons votre temps avec des services rapides', en: 'We respect your time with fast and efficient services' },
        color: 'from-green-500 to-green-600',
      },
      {
        id: 'team',
        title: { ar: 'فريق محترف', fr: 'Équipe professionnelle', en: 'Professional Team' },
        description: { ar: 'فريق ذو خبرة واسعة في المجال', fr: 'Une équipe expérimentée dans le domaine', en: 'An experienced team in the field' },
        color: 'from-purple-500 to-purple-600',
      },
      {
        id: 'service',
        title: { ar: 'خدمة عملاء ممتازة', fr: 'Excellent service client', en: 'Excellent Customer Service' },
        description: { ar: 'نهتم بكل عميل ونسعى لتحقيق رضاه التام', fr: 'Nous nous soucions de chaque client', en: 'We care about every customer' },
        color: 'from-orange-500 to-orange-600',
      },
    ],
  },
  faq: {
    title: { ar: 'أسئلة شائعة', fr: 'Questions fréquentes', en: 'Frequently Asked Questions' },
    subtitle: { ar: 'إليك أهم الأسئلة التي نتلقاها عادةً مع إجابات سريعة وواضحة.', fr: 'Voici les questions les plus fréquentes avec des réponses claires et rapides.', en: 'Here are the most frequent questions with clear and quick answers.' },
    items: [
      {
        id: 'order-process',
        question: { ar: 'كيف أطلب منتجاً من الموقع؟', fr: 'Comment commander un produit sur le site ?', en: 'How do I order a product from the site?' },
        answer: { ar: 'اختر المنتج الذي تريد، ثم اضغط زر "اطلب الآن" وأكمل نموذج الطلب. سيصلك تأكيد عبر الهاتف قريباً.', fr: 'Choisissez votre produit, cliquez sur "Commander" et remplissez le formulaire. Vous recevrez une confirmation par téléphone bientôt.', en: 'Select your product, click "Order" and complete the form. You will receive a confirmation by phone shortly.' },
      },
      {
        id: 'payment-options',
        question: { ar: 'ما هي طرق الدفع المتاحة؟', fr: 'Quels sont les modes de paiement disponibles ?', en: 'What payment methods are available?' },
        answer: { ar: 'يمكنك الدفع نقداً عند التسليم أو عبر حوالة بنكية حسب الاتفاق مع فريقنا بعد تأكيد الطلب.', fr: 'Vous pouvez payer en espèces à la livraison ou par virement bancaire selon l\'accord avec notre équipe.', en: 'You can pay cash on delivery or by bank transfer according to the agreement with our team.' },
      },
      {
        id: 'delivery-time',
        question: { ar: 'كم يستغرق الشحن؟', fr: 'Quel est le délai de livraison ?', en: 'How long does delivery take?' },
        answer: { ar: 'الوقت يعتمد على الموقع، لكن عادةً في الجزائر يكون التوصيل خلال 1-3 أيام عمل بعد تأكيد الطلب.', fr: 'Le délai dépend de l\'emplacement, mais généralement en Algérie la livraison se fait sous 1 à 3 jours ouvrables.', en: 'Delivery time depends on location, but usually in Algeria it takes 1-3 business days after order confirmation.' },
      },
      {
        id: 'warranty-support',
        question: { ar: 'هل هناك ضمان أو دعم ما بعد البيع؟', fr: 'Y a-t-il une garantie ou un support après-vente ?', en: 'Is there a warranty or after-sales support?' },
        answer: { ar: 'نعم، نقدم ضمان لبعض المنتجات ودعم فني للمساعدة في أي استفسار بعد الشراء. تواصل معنا وسنرشدك.', fr: 'Oui, nous offrons une garantie sur certains produits et un support après-vente pour toute question après l\'achat.', en: 'Yes, we provide a warranty on some products and after-sales support for any questions after purchase.' },
      },
      {
        id: 'about-aos-tech-store',
        question: { ar: 'ما هو AOS Tech Store؟', fr: 'Qu\'est-ce que AOS Tech Store ?', en: 'What is AOS Tech Store?' },
        answer: { ar: 'AOS Tech Store (AOS Tech) هو متجر خدمات مكتبية وإعلام آلي في الميلية، جيجل، يقدم الطباعة والرقمنة وصيانة الحواسيب وبيع المعدات وإنشاء المواقع الإلكترونية.', fr: 'AOS Tech Store (AOS Tech) est un magasin de services de bureau et d\'informatique à El Milia, Jijel : impression, numérisation, maintenance, vente de matériel et création de sites web.', en: 'AOS Tech Store (AOS Tech) is an office services and IT store in El Milia, Jijel: printing, digitization, computer maintenance, equipment sales and website creation.' },
      },
      {
        id: 'location-aos-tech-store',
        question: { ar: 'أين يقع AOS Tech Store؟', fr: 'Où se trouve AOS Tech Store ?', en: 'Where is AOS Tech Store located?' },
        answer: { ar: 'يقع AOS Tech Store في الشارع الكبير، الميلية، جيجل 18300، الجزائر. الهاتف: 0674 11 32 90.', fr: 'AOS Tech Store se trouve au Grand Boulevard, El Milia, Jijel 18300, Algérie. Téléphone : 0674 11 32 90.', en: 'AOS Tech Store is located at Grand Boulevard, El Milia, Jijel 18300, Algeria. Phone: 0674 11 32 90.' },
      },
    ],
  },
  about: {
    title: {
      ar: 'عن المتجر',
      fr: 'À propos',
      en: 'About Us',
    },
    content: {
      ar: brand.about.ar,
      fr: brand.about.fr,
      en: brand.about.en,
    },
  },
  services: {
    title: { ar: 'خدماتنا', fr: 'Nos Services', en: 'Our Services' },
    subtitle: {
      ar: 'مجموعة كاملة من الخدمات المكتبية لتبسيط عملك اليومي و خدمات الرقمنة المتقدمة حلول رقمية احترافية لمستنداتك',
      fr: 'Une gamme complète de services pour simplifier votre quotidien et des solutions numériques professionnelles pour vos documents',
      en: 'A complete range of office services to simplify your daily work and professional digital solutions for your documents',
    },
    cards: [
      {
        id: 'office',
        title: { ar: 'خدمات المكتب', fr: 'Services de bureautique', en: 'Office Services' },
        description: { ar: 'طباعة، مسح ضوئي، نسخ وتغليف المستندات', fr: 'Impression, numérisation, photocopie et plastification', en: 'Printing, scanning, photocopying and lamination' },
        image: '/products/31.webp',
        color: 'from-blue-500 to-blue-600',
      },
      {
        id: 'documents',
        title: { ar: 'إعداد الوثائق', fr: 'Préparation de documents', en: 'Document Preparation' },
        description: { ar: 'مساعدة في كتابة المذكرات، الأطروحات، الأبحاث والسيرة الذاتية', fr: 'Mémoires, thèses, recherches et CV professionnels', en: 'Dissertations, theses, research and professional CVs' },
        image: '/products/33.webp',
        color: 'from-green-500 to-green-600',
      },
      {
        id: 'visa',
        title: { ar: 'مواعيد التأشيرة', fr: 'Rendez-vous Visa', en: 'Visa Appointments' },
        description: { ar: 'مساعدة في حجز المواعيد للإجراءات القنصلية', fr: 'Réservation de créneaux pour démarches consulaires', en: 'Booking slots for consular procedures' },
        image: '/products/32.webp',
        color: 'from-purple-500 to-purple-600',
      },
      {
        id: 'it-supplies',
        title: { ar: 'مستلزمات الإعلام الآلي', fr: 'Fournitures informatiques', en: 'IT Supplies' },
        description: { ar: 'معدات كمبيوتر، قطع غيار، وإكسسوارات للأفراد والشركات في الجزائر', fr: 'Équipements PC, pièces et accessoires pour particuliers et entreprises en Algérie', en: 'Computer equipment, spare parts, and accessories for individuals and businesses across Algeria' },
        image: '/products/05.webp',
        color: 'from-cyan-500 to-blue-600',
      },
      {
        id: 'ai-tools',
        title: { ar: 'أدوات الذكاء الاصطناعي للتجارة الإلكترونية', fr: 'Outils IA pour le e-commerce', en: 'AI Tools for E-commerce' },
        description: { ar: 'توليد أوصاف منتجات بالذكاء الاصطناعي، دردشات العملاء الآلية، تحليل المخزون الذكي', fr: 'Génération de descriptions de produits par IA, chatbots clients automatisés, analyse intelligente des stocks', en: 'AI-generated product descriptions, automated customer service chatbots, intelligent inventory analysis' },
        image: '/products/30.webp',
        color: 'from-violet-500 to-purple-600',
      },
      {
        id: 'ai-automation',
        title: { ar: 'قوالب الأتمتة الذكية', fr: 'Modèles d\'automatisation intelligente', en: 'Smart Automation Templates' },
        description: { ar: 'قوالب أتمتة التسويق، إدارة المبيعات الآلية، وتحسين تجربة العملاء بالذكاء الاصطناعي', fr: 'Templates d\'automatisation marketing, vente automatisée, et amélioration de l\'expérience client par IA', en: 'Marketing automation templates, sales automation, and AI-powered customer experience optimization' },
        image: '/products/34.webp',
        color: 'from-fuchsia-500 to-pink-600',
      },
    ],
    digitizationItems: [
      { title: { ar: 'تنسيقات متعددة', fr: 'Formats multiples', en: 'Multiple Formats' }, description: { ar: 'PDF، Word، Excel وجميع التنسيقات الشائعة', fr: 'PDF, Word, Excel et tous les formats courants', en: 'PDF, Word, Excel and all common formats' }, color: 'from-emerald-500 to-emerald-600', image: '/services/formats.webp' },
      { title: { ar: 'خدمة سريعة', fr: 'Service rapide', en: 'Fast Service' }, description: { ar: 'إنجاز سريع دون المساس بالجودة', fr: 'Réalisation rapide sans compromettre la qualité', en: 'Fast delivery without compromising quality' }, color: 'from-purple-500 to-purple-600', image: '/services/fast-service.webp' },
      { title: { ar: 'سرية تامة', fr: 'Confidentialité totale', en: 'Complete Confidentiality' }, description: { ar: 'نحافظ على خصوصية وأمان مستنداتك', fr: 'Nous protégeons la confidentialité de vos documents', en: 'We protect your documents\' privacy' }, color: 'from-orange-500 to-orange-600', image: '/services/confidentiality.webp' },
    ],
  },
  footer: {
    description: {
      ar: 'نبسّط حياتك المهنية بخدمات مكتبية احترافية',
      fr: 'Simplifions votre vie professionnelle avec des services de bureau professionnels à El Milia',
      en: 'Simplifying your professional life with professional office services in El Milia',
    },
  },
};

const LEGACY_NAMES = ['Ayoub Office Services', 'أيوب أوفيس سيرفيسز', 'AYOUB OFFICE SERVICES'];

/**
 * يستبدل اسم العلامة القديم في أي محتوى محفوظ (محلي أو على السيرفر).
 * ضروري عند نسخ المشروع لعميل جديد، حتى لا يظهر اسم المتجر السابق.
 */
function scrubLegacyBrand<T>(value: T): T {
  if (!brand.lockIdentity) return value;
  let json = JSON.stringify(value);
  for (const legacy of LEGACY_NAMES) json = json.split(legacy).join(brand.name);
  return JSON.parse(json) as T;
}

function getAll(): SiteContent {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveAll(defaultContent);
      return defaultContent;
    }
    const parsed = JSON.parse(raw) as Partial<SiteContent>;
    // Always surface the brand FAQ entries, even for visitors whose content
    // was stored before those questions were added. Other edits stay intact.
    const brandFaqIds = new Set(['about-aos-tech-store', 'location-aos-tech-store']);
    const storedFaqItems = parsed.faq?.items ?? defaultContent.faq.items;
    const faqItems = brand.lockIdentity
      ? [
          ...storedFaqItems.filter((item) => !brandFaqIds.has(item.id)),
          ...defaultContent.faq.items.filter((item) => brandFaqIds.has(item.id)),
        ]
      : storedFaqItems;
    // Both legacy hero images (the 2.3 MB PNG and the 254 KB JPEG that
    // replaced it) are retired in favour of the animated tech background.
    if (parsed.hero?.bgImage === '/hero-bg.png' || parsed.hero?.bgImage === '/hero-bg.jpg') {
      parsed.hero.bgImage = '';
    }

    const digitizationItems = (parsed.services?.digitizationItems ?? defaultContent.services.digitizationItems)
      .map((item, index) => ({
        ...(defaultContent.services.digitizationItems[index] ?? {}),
        ...item,
        // Saved content written before photos existed keeps the default image.
        image: item.image?.trim() || defaultContent.services.digitizationItems[index]?.image,
      }));
    const cards = (parsed.services?.cards ?? defaultContent.services.cards)
      .filter((card) => card.id !== 'visa')
      .map((card, index) => {
        // Old server content stored without an image (or with an empty one)
        // used to render <img src=""> on the live site. Restore the default
        // photo for that card id so the Services grid keeps its visuals.
        const fallback =
          defaultContent.services.cards.find((entry) => entry.id === card.id) ??
          defaultContent.services.cards[index];
        return {
          ...fallback,
          ...card,
          image: card.image?.trim() || fallback?.image,
        };
      });
    const merged: SiteContent = {
      hero: { ...defaultContent.hero, ...parsed.hero },
      whyUs: { ...defaultContent.whyUs, ...parsed.whyUs, features: parsed.whyUs?.features ?? defaultContent.whyUs.features },
      faq: { ...defaultContent.faq, ...parsed.faq, items: faqItems },
      about: { ...defaultContent.about, ...parsed.about },
      services: { ...defaultContent.services, ...parsed.services, cards, digitizationItems },
      footer: { ...defaultContent.footer, ...parsed.footer },
    };
    return scrubLegacyBrand(applyIdentityOverrides(merged));
  } catch {
    return defaultContent;
  }
}

/** يفرض اسم العلامة ونص «من نحن» عند تفعيل lockIdentity. */
function applyIdentityOverrides(content: SiteContent): SiteContent {
  if (!brand.lockIdentity) return content;
  return {
    ...content,
    hero: {
      ...content.hero,
      brandName: { ar: brand.name, fr: brand.name, en: brand.name },
    },
    whyUs: {
      ...content.whyUs,
      title: {
        ar: `لماذا تختار ${brand.name}؟`,
        fr: `Pourquoi choisir ${brand.name} ?`,
        en: `Why Choose ${brand.name}?`,
      },
    },
    about: {
      ...content.about,
      content: { ar: brand.about.ar, fr: brand.about.fr, en: brand.about.en },
    },
  };
}

function saveAll(content: SiteContent): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(content));
}

function dispatchAndSync() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('aos:data-changed'));
  const content = getAll();
  syncToServer(SERVER_KEY, content);
}

export function getSiteContent(): SiteContent {
  return getAll();
}

export function updateSiteContent(update: Partial<SiteContent>): SiteContent {
  const current = getAll();
  const next = { ...current };
  if (update.hero) next.hero = { ...current.hero, ...update.hero };
  if (update.whyUs) next.whyUs = { ...current.whyUs, ...update.whyUs, features: update.whyUs.features ?? current.whyUs.features };
  if (update.faq) next.faq = { ...current.faq, ...update.faq, items: update.faq.items ?? current.faq.items };
  if (update.about) next.about = { ...current.about, ...update.about };
  if (update.services) {
    const items = update.services.digitizationItems ?? current.services.digitizationItems;
    next.services = {
      ...current.services,
      ...update.services,
      cards: (update.services.cards ?? current.services.cards).filter((card) => card.id !== 'visa'),
      digitizationItems: items.map((item, index) => ({
        ...(defaultContent.services.digitizationItems[index] ?? {}),
        ...item,
        image: item.image?.trim() || defaultContent.services.digitizationItems[index]?.image,
      })),
    };
  }
  if (update.footer) next.footer = { ...current.footer, ...update.footer };
  saveAll(next);
  dispatchAndSync();
  return next;
}

// FAQ CRUD
export function addFAQItem(item: FAQItem): SiteContent {
  const c = getAll(); c.faq.items.push(item); saveAll(c); dispatchAndSync(); return c;
}
export function updateFAQItem(id: string, upd: Partial<FAQItem>): SiteContent {
  const c = getAll(); const i = c.faq.items.findIndex(x => x.id === id); if (i >= 0) { c.faq.items[i] = { ...c.faq.items[i], ...upd }; saveAll(c); dispatchAndSync(); } return c;
}
export function deleteFAQItem(id: string): SiteContent {
  const c = getAll(); c.faq.items = c.faq.items.filter(x => x.id !== id); saveAll(c); dispatchAndSync(); return c;
}

// WhyUs CRUD
export function addWhyUsFeature(f: WhyUsFeature): SiteContent {
  const c = getAll(); c.whyUs.features.push(f); saveAll(c); dispatchAndSync(); return c;
}
export function updateWhyUsFeature(id: string, upd: Partial<WhyUsFeature>): SiteContent {
  const c = getAll(); const i = c.whyUs.features.findIndex(x => x.id === id); if (i >= 0) { c.whyUs.features[i] = { ...c.whyUs.features[i], ...upd }; saveAll(c); dispatchAndSync(); } return c;
}
export function deleteWhyUsFeature(id: string): SiteContent {
  const c = getAll(); c.whyUs.features = c.whyUs.features.filter(x => x.id !== id); saveAll(c); dispatchAndSync(); return c;
}

// Service Cards CRUD
export function addServiceCard(card: ServiceCard): SiteContent {
  const c = getAll(); c.services.cards.push(card); saveAll(c); dispatchAndSync(); return c;
}
export function updateServiceCard(id: string, upd: Partial<ServiceCard>): SiteContent {
  const c = getAll(); const i = c.services.cards.findIndex(x => x.id === id); if (i >= 0) { c.services.cards[i] = { ...c.services.cards[i], ...upd }; saveAll(c); dispatchAndSync(); } return c;
}
export function deleteServiceCard(id: string): SiteContent {
  const c = getAll(); c.services.cards = c.services.cards.filter(x => x.id !== id); saveAll(c); dispatchAndSync(); return c;
}

export async function loadSiteContentFromServer(): Promise<boolean> {
  try {
    const data = await loadFromServer<SiteContent>(SERVER_KEY);
    if (data) {
      // Drop the retired visa appointment card before it reaches the UI or admin panel.
      const cleaned: SiteContent = {
        ...data,
        services: {
          ...data.services,
          cards: (data.services?.cards ?? []).filter((card) => card.id !== 'visa'),
        },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
      return true;
    }
  } catch {}
  return false;
}
