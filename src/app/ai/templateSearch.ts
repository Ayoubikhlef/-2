/**
 * Deterministic template search for the public assistant.
 *
 * The catalog stores 500+ templates across business niches (Arabic, French and
 * English copy). A visitor asking "قوالب لصيدلية" or "modèle boulangerie"
 * expects every matching template, not a single fuzzy hit, so this module
 * normalizes the query, expands niche synonyms and scores the full catalog.
 */

import {
  CATEGORY_LABELS,
  displayCategory,
  isThreeDTemplate,
  type DisplayCategory,
} from '../components/site-factory/templateCategories';
import type { FactoryTemplate, Localized } from '../components/site-factory/factoryUtils';

export type Lang = 'ar' | 'fr' | 'en';

export interface TemplateMatch {
  slug: string;
  name: string;
  description: string;
  category: string;
  categoryLabel: string;
  is3d: boolean;
  previewUrl: string;
  useUrl: string;
}

export interface TemplateSearchResult {
  matches: TemplateMatch[];
  /** Total matches before any display cap. */
  total: number;
  /** True when the visitor only used a generic word (قالب، template...). */
  generic: boolean;
}

export interface TemplateSearchOptions {
  /** Display cap. Pharmacy/bakery style queries stay far below this. */
  limit?: number;
}

interface NicheConcept {
  id: string;
  /** Words that trigger this concept in the visitor's message. */
  keywords: string[];
  /** Extra terms looked up in the template catalog. */
  terms: string[];
  /** Catalog category keys that belong to this niche. */
  categories?: string[];
  /** Group shared with a more specific concept (medical, beauty, property). */
  group?: string;
  /** A specific concept (dentist) replaces the broad group (clinic). */
  specific?: boolean;
}

const DEFAULT_LIMIT = 30;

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

const keywordCache = new Map<string, string>();

function normalizedKeyword(keyword: string): string {
  const cached = keywordCache.get(keyword);
  if (cached !== undefined) return cached;
  const value = normalizeText(keyword);
  keywordCache.set(keyword, value);
  return value;
}

/**
 * Arabic keywords are matched as normalized substrings (they carry attached
 * prefixes such as لـ/بـ/ال). Latin keywords require word boundaries so that
 * "print" does not match "printer" and "car" does not match "cart".
 */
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

const TEMPLATE_INTENT_WORDS = [
  'قالب',
  'قوالب',
  'ثيم',
  'ثيمات',
  'صفحه هبوط',
  'قوالب جاهزه',
  'template',
  'templates',
  'theme',
  'themes',
  'modele',
  'modeles',
  'maquette',
  'maquettes',
];

const SITE_CREATION_WORDS = [
  'موقع',
  'مواقع',
  'موقع الكتروني',
  'صفحه',
  'ويب',
  'site',
  'sites',
  'website',
  'websites',
  'web',
];

const QUERY_STOP_WORDS = [
  'قالب', 'قوالب', 'ثيم', 'ثيمات', 'اريد', 'أريد', 'ابحث', 'عن', 'لي', 'ل', 'لـ',
  'في', 'من', 'الى', 'إلى', 'على', 'مع', 'هل', 'عندكم', 'عندك', 'ممكن', 'جاهز',
  'جاهزه', 'افضل', 'أفضل', 'احسن', 'شي', 'شيء', 'هناك', 'هوا', 'موجود',
  'لدي', 'لديكم', 'موقع', 'مواقع', 'ويب', 'صفحه', 'هبوط', 'template', 'templates',
  'theme', 'themes', 'modele', 'modeles', 'maquette', 'maquettes',
  'show', 'me', 'need', 'want', 'for', 'a', 'an', 'the', 'of', 'with', 'have',
  'any', 'some', 'please', 'un', 'une', 'des', 'de', 'du', 'pour', 'avec', 'sur',
  'les', 'le', 'la', 'en', 'et', 'ou', 'site', 'web', 'landing', 'page', 'business',
  'commerce', 'store',
];

const NICHE_CONCEPTS: NicheConcept[] = [
  {
    id: 'pharmacy',
    keywords: ['صيدليه', 'صيدليات', 'صيدلي', 'دواء', 'ادويه', 'pharmacie', 'pharmacy', 'pharmacies', 'drugstore'],
    terms: ['pharmacy', 'pharmacie', 'صيدلي', 'صيدليه'],
    categories: ['pharmacy'],
  },
  {
    id: 'bakery',
    keywords: ['مخبزه', 'مخبز', 'مخابز', 'خباز', 'خبازه', 'خبز', 'حلويات', 'حلاوه', 'معجنات', 'كرواسون', 'كيك', 'patisserie', 'boulangerie', 'bakery', 'bakeries', 'pastry', 'pastries', 'croissant', 'cake', 'patisseries'],
    terms: ['bakery', 'boulangerie', 'patisserie', 'pastry', 'مخبز', 'مخبزه', 'حلويات', 'croissant', 'cake'],
    categories: ['bakery'],
  },
  {
    id: 'cafe',
    keywords: ['مقهي', 'كافيه', 'قهوه', 'شاي', 'cafe', 'coffee', 'cafeteria', 'tea house', 'salon de the'],
    terms: ['cafe', 'coffee', 'tea house', 'salon de the', 'cui coffee', 'cui tea house', 'oat ember', 'coffee cafe', 'bistro'],
  },
  {
    id: 'restaurant',
    keywords: ['مطعم', 'مطاعم', 'ماكولات', 'مأكولات', 'اكل', 'طعام', 'وجبات', 'بيتزا', 'برغر', 'برجر', 'مشاوي', 'restaurant', 'restaurants', 'bistro', 'food', 'pizzeria', 'pizza', 'burger', 'menu', 'cuisine'],
    terms: ['restaurant', 'bistro', 'food', 'pizzeria', 'pizza', 'burger'],
    categories: ['restaurant', 'bistro', 'food'],
  },
  {
    id: 'medical',
    group: 'medical',
    keywords: ['عياده', 'عيادات', 'طبيب', 'اطباء', 'دكتور', 'دكاتره', 'صحه', 'طبي', 'طبيه', 'clinic', 'clinique', 'medical', 'medecin', 'doctor', 'health', 'sante', 'cabinet'],
    terms: ['clinic', 'clinique', 'medical', 'medecin', 'doctor', 'health', 'sante', 'عياده', 'طبيب', 'طبي'],
    categories: ['medical', 'clinic'],
  },
  {
    id: 'dental',
    group: 'medical',
    specific: true,
    keywords: ['اسنان', 'سن', 'dental', 'dentist', 'dentiste', 'orthodontie', 'orthodontics'],
    terms: ['dental', 'dentist', 'dentiste', 'cui dentist', 'dental center', 'اسنان'],
  },
  {
    id: 'veterinary',
    group: 'medical',
    specific: true,
    keywords: ['بيطري', 'بيطريه', 'vet', 'veterinaire', 'veterinary', 'animal', 'حيوانات'],
    terms: ['vet', 'veterinaire', 'veterinary', 'cui vet', 'بيطري', 'بيطريه'],
  },
  {
    id: 'mental-health',
    group: 'medical',
    specific: true,
    keywords: ['نفسي', 'نفسيه', 'mental', 'psych', 'psychologue', 'psy', 'therapie', 'علاج نفسي'],
    terms: ['mental', 'psych', 'mental health', 'نفسي', 'نفسيه'],
  },
  {
    id: 'hospital',
    group: 'medical',
    specific: true,
    keywords: ['مستشفي', 'مستشفيات', 'hospital', 'hopital', 'clinique privee', 'cardio', 'قلب'],
    terms: ['hospital', 'hopital', 'nabd', 'مستشفي'],
  },
  {
    id: 'beauty',
    group: 'beauty',
    keywords: ['تجميل', 'عنايه', 'جمال', 'beaute', 'beauty', 'cosmetique', 'cosmetics', 'spa', 'skincare', 'صالون', 'salon'],
    terms: ['beauty', 'spa', 'skincare', 'cosmetique', 'تجميل', 'عنايه', 'صالون', 'cui skincare', 'cui spa', 'cui barber', 'harlow'],
    categories: ['beauty'],
  },
  {
    id: 'barber',
    group: 'beauty',
    specific: true,
    keywords: ['حلاق', 'حلاقه', 'barber', 'barbershop', 'coiffure', 'coiffeur', 'hairdresser'],
    terms: ['barber', 'barbershop', 'coiffure', 'coiffeur', 'حلاق', 'حلاقه', 'harlow', 'cui barber'],
  },
  {
    id: 'fashion',
    keywords: ['ازياء', 'ملابس', 'موضه', 'خياط', 'خياطه', 'بوتيك', 'فستان', 'قفطان', 'fashion', 'clothing', 'clothes', 'boutique', 'tailor', 'mode', 'vetements', 'couture', 'abaya', 'dress'],
    terms: ['fashion', 'clothing', 'boutique', 'tailor', 'couture', 'mode', 'vetements', 'ازياء', 'ملابس', 'خياط', 'بوتيك', 'vestra', 'maison verrel', 'perle dress', 'atelia', 'fashion boutique', 'cui tailor', 'cui fashion'],
  },
  {
    id: 'jewelry',
    keywords: ['مجوهرات', 'ذهب', 'فضه', 'ساعات', 'jewelry', 'bijoux', 'bijouterie', 'montres', 'watches', 'watch'],
    terms: ['jewelry', 'bijoux', 'bijouterie', 'watch', 'montre', 'مجوهرات', 'cui watch repair', 'jewelry showroom'],
  },
  {
    id: 'grocery',
    keywords: ['بقاله', 'سوبرماركت', 'مواد غذائيه', 'grocery', 'supermarket', 'epicerie', 'alimentation', 'superette'],
    terms: ['grocery', 'epicerie', 'supermarket', 'cui grocer', 'بقاله'],
  },
  {
    id: 'books',
    keywords: ['كتب', 'مكتبه', 'قرطاسيه', 'كتاب', 'books', 'bookshop', 'bookstore', 'librairie', 'papeterie', 'stationery'],
    terms: ['bookshop', 'bookstore', 'books', 'librairie', 'stationery', 'papeterie', 'cui bookshop', 'cui stationer', 'ebook'],
  },
  {
    id: 'flowers',
    keywords: ['زهور', 'ورد', 'باقات ورد', 'fleuriste', 'flowers', 'florist', 'flower', 'bouquet'],
    terms: ['florist', 'flowers', 'fleuriste', 'زهور', 'ورد'],
  },
  {
    id: 'furniture',
    keywords: ['اثاث', 'موبيليا', 'meubles', 'furniture', 'mobilier', 'meuble'],
    terms: ['furniture', 'mobilier', 'meuble', 'cui furniture', 'اثاث'],
  },
  {
    id: 'plants-crafts',
    keywords: ['نباتات', 'زرع', 'فخار', 'خزف', 'حرف يدويه', 'صناعه تقليديه', 'plants', 'pottery', 'ceramique', 'ceramic', 'artisanat', 'handicraft', 'crafts', 'craft'],
    terms: ['plant', 'pottery', 'ceramic', 'craft', 'cui plant shop', 'cui pottery studio', 'handcrafts'],
  },
  {
    id: 'electronics-store',
    keywords: ['الكترونيات', 'اجهزه', 'هاتف', 'هواتف', 'حاسوب', 'اعلام الي', 'informatique', 'electronics', 'electronic', 'computer', 'phones'],
    terms: ['electronics', 'informatique', 'الكترونيات', 'templatemo 559', 'templatemo 571', 'templatemo 428', 'sabq', 'aero drift', 'aperture row'],
    categories: ['electronics'],
  },
  {
    id: 'store',
    keywords: ['متجر', 'محل', 'تجاره', 'تجزئه', 'store', 'shop', 'magasin', 'commerce', 'retail', 'ecommerce', 'e commerce'],
    terms: ['store', 'shop', 'boutique', 'commerce', 'ecommerce', 'متجر', 'محل', 'online store'],
    categories: ['store', 'ecommerce'],
  },
  {
    id: 'education',
    keywords: ['تعليم', 'مدرسه', 'روضه', 'اطفال', 'جامعه', 'تكوين', 'دوره', 'دورات', 'لغه', 'لغات', 'تعلم', 'education', 'school', 'ecole', 'kindergarten', 'course', 'courses', 'formation', 'language', 'tutoring', 'universite', 'music school'],
    terms: ['education', 'school', 'ecole', 'kindergarten', 'course', 'courses', 'formation', 'language', 'tutoring', 'تعليم', 'مدرسه', 'روضه', 'لغه'],
    categories: ['education'],
  },
  {
    id: 'fitness',
    keywords: ['رياضه', 'رياضي', 'جيم', 'لياقه', 'يوغا', 'رقص', 'سباحه', 'تسلق', 'gym', 'fitness', 'sport', 'yoga', 'dance', 'swimming', 'climbing', 'musculation', 'piscine'],
    terms: ['gym', 'fitness', 'yoga', 'dance', 'swim', 'climbing', 'sport', 'رياضه', 'جيم', 'يوغا'],
  },
  {
    id: 'automotive',
    keywords: ['سياره', 'سيارات', 'ميكانيك', 'غسيل سيارات', 'اطارات', 'كراء السيارات', 'automobile', 'automotive', 'voiture', 'voitures', 'car', 'cars', 'garage', 'tire', 'tuning', 'car wash', 'car rental', 'location voiture'],
    terms: ['automotive', 'auto', 'car', 'garage', 'voiture', 'tire', 'tuning', 'wash', 'rental', 'سياره', 'سيارات', 'اطارات', 'showroom', 'carrental'],
    categories: ['automotive', 'carrental', 'showroom'],
  },
  {
    id: 'insurance',
    keywords: ['تامين', 'assurance', 'insurance', 'assureur'],
    terms: ['insurance', 'assurance', 'assureur'],
  },
  {
    id: 'hotel-travel',
    group: 'property',
    keywords: ['فندق', 'فنادق', 'سياحه', 'سفر', 'رحله', 'مخيم', 'قطار', 'hotel', 'hotels', 'travel', 'tourism', 'voyage', 'camping', 'campsite', 'train', 'resort', 'airbnb', 'tourisme'],
    terms: ['hotel', 'travel', 'tourism', 'voyage', 'camping', 'train', 'resort', 'airbnb', 'فندق', 'سياحه', 'سفر', 'cui hotel', 'cui campsite', 'cui night train', 'cui travel', 'travel tourism', 'hotel resort', 'krung travel', 'aeris'],
    categories: ['hotel', 'travel'],
  },
  {
    id: 'realestate',
    group: 'property',
    specific: true,
    keywords: ['عقار', 'عقارات', 'عقاري', 'شقق', 'فيلا', 'immobilier', 'realestate', 'real estate', 'property', 'villa', 'apartment', 'appartement'],
    terms: ['realestate', 'real estate', 'immobilier', 'property', 'villa', 'عقار', 'عقارات', 'فيلا', 'cui realestate', 'harborlux', 'halden', 'villa agency'],
  },
  {
    id: 'law',
    keywords: ['محامي', 'محاماه', 'قانون', 'قانوني', 'lawyer', 'avocat', 'law', 'juridique'],
    terms: ['lawyer', 'law', 'avocat', 'juridique', 'محامي', 'قانون', 'cui law'],
  },
  {
    id: 'finance-accounting',
    keywords: ['محاسبه', 'محاسب', 'ماليه', 'مالي', 'بنك', 'finance', 'financial', 'accounting', 'comptabilite', 'fiscal', 'banque', 'bank', 'fintech'],
    terms: ['accounting', 'comptabilite', 'finance', 'financial', 'bank', 'banque', 'fintech', 'محاسبه', 'ماليه', 'accounting office', 'financial advisor', 'finlo', 'cui fintech'],
  },
  {
    id: 'agency',
    keywords: ['وكاله', 'وكالات', 'تسويق', 'اعلانات', 'agency', 'agence', 'marketing', 'seo', 'publicite', 'advertising', 'digital marketing'],
    terms: ['agency', 'agence', 'marketing', 'seo', 'publicite', 'وكاله', 'تسويق', 'startbootstrap agency', 'shionhouse', 'callie', 'templatemo 572', 'fivefold', 'slhtte'],
    categories: ['agency'],
  },
  {
    id: 'creative',
    keywords: ['بورتفوليو', 'اعمال', 'مصمم', 'تصميم', 'جرافيك', 'مصور', 'تصوير', 'فيديو', 'مونتاج', 'portfolio', 'design', 'designer', 'graphic', 'photography', 'photographer', 'photo', 'video', 'creative', 'creation', 'artiste'],
    terms: ['portfolio', 'design', 'graphic', 'photography', 'photo', 'video', 'creative', 'cinema', 'museum', 'gallery', 'مصمم', 'تصوير', 'فيديو', 'بورتفوليو'],
  },
  {
    id: 'services',
    keywords: ['سباك', 'سباكه', 'كهربائي', 'كهرباء', 'تنظيف', 'نظافه', 'نقل اثاث', 'مكافحه', 'حشرات', 'بستنه', 'حدائق', 'تصليح', 'ترجمه', 'توصيل', 'خدمات منزليه', 'plumber', 'plumbing', 'electrician', 'electricite', 'cleaning', 'nettoyage', 'moving', 'demenagement', 'pest', 'landscaping', 'jardin', 'repair', 'translation', 'traduction', 'delivery', 'livraison', 'bike workshop', 'watch repair'],
    terms: ['plumbing', 'electrician', 'cleaning', 'moving', 'pest', 'landscaping', 'repair', 'translation', 'traduction', 'delivery', 'livraison', 'سباك', 'كهربائي', 'تنظيف', 'نقل', 'ترجمه', 'توصيل', 'cui plumber', 'cui cleaning', 'cui bike workshop', 'cui watch repair'],
  },
  {
    id: 'events',
    keywords: ['زفاف', 'عرس', 'اعراس', 'حفلات', 'مناسبات', 'مهرجان', 'wedding', 'mariage', 'events', 'event', 'festival', 'fete'],
    terms: ['wedding', 'mariage', 'events', 'event', 'festival', 'fete', 'زفاف', 'حفلات', 'مناسبات', 'cui festival', 'voltrix'],
  },
  {
    id: 'nonprofit',
    keywords: ['جمعيه', 'خيريه', 'تبرع', 'تبرعات', 'nonprofit', 'charity', 'association', 'ong', 'donation', 'don'],
    terms: ['nonprofit', 'charity', 'association', 'donation', 'cui charity', 'جمعيه', 'خيريه', 'تبرع'],
  },
  {
    id: 'construction',
    keywords: ['بناء', 'مقاولات', 'مقاول', 'هندسه', 'معماري', 'construction', 'architecture', 'architecte', 'architect', 'btp', 'batiment'],
    terms: ['construction', 'architecture', 'architecte', 'architect', 'btp', 'batiment', 'بناء', 'مقاولات', 'هندسه', 'cui architect', 'mexant'],
  },
  {
    id: 'agriculture',
    keywords: ['فلاحه', 'زراعه', 'مزرعه', 'agriculture', 'farming', 'ferme', 'agri'],
    terms: ['agriculture', 'farming', 'ferme', 'زراعه', 'فلاحه'],
  },
  {
    id: 'saas',
    keywords: ['saas', 'تطبيق', 'تطبيقات', 'برمجيات', 'برمجه', 'تقني', 'تكنولوجيا', 'startup', 'logiciel', 'software', 'app', 'application', 'tech', 'cloud'],
    terms: ['saas', 'software', 'app', 'startup', 'tech', 'cloud', 'fintech', 'devtool', 'تطبيق', 'برمجه', 'تقني'],
  },
  {
    id: 'ai',
    keywords: ['ذكاء اصطناعي', 'شات بوت', 'chatbot', 'ai', 'intelligence artificielle', 'artificial intelligence'],
    terms: ['ai', 'chatbot', 'intelligence artificielle', 'cui ai', 'velia', 'bloom ai', 'nexova', 'nova'],
  },
  {
    id: 'company',
    keywords: ['شركه', 'مؤسسه', 'شركات', 'company', 'entreprise', 'corporate', 'logistics', 'logistique'],
    terms: ['company', 'entreprise', 'corporate', 'logistics', 'logistique', 'شركه', 'مؤسسه', 'cui logistics', 'mexant', 'leadership event', 'tiya golf'],
  },
  {
    id: 'dashboard',
    keywords: ['لوحه تحكم', 'لوحات تحكم', 'داشبورد', 'dashboard', 'tableau de bord', 'admin panel'],
    terms: ['dashboard', 'dash', 'tableau de bord'],
  },
  {
    id: 'pricing',
    keywords: ['تسعير', 'جدول اسعار', 'خطط', 'pricing', 'tarifs', 'plans', 'tarif'],
    terms: ['pricing', 'tarif', 'plan'],
  },
  {
    id: 'game',
    keywords: ['لعبه', 'العاب', 'game', 'games', 'jeu', 'jeux', 'gaming'],
    terms: ['game', 'jeu'],
  },
  {
    id: 'hero',
    keywords: ['هيرو', 'واجهه', 'hero', 'heroes', 'banner'],
    terms: ['hero'],
  },
  {
    id: 'section',
    keywords: ['اقسام', 'مكونات', 'section', 'sections', 'composants', 'component'],
    terms: ['section'],
  },
  {
    id: 'landing',
    keywords: ['صفحه هبوط', 'صفحات هبوط', 'landing', 'landing page', 'landing pages'],
    terms: [],
  },
  {
    id: '3d',
    keywords: ['3d', 'ثلاثي الابعاد', 'ثلاثيه الابعاد', 'three d', 'three js', 'webgl'],
    terms: [],
  },
  {
    id: 'portfolio',
    keywords: ['بورتفوليو', 'معرض اعمال', 'portfolio', 'portefeuille', 'personal', 'شخصي'],
    terms: ['portfolio', 'personal', 'mohbuild', 'mercury', 'jack 3d', 'photolook'],
  },
  {
    id: 'electronics',
    keywords: ['الكترونيات', 'electronics', 'electronic'],
    terms: ['electronics', 'الكترونيات'],
  },
];

function stripArabicPrefix(token: string): string {
  return token.replace(/^(ل|ب|و|ف|ع)/, '');
}

function collectTerms(normalizedMessage: string): string[] {
  const tokens = normalizedMessage.split(' ').filter((token) => token.length >= 3);
  const stopSet = new Set(QUERY_STOP_WORDS.map(normalizeText));
  const filtered = tokens.filter((token) => !stopSet.has(token));
  return [...new Set(filtered.map(stripArabicPrefix))];
}

export function hasTemplateIntent(message: string): boolean {
  const norm = normalizeText(message);
  if (!norm) return false;
  if (TEMPLATE_INTENT_WORDS.some((word) => hasKeyword(norm, word))) return true;
  if (!SITE_CREATION_WORDS.some((word) => hasKeyword(norm, word))) return false;
  // "أريد موقعاً لمخبزة" is a template request as long as a niche is detected.
  return NICHE_CONCEPTS.some((concept) => concept.keywords.some((keyword) => hasKeyword(norm, keyword)));
}

/* -------------------------------------------------------------------- search */

function pickLocalized(value: Localized | undefined, lang: Lang): string {
  if (!value) return '';
  return value[lang] || value.fr || value.ar || value.en || '';
}

export function searchTemplates(
  message: string,
  lang: Lang,
  templates: FactoryTemplate[],
  options: TemplateSearchOptions = {},
): TemplateSearchResult {
  const limit = options.limit ?? DEFAULT_LIMIT;
  const norm = normalizeText(message);
  const active = templates.filter((template) => template.isActive !== false);

  const matchedConcepts = NICHE_CONCEPTS.filter((concept) => concept.keywords.some((keyword) => hasKeyword(norm, keyword)));

  // A precise concept (dentist) replaces the broad one (clinic) in its group.
  const preciseGroups = new Set(
    matchedConcepts.filter((concept) => concept.specific && concept.group).map((concept) => concept.group!),
  );
  const concepts = matchedConcepts.filter(
    (concept) => !(concept.group && !concept.specific && preciseGroups.has(concept.group!)),
  );

  const want3d = concepts.some((concept) => concept.id === '3d');
  const otherConcepts = concepts.filter((concept) => concept.id !== '3d');

  const terms = new Set<string>();
  for (const concept of otherConcepts) {
    for (const term of concept.terms) terms.add(normalizeText(term));
    for (const category of concept.categories || []) terms.add(normalizeText(category));
  }
  for (const token of collectTerms(norm)) terms.add(token);

  const generic = otherConcepts.length === 0 && !want3d && terms.size === 0;

  const bucketLabels = (bucket: DisplayCategory) =>
    Object.values(CATEGORY_LABELS[bucket])
      .map(normalizeText)
      .join(' ');

  const scored = active.map((template, index) => {
    const bucket = displayCategory(template.category, template.slug);
    const nameHaystack = normalizeText(
      `${template.nameAr} ${template.nameFr} ${template.nameEn} ${template.slug.replace(/-/g, ' ')}`,
    );
    const haystack = normalizeText(
      [
        template.slug,
        template.category,
        template.nameAr,
        template.nameFr,
        template.nameEn,
        template.descAr,
        template.descFr,
        template.descEn,
        bucket,
        bucketLabels(bucket),
      ].join(' '),
    );
    let score = 0;
    for (const term of terms) {
      if (!term) continue;
      if (normalizeText(template.category) === term || normalizeText(template.slug.replace(/-/g, ' ')) === term) {
        score += 6;
        continue;
      }
      if (hasKeyword(nameHaystack, term)) {
        score += 3;
        continue;
      }
      if (haystack.includes(term)) {
        score += 1;
        continue;
      }
    }
    return { template, index, score, bucket };
  });

  // When a niche concept was detected, restrict results to the niche
  // categories (plus templates whose slug/name match a niche term).
  let candidates = scored.filter((entry) => entry.score > 0);
  if (matchedConcepts.length > 0) {
    const categorySet = new Set<string>();
    for (const concept of matchedConcepts) {
      for (const category of concept.categories || []) categorySet.add(normalizeText(category));
    }
    if (categorySet.size > 0) {
      candidates = candidates.filter((entry) => {
        if (categorySet.has(normalizeText(entry.template.category))) return true;
        const slugHay = normalizeText(entry.template.slug.replace(/-/g, ' '));
        return [...terms].some((term) => hasKeyword(slugHay, term));
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score || a.index - b.index);

  const total = candidates.length;
  const matches: TemplateMatch[] = candidates.slice(0, limit).map(({ template, bucket }) => ({
    slug: template.slug,
    name:
      (lang === 'ar' ? template.nameAr : lang === 'fr' ? template.nameFr : template.nameEn) ||
      template.nameEn ||
      template.slug,
    description:
      (lang === 'ar' ? template.descAr : lang === 'fr' ? template.descFr : template.descEn) ||
      template.descEn ||
      '',
    category: template.category,
    categoryLabel: pickLocalized(CATEGORY_LABELS[bucket], lang),
    is3d: isThreeDTemplate(template.slug),
    previewUrl: `/templates/${template.slug}/`,
    useUrl: `/create-website?template=${encodeURIComponent(template.slug)}`,
  }));

  return { matches, total, generic };
}

export function templateCategoriesSummary(
  templates: FactoryTemplate[],
  lang: Lang,
): Array<{ key: DisplayCategory; label: string; count: number }> {
  const active = templates.filter((template) => template.isActive !== false);
  return (Object.keys(CATEGORY_LABELS) as DisplayCategory[]).map((key) => ({
    key,
    label: pickLocalized(CATEGORY_LABELS[key], lang),
    count: active.filter((template) => displayCategory(template.category, template.slug) === key).length,
  }));
}
