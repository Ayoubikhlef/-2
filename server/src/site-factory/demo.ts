/**
 * Live template previews.
 *
 * Renders a real, fully-designed demo site for every template straight from
 * the same renderer used for published sites, so visitors can open a template
 * and browse its actual content (hero, services, products, gallery, contact)
 * before filling the request form.
 *
 * Nothing here touches the database: demo data is in-memory and the rendered
 * files are cached per locale. Photography comes from the verified Unsplash
 * library in ./images.
 */

import { TEMPLATES, type Lang } from './defaults';
import { CUI_TEMPLATES } from './cuiTemplates';
import { photo, photoId, photos, PHOTOS, type PhotoGroup } from './images';
import { renderSite, resolveLayout } from './render';
import { renderStaticDemo, hasStaticDemo } from './render/static-demo';
import type { RenderConfig, RenderedSite, RenderProduct, RenderService, RenderTeamMember, RentalSpecs } from './render/types';

interface DemoSeed {
  name: string;
  tagline: string;
  description: string;
  category: string;
  hours: string;
  cover: string;
  gallery: string[];
  services: RenderService[];
  products?: RenderProduct[];
  team?: RenderTeamMember[];
}

const OWNER = {
  phone: '0674113290',
  whatsapp: '213674113290',
  email: 'ayoub.office.services@gmail.com',
  address: 'شارع الاستقلال، وسط المدينة',
  city: 'الميلية، جيجل',
};

/** [name, price, category, description, optional image override] */
type ProductSeed = [string, number, string, string, string?];

/* ------------------------------------------------------------------ *
 * Per-template photo uniqueness.
 *
 * The demo seeds historically shared entire photo sets across many slugs
 * (e.g. 14 slugs reused the same cover). The following helpers give every
 * template a unique cover and distinct interior photos, using only the
 * already-verified Unsplash ids in ./images (no new network dependencies).
 * ------------------------------------------------------------------ */
const CATEGORY_GROUPS: Record<string, PhotoGroup[]> = {
  store: ['tech'],
  boutique: ['fashion', 'beauty'],
  fashion: ['fashion'],
  electronics: ['tech'],
  digital: ['design', 'tech'],
  agriculture: ['agriculture'],
  restaurant: ['food'],
  food: ['food'],
  bakery: ['bakery', 'food'],
  bistro: ['food'],
  medical: ['medical', 'clinic'],
  pharmacy: ['pharmacy'],
  clinic: ['clinic', 'medical'],
  company: ['office', 'construction'],
  card: ['person', 'office'],
  lawyer: ['law', 'office'],
  construction: ['construction', 'office'],
  saas: ['tech', 'design'],
  nonprofit: ['charity'],
  showroom: ['car'],
  automotive: ['car'],
  carrental: ['car'],
  realestate: ['estate'],
  travel: ['travel'],
  hotel: ['hotel'],
  education: ['education'],
  fitness: ['fitness'],
  gym: ['fitness'],
  portfolio: ['photo', 'design'],
  landing: ['design', 'photo'],
  visual: ['photo', 'design'],
  agency: ['design', 'photo'],
  photography: ['photo', 'design'],
  beauty: ['beauty'],
  wedding: ['wedding'],
  cleaning: ['estate', 'office'],
  service: ['construction', 'office'],
  events: ['events'],
  person: ['person'],
  default: ['photo', 'design'],
};

/**
 * Per-slug correction for templates whose catalog category is a layout family
 * (e.g. plumbing and pest control both live under "service") but whose photos
 * must show their actual trade. Photos stay inside the verified library.
 */
const SLUG_GROUPS: Record<string, PhotoGroup[]> = {
  cleaning: ['estate', 'office'],
  'cleaning-service': ['office'],
  'plumbing-service': ['construction', 'office'],
  'electrician-service': ['construction', 'office'],
  'pest-control': ['estate'],
  'moving-service': ['office', 'estate'],
  landscaping: ['estate', 'agriculture'],
  'translation-company': ['law', 'office'],
  'accounting-office': ['law', 'office'],
  'financial-advisor': ['law', 'office'],
  'insurance-company': ['office', 'person'],
  'ecommerce-dz': ['tech', 'office'],
  'web-development': ['tech', 'design'],
  'content-writer': ['design', 'office'],
  'gradient-corporate': ['office', 'tech'],
  'digital-products': ['design', 'tech'],
  'video-production': ['photo', 'events'],
  'photography-studio': ['photo', 'design'],
  'digital-marketing': ['design', 'office'],
  'seo-services': ['design', 'office'],
  'graphic-design': ['design', 'photo'],
  handcrafts: ['estate', 'design'],
  'elegant-portfolio': ['estate', 'office'],
  'jewelry-showroom': ['fashion'],
  company: ['construction', 'office'],
};

function slugHash(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return h;
}

function groupIds(group: PhotoGroup): readonly string[] {
  return PHOTOS[group] as readonly string[];
}

function groupOfPhotoUrl(url: string | null | undefined): PhotoGroup | null {
  if (!url) return null;
  const id = /photo-([^?]+)/.exec(url)?.[1];
  if (!id) return null;
  for (const group of Object.keys(PHOTOS) as PhotoGroup[]) {
    if (groupIds(group).includes(id)) return group;
  }
  return null;
}

/** True for photography bundled with the project (e.g. /showroom/*.jpg). */
function isProjectPhoto(url: string | null | undefined): boolean {
  return !!url && !url.includes('photo-') && !groupOfPhotoUrl(url);
}

/**
 * Demo pages are also rendered by the API server, which does not host the
 * storefront's public folder, so project assets become absolute URLs.
 */
const DEMO_ASSET_BASE = (process.env.PUBLIC_SITE_URL || 'https://aos-tech.store').replace(/\/+$/, '');
function demoAssetUrl(url: string | null | undefined): string {
  if (!url) return '';
  return url.startsWith('/') ? `${DEMO_ASSET_BASE}${url}` : url;
}

/**
 * Pick the photo groups for a template. The catalog category is authoritative;
 * when a demo-only slug has no catalog entry (e.g. `salon`) the group is
 * inferred from the seed cover so the template still gets matching photos.
 */
function groupsFor(slug: string, category: string | undefined, seed: DemoSeed): PhotoGroup[] {
  // Trade-specific correction first: layout families such as "service" group
  // several unrelated businesses under one category.
  const override = SLUG_GROUPS[slug];
  if (override) return [...override];
  // The "visual" catalog family is a design tag, not a business: those
  // templates reuse a real business layout (company, SaaS, store, boutique…)
  // and inherit its demo copy, so their photos must match that business.
  if (category === 'visual') {
    const layout = resolveLayout(slug);
    if (layout !== slug) {
      const layoutTemplate = TEMPLATES.find((item) => item.slug === layout);
      const layoutGroups = layoutTemplate ? CATEGORY_GROUPS[layoutTemplate.category] : undefined;
      if (layoutGroups) return [...layoutGroups];
    }
  }
  const mapped = category ? CATEGORY_GROUPS[category] : undefined;
  if (mapped) return [...mapped];
  const inferred = groupOfPhotoUrl(seed.cover);
  return inferred
    ? [inferred, ...CATEGORY_GROUPS.default.filter((group) => group !== inferred)]
    : [...CATEGORY_GROUPS.default];
}

const PEOPLE_GROUPS = new Set<PhotoGroup>(['person', 'woman', 'doctor', 'pharmacist']);
const USED_GALLERY_SIGS = new Set<string>();
const COVER_USES: Record<string, number> = {};
const COVER_FOR: Record<string, string> = {};

function buildCoverMap() {
  // Assign a cover to every demo slug using only photo groups that match the
  // template's business. The old index-over-everything approach could give a
  // pharmacy a car cover; the later "never repeat" pass could still drop an art
  // gallery onto a laptop photo just to keep every cover unique, so relevance
  // wins: a repeated matching photo beats a wrong one. Within the relevant
  // groups the least-used photo is picked, so one picture does not end up on
  // eight cards.
  //
  // Hand-picked covers are reserved up front so an automatic pick earlier in
  // the catalog cannot take the picture a hand-picked template needs.
  for (const id of Object.values(PREFERRED_COVERS)) {
    COVER_USES[id] = (COVER_USES[id] || 0) + 1;
  }

  for (const slug of DEMO_SLUGS) {
    const template = TEMPLATES.find((item) => item.slug === slug);
    const seed = DEMO[slug] || DEMO[resolveLayout(slug)] || DEMO.landing;
    const groups = groupsFor(slug, template?.category, seed);

    // Real photography shipped with the project (e.g. the Algerian showroom
    // cars) must stay: it shows the actual products, not a stock stand-in.
    if (isProjectPhoto(seed.cover)) {
      COVER_FOR[slug] = seed.cover;
      continue;
    }
    const preferred = PREFERRED_COVERS[slug];
    if (preferred) {
      COVER_FOR[slug] = preferred;
      continue;
    }

    const candidates = groups.flatMap((group) => [...groupIds(group)]);
    let chosen = candidates[0];
    let chosenUses = Number.POSITIVE_INFINITY;
    for (const candidate of candidates) {
      const uses = COVER_USES[candidate] || 0;
      if (uses < chosenUses) {
        chosen = candidate;
        chosenUses = uses;
      }
      if (uses === 0) break;
    }
    COVER_USES[chosen] = chosenUses + 1;
    COVER_FOR[slug] = chosen;
  }
}

/** Hand-picked covers where the automatic pick is technically right but weak. */
const PREFERRED_COVERS: Record<string, string> = {
  'jewelry-showroom': '1548036328-c9fa89d128fa', // luxury accessory
  'cleaning-service': '1497366216548-37526070297c', // bright modern office
  'cleaning': '1600596542815-ffad4c1539a9', // pristine modern home with pool
  'yoga-studio': '1571019613454-1cb2f99b2d8b', // yoga stretch
  'coffee-cafe': '1414235077428-338989a2e8c0', // café interior
  construction: '1504307651254-35680f356dfd', // workers on a building site
  'electrician-service': '1503387762-592deb58ef4e', // worker with building plans
  landscaping: '1568605114967-8130f3a36994', // house surrounded by greenery
  'pest-control': '1570129477492-45c003edd2be', // clean home with a lawn
  handcrafts: '1561070791-2526d30994b5', // colour swatches and craft materials
  'dental-center': '/photos/dental-center.webp', // dental chair in a bright clinic (CC0)
  'private-clinic': '1538108149393-fbbd81895907', // patient rooms
  'moving-service': '1560518883-ce09059eeffa', // house keys, relocation
  'plumbing-service': '/photos/plumbing-service.webp', // plumber tightening a fitting (CC0)
  'travel-tourism': '/photos/travel-tourism.webp', // travel flatlay: plane, map, camera (CC0)
  'insurance-company': '1542282088-fe8426682b8f', // car — the template insures cars
  'digital-marketing': '1522071820081-009f0129c71c', // marketing team at work
  'content-writer': '1434030216411-0b793f4b4173', // hand writing in a notebook
  'seo-services': '1486406146926-c627a92ad1ab', // corporate towers
  agency: '1547658719-da2b51169166', // design desks / digital studio
  'video-production': '1502920917128-1aa500764cbd', // camera body
  pizzeria: '1565299624946-b28f40a0ae38', // pizza
  'restaurant-mediterranean': '1559847844-5315695dadae', // seafood bowl
};

let coverMapBuilt = false;
function ensureCoverMap() {
  if (!coverMapBuilt) {
    buildCoverMap();
    coverMapBuilt = true;
  }
}

function uniqueCoverUrl(slug: string): string {
  ensureCoverMap();
  const id = COVER_FOR[slug];
  // Project photography is stored as a path, not a library id.
  if (id.startsWith('/') || id.startsWith('http')) return id;
  return photoId(id, 1600, 1000);
}

function overrideInterior(seed: DemoSeed, slug: string): { cover: string; gallery: string[]; products?: RenderProduct[]; team?: RenderTeamMember[] } {
  const template = TEMPLATES.find((item) => item.slug === slug);
  const groups = groupsFor(slug, template?.category, seed);
  const primary = groups[0] || 'photo';
  const cover = uniqueCoverUrl(slug);

  // Template galleries that already ship the project's own photography (the
  // Algerian showroom cars) must keep it: showing the real models is the whole
  // point, and stock cars would be a content mismatch.
  const seedGallery = seed.gallery.filter(Boolean);
  const keepSeedGallery = seedGallery.some((url) => isProjectPhoto(url));

  // Only the templates that render a before/after slider need the first two
  // gallery images to stay paired; every other template gets a fully distinct set.
  const BEFORE_AFTER_SLUGS = new Set([
    'cleaning', 'clinic', 'construction', 'dental-center',
    'hospital', 'private-clinic', 'realestate', 'salon',
  ]);
  const gallery = [...seed.gallery];
  if (keepSeedGallery) {
    return {
      cover,
      gallery,
      products: seed.products,
      team: seed.team,
    };
  }
  const keep = BEFORE_AFTER_SLUGS.has(slug) && gallery.length >= 2 && gallery[0] && gallery[1] ? 2 : 0;

  // Distinct pool of the relevant groups, in priority order. Walking the groups
  // in turn (instead of multiplying the index) stops a three-photo group from
  // repeating the same picture across the whole gallery.
  const pool: string[] = [];
  const seenIds = new Set<string>();
  for (const group of groups) {
    for (const id of groupIds(group)) {
      if (!seenIds.has(id)) {
        seenIds.add(id);
        pool.push(id);
      }
    }
  }
  const target = Math.max(gallery.length, 3);

  const fillGallery = (offset: number): string[] => {
    const used = new Set<string>();
    const result: string[] = [];
    for (let i = 0; i < keep; i++) {
      const id = /photo-([^?]+)/.exec(gallery[i])?.[1];
      if (id) used.add(id);
      result.push(gallery[i]);
    }
    for (let i = 0; i < target - keep && pool.length > 0; i++) {
      let picked = '';
      for (let step = 0; step < pool.length; step++) {
        const id = pool[(offset + i + step) % pool.length];
        if (!used.has(id)) {
          picked = id;
          break;
        }
      }
      // The matching pool is used up: a short gallery beats a repeated photo.
      if (!picked) break;
      used.add(picked);
      result.push(photoId(picked, 900, 700));
    }
    return result;
  };

  let attempt = 0;
  let filled: string[] = [];
  let gallerySig = '';
  do {
    filled = fillGallery(slugHash(slug) + attempt * 5);
    gallerySig = filled.join('|');
    attempt++;
  } while (USED_GALLERY_SIGS.has(gallerySig) && attempt < 8);
  USED_GALLERY_SIGS.add(gallerySig);
  gallery.length = 0;
  gallery.push(...filled);

  const products = seed.products?.map((product, index) => {
    // Keep the curated photo each product seed already carries: it shows the
    // real item (a printer, a Jetour X70…). Only fill in a missing image.
    if (product.imageUrl) return product;
    const group = primary;
    return { ...product, imageUrl: photo(group, (slugHash(slug) + index * 5) % PHOTOS[group].length, 800, 800) };
  });

  const team = seed.team?.map((member, index) => {
    const current = groupOfPhotoUrl(member.photoUrl);
    if (current && PEOPLE_GROUPS.has(current)) {
      // Keep real people on team cards, just vary the person per template.
      return { ...member, photoUrl: photo(current, slugHash(slug) + index * 7, 700, 800) };
    }
    const group = groups[index % groups.length];
    return { ...member, photoUrl: photo(group, (slugHash(slug) + index * 7) % PHOTOS[group].length, 700, 800) };
  });

  return { cover, gallery, products, team };
}

function products(group: PhotoGroup, items: ProductSeed[], start = 1): RenderProduct[] {
  return items.map(([name, price, category, description, image], index) => ({
    id: `demo-p${index + 1}`,
    name,
    price,
    category,
    description,
    imageUrl: image || photo(group, start + index, 800, 800),
  }));
}

/** Product cards whose images rotate across several relevant photo groups. */
function mixProducts(groups: PhotoGroup[], items: ProductSeed[]): RenderProduct[] {
  const pool = groups.flatMap((group) => PHOTOS[group].map((id) => photoId(id, 800, 800)));
  return items.map(([name, price, category, description, image], index) => ({
    id: `demo-p${index + 1}`,
    name,
    price,
    category,
    description,
    imageUrl: image || pool[index % pool.length],
  }));
}

function services(items: Array<[string, string]>): RenderService[] {
  return items.map(([title, description]) => ({ title, description }));
}

/** [name, price per day, category, description, specs, optional image index] */
type CarSeed = [string, number, string, string, RentalSpecs, number?];

function rentalCars(items: CarSeed[]): RenderProduct[] {
  return items.map(([name, price, category, description, rental, imageIndex], index) => ({
    id: `demo-car${index + 1}`,
    name,
    price,
    category,
    description,
    rental,
    imageUrl: photo('car', imageIndex || index + 1, 900, 650),
  }));
}

export const DEMO: Record<string, DemoSeed> = {
  store: {
    name: 'متجر النور',
    tagline: 'كل ما تحتاجه في مكان واحد',
    description: 'منتجات تقنية مختارة بعناية، أسعار مناسبة، ضمان حقيقي وخدمة توصيل سريعة إلى باب منزلك.',
    category: 'متجر إلكتروني',
    hours: 'السبت – الخميس: 08:30 – 19:00',
    cover: photo('tech', 0, 1600, 1000),
    gallery: photos('tech', 6, 900, 700, 2),
    services: services([
      ['توصيل سريع', 'نوصل طلبك خلال 24 إلى 48 ساعة داخل الولاية.'],
      ['ضمان رسمي', 'كل منتج مرفوق بضمان المصنّع وفاتورة رسمية.'],
      ['دعم فني', 'فريقنا يساعدك في التركيب والإعداد بعد الشراء.'],
    ]),
    products: products('tech', [
      ['حاسوب محمول احترافي', 89000, 'حاسوب', 'معالج سريع، ذاكرة 16GB وقرص SSD سريع للعمل اليومي.'],
      ['طابعة ليزر ملونة', 42500, 'طابعات', 'طباعة مزدوجة الوجهة وشبكة Wi-Fi مع خراطيش تدوم طويلاً.'],
      ['شاشة 27 بوصة', 31000, 'شاشات', 'دقة 2K، إطار نحيف وتقنية حماية للعين.'],
      ['لوحة مفاتيح ميكانيكية', 7800, 'ملحقات', 'مفاتيح ميكانيكية هادئة وإضاءة خلفية قابلة للبرمجة.'],
      ['قرص تخزين خارجي 1TB', 9600, 'تخزين', 'نقل سريع للبيانات وتصميم مقاوم للصدمات.'],
      ['راوتر لاسلكي مزدوج', 6400, 'شبكات', 'تغطية كاملة للمنزل مع إعداد سهل عبر التطبيق.'],
    ], 1),
  },
  company: {
    name: 'شركة البناء الحديث',
    tagline: 'نبني الثقة قبل الجدران',
    description: 'شركة متخصصة في البناء والتشييد والترميم، بفريق هندسي خبير والتزام صارم بالجودة والآجال.',
    category: 'مقاولات وبناء',
    hours: 'الأحد – الخميس: 08:00 – 17:00',
    cover: photo('construction', 0, 1600, 1000),
    gallery: [
      photo('construction', 1, 900, 700),
      photo('office', 0, 900, 700),
      photo('construction', 2, 900, 700),
      photo('office', 2, 900, 700),
      photo('estate', 1, 900, 700),
      photo('office', 3, 900, 700),
    ],
    services: services([
      ['بناء وتشييد', 'إنجاز الهياكل والمنشآت السكنية والتجارية وفق المعايير.'],
      ['ترميم وتجديد', 'إعادة تأهيل المباني القديمة وتحسين أدائها الطاقوي.'],
      ['دراسات وتصاميم', 'مخططات هندسية ودراسات تقنية دقيقة قبل بدء الأشغال.'],
      ['إشراف ومتابعة', 'متابعة الورشات يومياً مع تقارير دورية للعميل.'],
    ]),
    products: products('construction', [
      ['فيلا سكنية R+2', 0, 'سكني', 'إنجاز كامل من الهيكل إلى التسليم النهائي.', photo('construction', 0, 800, 800)],
      ['عمارة إدارية', 0, 'تجاري', 'مبنى مكاتب بمساحة 900م² ومواقف سيارات.', photo('office', 2, 800, 800)],
      ['مركز تجاري', 0, 'تجاري', 'هيكل معدني وواجهات زجاجية عصرية.', photo('construction', 1, 800, 800)],
      ['ترميم واجهة قديمة', 0, 'ترميم', 'معالجة التشققات وتجديد الواجهة بالكامل.', photo('estate', 1, 800, 800)],
      ['مجمع سكني', 0, 'سكني', 'خمس عمارات مع مساحات خضراء ومرافق.', photo('estate', 0, 800, 800)],
      ['ورشة صناعية', 0, 'صناعي', 'بناء ورشة بمساحة 1200م² مع تجهيزات.', photo('office', 3, 800, 800)],
    ]),
  },
  portfolio: {
    name: 'استوديو الإبداع',
    tagline: 'هوية بصرية تصنع الفرق',
    description: 'استوديو تصميم مستقل يجمع بين الفن والتقنية لبناء هويات بصرية واضحة وأثر لا يُنسى.',
    category: 'تصميم وهوية بصرية',
    hours: 'الاثنين – الجمعة: 09:00 – 18:00',
    cover: photo('design', 0, 1600, 1000),
    gallery: [
      photo('design', 1, 900, 700),
      photo('office', 2, 900, 700),
      photo('design', 2, 900, 700),
      photo('person', 1, 900, 700),
      photo('landing', 3, 900, 700),
      photo('photo', 1, 900, 700),
    ],
    services: services([
      ['هوية بصرية كاملة', 'شعار، ألوان، خطوط ودليل استخدام متكامل.'],
      ['تصميم المواقع', 'واجهات عصرية سريعة ومتوافقة مع الهواتف.'],
      ['تغليف المنتجات', 'تصاميم تغليف تجمع بين الجمال ووضوح الرسالة.'],
      ['تصوير المنتجات', 'جلسات تصوير احترافية للمتاجر والمطاعم.'],
    ]),
    products: products('design', [
      ['هوية بصرية لمطعم', 0, 'هوية بصرية', 'شعار وقائمة ألوان وتغليف متكامل.', photo('design', 0, 800, 800)],
      ['موقع متجر إلكتروني', 0, 'تصميم مواقع', 'واجهة متجر سريعة مع سلة وطلب مباشر.', photo('design', 1, 800, 800)],
      ['تغليف منتجات عضوية', 0, 'تغليف', 'علب وصناديق تحمل هوية العلامة بوضوح.', photo('design', 2, 800, 800)],
      ['حملة إعلانية رقمية', 0, 'تسويق', 'تصاميم منشورات وإعلانات لوسائل التواصل.', photo('office', 2, 800, 800)],
      ['تصوير منتجات للمتجر', 0, 'تصوير', 'جلسة تصوير سريعة بجودة إعلانية.', photo('photo', 0, 800, 800)],
      ['دليل العلامة التجارية', 0, 'هوية بصرية', 'دليل استخدام كامل للألوان والخطوط.', photo('landing', 3, 800, 800)],
    ]),
  },
  card: {
    name: 'أحمد بن علي',
    tagline: 'مستشار أعمال ومحاسب معتمد',
    description: 'مرافقة الشركات الصغيرة والمتوسطة في إدارة الحسابات والضرائب واتخاذ القرار المالي الصحيح.',
    category: 'استشارات مالية',
    hours: 'السبت – الخميس: 09:00 – 17:00',
    cover: photo('person', 0, 1600, 1000),
    gallery: [
      photo('person', 1, 900, 700),
      photo('office', 1, 900, 700),
      photo('office', 2, 900, 700),
    ],
    services: services([
      ['مسك الحسابات', 'تنظيم يومية ودفاتر الحسابات وتقارير شهرية واضحة.'],
      ['استشارات ضريبية', 'تصريحات دقيقة ومطابقة قانونية دون مفاجآت.'],
      ['دراسات جدوى', 'تحليل الأرقام قبل الاستثمار وخطط نمو واقعية.'],
    ]),
  },
  restaurant: {
    name: 'مطعم البحر الأزرق',
    tagline: 'نكهة البحر على مائدتك',
    description: 'مأكولات بحرية طازجة يومياً، مشاوي على الفحم وأطباق تقليدية محضّرة بعناية من مطبخنا.',
    category: 'مطعم ومأكولات بحرية',
    hours: 'يومياً: 11:00 – 23:30',
    cover: photo('food', 0, 1600, 1000),
    gallery: [
      photo('food', 1, 900, 700),
      photo('food', 2, 900, 700),
      photo('food', 3, 900, 700),
      photo('food', 4, 900, 700),
      photo('food', 5, 900, 700),
      photo('food', 6, 900, 700),
    ],
    services: services([
      ['مأكولات بحرية', 'سمك وروبيان طازج من السوق كل صباح.'],
      ['مشاوي على الفحم', 'لحوم ودواجن متبلة بتوابل البيت.'],
      ['حجز الطاولات', 'احجز مكانك عبر الهاتف أو واتساب في دقيقة.'],
    ]),
    products: products('food', [
      ['طاجين روبيان', 2200, 'مأكولات بحرية', 'روبيان طازج مع طماطم وفلفل وأعشاب.'],
      ['سمك مشوي', 1800, 'مشاوي', 'سمك طازج مشوي على الفحم مع صلصة الليمون.'],
      ['كسكس بحري', 1600, 'أطباق تقليدية', 'كسكس بالخضر وقطع من السمك الطازج.'],
      ['سلطة البحر', 700, 'مقبلات', 'خضار مقرمشة مع روبيان ونغمات الليمون.'],
      ['شوربة بحرية', 800, 'شوربات', 'شوربة كريمية دافئة بمأكولات البحر.'],
      ['مشاوي مشكلة', 2400, 'مشاوي', 'تشكيلة لحوم ودواجن مع خضر مشوية.'],
    ], 1),
  },
  landing: {
    name: 'خدمة الصيانة المتنقلة',
    tagline: 'فني متخصص إلى باب بيتك',
    description: 'إصلاح الحواسيب والطابعات والشبكات في نفس اليوم، بأسعار واضحة وضمان على كل تدخل.',
    category: 'خدمات تقنية',
    hours: 'كل يوم: 08:00 – 20:00',
    cover: photo('landing', 0, 1600, 1000),
    gallery: [
      photo('landing', 1, 900, 700),
      photo('landing', 2, 900, 700),
      photo('tech', 3, 900, 700),
      photo('office', 2, 900, 700),
      photo('person', 2, 900, 700),
      photo('landing', 3, 900, 700),
    ],
    services: services([
      ['وصول في نفس اليوم', 'فني قريب منك يصل خلال ساعات من تأكيد الطلب.'],
      ['أسعار معلنة مسبقاً', 'تعرف التكلفة قبل بدء الإصلاح، دون رسوم مفاجئة.'],
      ['ضمان 30 يوماً', 'كل إصلاح مرفوق بضمان مكتوب على العطل نفسه.'],
      ['قطع أصلية', 'نستعمل قطع غيار أصلية بفواتير واضحة.'],
    ]),
    products: products('landing', [
      ['فحص وتشخيص سريع', 1500, 'تشخيص', 'زيارة فنية وتقرير واضح بالعطل قبل الإصلاح.', photo('landing', 1, 800, 800)],
      ['إصلاح حاسوب محمول', 4500, 'إصلاح', 'تنظيف، استبدال قرص أو إصلاح لوحة التغذية.', photo('tech', 0, 800, 800)],
      ['إعداد شبكة منزلية', 3500, 'شبكات', 'تركيب الراوتر وضبط التغطية والأمان.', photo('tech', 7, 800, 800)],
      ['استرجاع البيانات', 6000, 'بيانات', 'محاولة استرجاع الملفات من قرص معطوب.', photo('tech', 3, 800, 800)],
      ['عقد صيانة سنوي', 18000, 'عقود', 'زيارات دورية وأولوية تدخل طوال السنة.', photo('office', 2, 800, 800)],
    ]),
  },
  medical: {
    name: 'عيادة الأمل الطبية',
    tagline: 'رعاية قريبة منك',
    description: 'عيادة متعددة التخصصات تجمع الأطباء والفريق التمريضي في فضاء حديث، مع مواعيد مرنة.',
    category: 'عيادة طبية',
    hours: 'السبت – الخميس: 08:00 – 18:00',
    cover: photo('medical', 0, 1600, 1000),
    gallery: [
      photo('medical', 1, 900, 700),
      photo('medical', 2, 900, 700),
      photo('medical', 3, 900, 700),
      photo('medical', 4, 900, 700),
      photo('medical', 5, 900, 700),
      photo('medical', 6, 900, 700),
    ],
    services: services([
      ['طب عام', 'فحوصات شاملة ومتابعة الحالات المزمنة.'],
      ['طب الأطفال', 'متابعة النمو والتلقيح والاستشارات الوقائية.'],
      ['تحاليل مخبرية', 'تحاليل سريعة بنتائج دقيقة خلال 24 ساعة.'],
      ['حجز المواعيد', 'احجز موعدك عبر الهاتف أو واتساب دون انتظار.'],
    ]),
    team: [
      { name: 'د. أمينة بوزيد', role: 'أخصائية طب عام', specialty: 'طب عام', experience: '12 سنة', photoUrl: photo('doctor', 0, 700, 800) },
      { name: 'د. كريم حداد', role: 'أخصائي طب الأطفال', specialty: 'طب الأطفال', experience: '9 سنوات', photoUrl: photo('doctor', 1, 700, 800) },
      { name: 'د. سارة مزيان', role: 'أخصائية أمراض النساء والتوليد', specialty: 'نساء وتوليد', experience: '15 سنة', photoUrl: photo('doctor', 2, 700, 800) },
      { name: 'د. يوسف بن علي', role: 'أخصائي أمراض القلب', specialty: 'أمراض القلب', experience: '11 سنة', photoUrl: photo('doctor', 3, 700, 800) },
    ],
    products: products('medical', [
      ['استشارة طب عام', 2000, 'استشارات', 'فحص شامل مع توجيهات علاجية مكتوبة.'],
      ['متابعة طب الأطفال', 2500, 'أطفال', 'فحص النمو والتلقيح ونصائح وقائية.'],
      ['استشارة نسائية', 3000, 'نساء وتوليد', 'متابعة دورية مع تصوير عند الحاجة.'],
      ['تحاليل مخبرية شاملة', 4500, 'تحاليل', 'صورة دم، سكر، دهون ووظائف كبد وكلى.'],
      ['تخطيط صدى القلب', 5500, 'أشعة', 'فحص غير مؤلم مع تقرير طبي فوري.'],
      ['حزمة الفحص السنوي', 9000, 'حزم', 'استشارة + تحاليل + تخطيط قلب في زيارة واحدة.'],
    ], 1),
  },
  pharmacy: {
    name: 'صيدلية السلام',
    tagline: 'دواء موثوق ونصيحة صادقة',
    description: 'صيدلية قريبة، فريق مؤهل للاستشارة الدوائية، ومنتجات عناية أصلية بأسعار في متناول الجميع.',
    category: 'صيدلية',
    hours: 'يومياً: 08:00 – 21:00',
    cover: photo('pharmacy', 0, 1600, 1000),
    gallery: [
      photo('pharmacy', 3, 900, 700),
      photo('pharmacy', 1, 900, 700),
      photo('pharmacy', 2, 900, 700),
      photo('pharmacy', 4, 900, 700),
      photo('medical', 7, 900, 700),
      photo('pharmacy', 0, 900, 700),
    ],
    services: services([
      ['استشارة دوائية', 'توضيح الجرعات والتداخلات الدوائية قبل الاستخدام.'],
      ['قياس الضغط والسكر', 'خدمة سريعة داخل الصيدلية دون موعد مسبق.'],
      ['تركيب الوصفات', 'نجهز وصفتك ونتحقق من التوفر قبل وصولك.'],
      ['عناية بالبشرة', 'منتجات طبية موثوقة لكل أنواع البشرة.'],
      ['توصيل للمنزل', 'طلبك يصلك إلى باب منزلك خلال 60 دقيقة.'],
      ['متابعة الأم والطفل', 'نصائح عملية للعناية اليومية بالأم والرضيع.'],
    ]),
    products: products('pharmacy', [
      ['فيتامين C 1000', 1200, 'فيتامينات', 'علبة 30 قرصاً لدعم المناعة والطاقة.', photo('pharmacy', 0, 800, 800)],
      ['فيتامين D3 2000', 1400, 'فيتامينات', 'علبة 60 كبسولة لدعم العظام والمناعة.', photo('pharmacy', 1, 800, 800)],
      ['أوميغا 3', 1900, 'مكملات', 'زيت سمك نقي لدعم القلب والدماغ.', photo('pharmacy', 2, 800, 800)],
      ['زنك + فيتامين C', 950, 'مناعة', 'تركيبة سريعة الامتصاص لدعم المناعة.', photo('pharmacy', 4, 800, 800)],
      ['مغنيسيوم + B6', 1600, 'مكملات', 'يقلل التعب ويدعم العضلات والأعصاب.', photo('pharmacy', 1, 800, 800)],
      ['بروبيوتيك 10 مليار', 2200, 'مناعة', 'فلورا معوية متوازنة وهضم مريح.', photo('pharmacy', 2, 800, 800)],
    ]),
    team: [
      { name: 'د. سامية بلقاسم', role: 'صيدلية مسؤولة', specialty: 'استشارة دوائية', experience: '14 سنة', photoUrl: photo('pharmacist', 0, 700, 800) },
      { name: 'د. عمر حداد', role: 'صيدلي', specialty: 'مكملات وأدوية', experience: '9 سنوات', photoUrl: photo('pharmacist', 1, 700, 800) },
      { name: 'د. نادية مرابط', role: 'أخصائية العناية بالبشرة', specialty: 'منتجات العناية', experience: '7 سنوات', photoUrl: photo('pharmacist', 2, 700, 800) },
    ],
  },
  salon: {
    name: 'صالون أنوار للتجميل',
    tagline: 'جمال استثنائي بكل تفاصيل',
    description: 'صالون تجميل فاخر يقدم خدمات العناية بالشعر والبشرة والمكياج، في أجواء خاصة ومع منتجات فاخرة.',
    category: 'صالون تجميل',
    hours: 'الأحد – الخميس: 10:00 – 20:00',
    cover: photo('beauty', 0, 1600, 1000),
    gallery: [
      photo('beauty', 1, 900, 700),
      photo('beauty', 2, 900, 700),
      photo('beauty', 3, 900, 700),
      photo('beauty', 4, 900, 700),
      photo('beauty', 5, 900, 700),
      photo('beauty', 6, 900, 700),
    ],
    services: services([
      ['قص وتصفيف الشعر', 'قصّات عصرية وتصفيف يدوم، مع استشارة مجانية.'],
      ['صباغة وعلاج الشعر', 'ألوان احترافية وعلاجات عميقة للشعر التالف.'],
      ['العناية بالبشرة', 'تنظيف عميق، ترطيب وعلاجات مخصصة لنوع بشرتك.'],
      ['مكياج مناسبات', 'مكياج ناعم أو سهرة، يبرز ملامحك الطبيعية.'],
      ['العناية بالأظافر', 'مانيكير وباديكير وتركيب أظافر بلمسة راقية.'],
      ['استرخاء وسبا', 'تدليك وعلاجات استرخاء في أجواء هادئة.'],
    ]),
    products: products('beauty', [
      ['علاج كيراتين', 3500, 'خدمات', 'علاج كامل للشعر التالف بالكيراتين.', photo('beauty', 1, 800, 800)],
      ['باكج عناية كاملة', 7500, 'خدمات', 'جميع الخدمات بجلسة واحدة خصم 15%.', photo('beauty', 0, 800, 800)],
      ['جلسة مكياج', 2800, 'خدمات', 'جلسة مكياح متكاملة لمناسبة خاصة.', photo('beauty', 2, 800, 800)],
    ], 0),
    team: [
      { name: 'ندى الحارثي', role: 'مديرة الصالون', specialty: 'التجميل والتصفيف', experience: '12 سنة', photoUrl: photo('woman', 0, 700, 800) },
      { name: 'ريما سالم', role: 'خبيرة الألوان', specialty: 'صبغات وهيلز', experience: '9 سنوات', photoUrl: photo('woman', 1, 700, 800) },
    ],
  },
  lawyer: {
    name: 'مكتب المحامي سمير قاسم',
    tagline: 'حقوقك مالكة ومدروسة بعناية',
    description: 'مكتب محاماة يقدّم استشارات قانونية ومرافقة في القضايا المدنية والتجارية والعقارية بسرية تامة.',
    category: 'محاماة واستشارات قانونية',
    hours: 'الأحد – الخميس: 09:00 – 17:00',
    cover: photo('law', 0, 1600, 1000),
    gallery: [
      photo('law', 1, 900, 700),
      photo('law', 2, 900, 700),
      photo('law', 3, 900, 700),
      photo('office', 0, 900, 700),
      photo('office', 1, 900, 700),
      photo('office', 3, 900, 700),
    ],
    services: services([
      ['قضايا مدنية', 'مرافقة كاملة من الاستشارة إلى الحكم.'],
      ['القانون التجاري', 'تأسيس الشركات والعقود والنزاعات التجارية.'],
      ['القضايا العقارية', 'عقود البيع، التسجيل والنزاعات العقارية.'],
      ['استشارة أولية', 'جلسة تقييم واضحة قبل اتخاذ أي إجراء.'],
    ]),
    products: products('law', [
      ['استشارة قانونية', 3000, 'استشارات', 'جلسة تقييم للملف مع خطة عمل واضحة.'],
      ['صياغة عقد', 8000, 'عقود', 'مراجعة وصياغة عقد آمن لجميع الأطراف.'],
      ['تأسيس شركة', 25000, 'شركات', 'مرافقة كاملة في الإجراءات القانونية.'],
      ['متابعة قضية مدنية', 40000, 'تقاضي', 'تمثيل ومرافقة حتى صدور الحكم.'],
      ['تسوية نزاع تجاري', 30000, 'تجاري', 'وساطة وصياغة اتفاقية تسوية.'],
    ], 1),
    team: [
      { name: 'سمير قاسم', role: 'المدير والمؤسس', specialty: 'القضايا المدنية والتجارية', experience: '14 سنة', photoUrl: photo('person', 0, 700, 800) },
      { name: 'فاطمة الزهراء', role: 'محامية شريكة', specialty: 'الأحوال الشخصية والمواريث', experience: '9 سنوات', photoUrl: photo('woman', 2, 700, 800) },
      { name: 'يوسف مولاي', role: 'محامي', specialty: 'القانون التجاري والعقود', experience: '7 سنوات', photoUrl: photo('person', 2, 700, 800) },
    ],
  },
  realestate: {
    name: 'وكالة الدار العقارية',
    tagline: 'بيتك القادم يبدأ من هنا',
    description: 'وكالة عقارية متخصصة في البيع والإيجار، بخيارات موثقة ومعاينات منظمة ومرافقة قانونية كاملة.',
    category: 'وكالة عقارية',
    hours: 'السبت – الخميس: 09:00 – 18:00',
    cover: photo('estate', 0, 1600, 1000),
    gallery: [
      photo('estate', 1, 900, 700),
      photo('estate', 2, 900, 700),
      photo('estate', 3, 900, 700),
      photo('estate', 4, 900, 700),
      photo('office', 2, 900, 700),
      photo('estate', 0, 900, 700),
    ],
    services: services([
      ['بيع العقارات', 'شقق وفيلات مع ملفات موثقة وصور حقيقية.'],
      ['الإيجار', 'خيارات سكنية وتجارية تناسب ميزانيتك.'],
      ['المرافقة القانونية', 'توثيق العقود ومرافقة الموثق خطوة بخطوة.'],
      ['تقييم العقار', 'تقدير واقعي للسعر قبل العرض.'],
    ]),
    products: products('estate', [
      ['شقة F3 مع شرفة', 9500000, 'شقق', 'مساحة 85م²، إطلالة جيدة وحي هادئ.'],
      ['فيلا R+1', 22000000, 'فيلات', 'مساحة 180م² مع حديقة ومرآب.'],
      ['محل تجاري', 6500000, 'محلات', 'واجهة على الشارع الرئيسي وحركة كبيرة.'],
      ['أرض بناء', 4200000, 'أراضٍ', 'مساحة 200م² مع وثائق كاملة.'],
      ['شقة مفروشة للإيجار', 45000, 'إيجار', 'مساحة 70م² قريبة من المركز، إيجار شهري.'],
    ], 1),
    team: [
      { name: 'ليلى بن علي', role: 'وكيلة عقارية رئيسية', specialty: 'شقق وفيلات', experience: '8 سنوات', photoUrl: photo('woman', 0, 700, 800) },
      { name: 'رامي بن ثابت', role: 'وكيل عقاري', specialty: 'محلات وتجاري', experience: '5 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'نادية خليف', role: 'وكيلة عقارية', specialty: 'أراضٍ وبناء', experience: '4 سنوات', photoUrl: photo('woman', 3, 700, 800) },
    ],
  },
  education: {
    name: 'مركز النجاح للتكوين',
    tagline: 'تعلّم مهارة تفتح لك باباً',
    description: 'مركز تكوين معتمد يقدّم دورات عملية في الإعلام الآلي واللغات والتسيير، بشهادات معترف بها.',
    category: 'مركز تكوين',
    hours: 'السبت – الخميس: 08:30 – 19:00',
    cover: photo('education', 0, 1600, 1000),
    gallery: [
      photo('education', 1, 900, 700),
      photo('education', 2, 900, 700),
      photo('education', 3, 900, 700),
      photo('office', 2, 900, 700),
      photo('person', 2, 900, 700),
      photo('office', 3, 900, 700),
    ],
    services: services([
      ['إعلام آلي ومكتبي', 'Word وExcel وPowerPoint بمستويات متدرجة.'],
      ['اللغات', 'فرنسية وإنجليزية بمجموعات صغيرة.'],
      ['التسيير والمحاسبة', 'تكوين عملي على برامج المحاسبة.'],
      ['شهادة معتمدة', 'شهادة بعد كل تكوين مع مشروع تطبيقي.'],
    ]),
    products: products('education', [
      ['دورة الإعلام الآلي', 12000, 'إعلام آلي', '12 حصة عملية مع شهادة نهاية التكوين.'],
      ['دورة اللغة الإنجليزية', 15000, 'لغات', 'مستوى A1 إلى B1 بمجموعات صغيرة.'],
      ['المحاسبة والتسيير', 18000, 'تسيير', 'تكوين عملي على برامج المحاسبة.'],
      ['التصميم الجرافيكي', 22000, 'تصميم', 'Photoshop وIllustrator مع مشروع نهائي.'],
      ['التسويق الرقمي', 20000, 'تسويق', 'إدارة صفحات وحملات إعلانية عملية.'],
    ], 1),
    team: [
      { name: 'سارة بن علي', role: 'مدربة برامجية', specialty: 'الإعلام الآلي والمكتبي', experience: '6 سنوات', photoUrl: photo('woman', 2, 700, 800) },
      { name: 'محمد تيركي', role: 'مدرب لغات', specialty: 'الفرنسية والإنجليزية', experience: '5 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'نادية خليف', role: 'مدربة محاسبة', specialty: 'التسيير والمحاسبة', experience: '4 سنوات', photoUrl: photo('woman', 1, 700, 800) },
    ],
  },
  fitness: {
    name: 'قاعة القوة الرياضية',
    tagline: 'قوة أكبر وطاقة كل يوم',
    description: 'قاعة حديثة تجمع التجهيزات الاحترافية والمدربين المؤهلين في جوّ تحفيزي للرجال والنساء.',
    category: 'قاعة رياضة',
    hours: 'يومياً: 06:00 – 23:00',
    cover: photo('fitness', 0, 1600, 1000),
    gallery: [
      photo('fitness', 1, 900, 700),
      photo('fitness', 2, 900, 700),
      photo('fitness', 3, 900, 700),
      photo('fitness', 4, 900, 700),
      photo('person', 0, 900, 700),
      photo('landing', 0, 900, 700),
    ],
    services: services([
      ['تجهيزات حديثة', 'أجهزة كارديو وحديد جديدة ومجهزة بالكامل.'],
      ['مدرب شخصي', 'برنامج تدريبي مخصص حسب هدفك.'],
      ['حصص جماعية', 'كروس فيت، زومبا وتمارين إطالة.'],
      ['اشتراك شهري', 'اشتراك مرن مع بطاقة دخول غير محدودة.'],
    ]),
    products: products('fitness', [
      ['اشتراك شهري', 3500, 'اشتراكات', 'دخول غير محدود طوال الشهر.'],
      ['اشتراك 3 أشهر', 9000, 'اشتراكات', 'توفير 1500 دج مع متابعة شهرية.'],
      ['تدريب شخصي — 8 حصص', 12000, 'تدريب', 'برنامج مخصص مع مدرب معتمد.'],
      ['حصة كروس فيت', 1200, 'حصص', 'حصة جماعية عالية الكثافة مع مدرب.'],
      ['برنامج تغذية', 6000, 'تغذية', 'خطة غذائية شهرية حسب هدفك.'],
    ], 1),
  },
  beauty: {
    name: 'صالون لمسة الجمال',
    tagline: 'جمالك يستحق العناية',
    description: 'صالون تجميل وحلاقة نسائي يقدّم خدمات العناية بالشعر والبشرة بأحدث التقنيات ومواد أصلية.',
    category: 'صالون تجميل',
    hours: 'الثلاثاء – الأحد: 09:00 – 20:00',
    cover: photo('beauty', 0, 1600, 1000),
    gallery: [
      photo('beauty', 1, 900, 700),
      photo('beauty', 2, 900, 700),
      photo('beauty', 3, 900, 700),
      photo('beauty', 4, 900, 700),
      photo('person', 1, 900, 700),
      photo('design', 0, 900, 700),
    ],
    services: services([
      ['قص وتصفيف', 'قصات عصرية وتصفيف يناسب شكل الوجه.'],
      ['صباغة احترافية', 'ألوان طبيعية وتقنيات حديثة تحافظ على الشعر.'],
      ['عناية بالبشرة', 'تنظيف عميق وترطيب وماسكات مغذية.'],
      ['مكياج مناسبات', 'مكياج احترافي يدوم طوال اليوم.'],
    ]),
    products: products('beauty', [
      ['قص وتصفيف', 1500, 'شعر', 'قص عصري مع تصفيف نهائي.'],
      ['صباغة احترافية', 4500, 'شعر', 'لون طويل الأمد بمواد لطيفة على الشعر.'],
      ['تنظيف بشرة عميق', 3500, 'بشرة', 'تنظيف وترطيب وماسك مغذي.'],
      ['مكياج مناسبات', 5000, 'مكياج', 'مكياج كامل يدوم طوال اليوم.'],
      ['حزمة العروس', 12000, 'حزم', 'شعر + مكياج + عناية بالبشرة.'],
    ], 1),
  },
  photography: {
    name: 'استوديو الضوء',
    tagline: 'نحوّل اللحظة إلى ذكرى',
    description: 'مصور محترف متخصص في تصوير الأعراس والمناسبات والمنتجات، بجودة عالية وتسليم سريع.',
    category: 'تصوير فوتوغرافي',
    hours: 'الاثنين – السبت: 10:00 – 19:00',
    cover: photo('photo', 0, 1600, 1000),
    gallery: [
      photo('photo', 1, 900, 700),
      photo('photo', 2, 900, 700),
      photo('wedding', 0, 900, 700),
      photo('events', 1, 900, 700),
      photo('person', 1, 900, 700),
      photo('design', 2, 900, 700),
    ],
    services: services([
      ['تصوير أعراس', 'تغطية كاملة للحفل مع ألبوم مصمم.'],
      ['تصوير مناسبات', 'تخرج، عقيقة وحفلات خاصة.'],
      ['تصوير منتجات', 'صور جاهزة للمتاجر بجودة إعلانية.'],
      ['مونتاج وتعديل', 'تنقية الألوان والتصحيح الاحترافي.'],
    ]),
    products: products('photo', [
      ['تغطية عرس كاملة', 45000, 'أعراس', 'تصوير فوتوغرافي وفيديو مع ألبوم رقمي.', photo('wedding', 0, 800, 800)],
      ['جلسة تصوير مناسبات', 12000, 'مناسبات', 'تغطية ساعتين مع 40 صورة معدلة.', photo('events', 1, 800, 800)],
      ['تصوير منتجات — 10 صور', 9000, 'منتجات', 'خلفية بيضاء وإضاءة احترافية.', photo('photo', 2, 800, 800)],
      ['بورتريه احترافي', 6000, 'بورتريه', 'جلسة استوديو مع 5 صور نهائية.', photo('person', 1, 800, 800)],
      ['فيلم سينمائي قصير', 25000, 'فيديو', 'مونتاج سينمائي مدته 3 دقائق.', photo('design', 2, 800, 800)],
    ]),
  },
  wedding: {
    name: 'تنظيم أعراس الفرح',
    tagline: 'يومك الكبير بلا تعب',
    description: 'فريق تنظيم أعراس يهيّئ كل التفاصيل: القاعة، الديكور، التصوير والضيافة، وفق ميزانيتك.',
    category: 'تنظيم أعراس',
    hours: 'بموعد مسبق: 09:00 – 18:00',
    cover: photo('wedding', 0, 1600, 1000),
    gallery: [
      photo('wedding', 1, 900, 700),
      photo('wedding', 2, 900, 700),
      photo('wedding', 3, 900, 700),
      photo('events', 0, 900, 700),
      photo('events', 2, 900, 700),
      photo('beauty', 3, 900, 700),
    ],
    services: services([
      ['تنسيق القاعة', 'ديكور كامل يتناسب مع ذوقك وميزانيتك.'],
      ['الضيافة', 'قائمة طعام وتوزيع المدعوين بدقة.'],
      ['التصوير', 'فريق تصوير فوتوغرافي وفيديو كامل.'],
      ['مدير يوم الحفل', 'شخص مسؤول يتابع كل التفاصيل نيابة عنك.'],
    ]),
    products: products('wedding', [
      ['تنظيم حفل كامل', 180000, 'حزم', 'قاعة، ديكور، ضيافة وتصوير في حزمة واحدة.', photo('wedding', 0, 800, 800)],
      ['ديكور قاعة', 60000, 'ديكور', 'تنسيق كامل للقاعة والإضاءة.', photo('wedding', 1, 800, 800)],
      ['ضيافة 100 ضيف', 90000, 'ضيافة', 'قائمة طعام متكاملة مع خدمة.', photo('events', 2, 800, 800)],
      ['تصوير فوتوغرافي وفيديو', 45000, 'تصوير', 'فريق كامل مع مونتاج نهائي.', photo('wedding', 2, 800, 800)],
      ['تنسيق يوم الحفل', 35000, 'تنظيم', 'مدير حفل ومتابعة كل التفاصيل.', photo('events', 0, 800, 800)],
    ]),
  },
  travel: {
    name: 'وكالة السفر العالمية',
    tagline: 'رحلتك القادمة أسهل مما تتوقع',
    description: 'وكالة أسفار تنظّم رحلات داخلية ودولية، تذاكر، إقامة وبرامج سياحية جاهزة بأسعار واضحة.',
    category: 'وكالة سياحة وسفر',
    hours: 'السبت – الخميس: 09:00 – 18:00',
    cover: photo('travel', 0, 1600, 1000),
    gallery: [
      photo('travel', 1, 900, 700),
      photo('travel', 2, 900, 700),
      photo('travel', 3, 900, 700),
      photo('travel', 4, 900, 700),
      photo('person', 0, 900, 700),
      photo('events', 0, 900, 700),
    ],
    services: services([
      ['تذاكر الطيران', 'أفضل الأسعار على الرحلات الداخلية والدولية.'],
      ['حزم سياحية', 'برامج جاهزة تشمل الإقامة والتنقل.'],
      ['موافقات وتأشيرات', 'مرافقة في الملفات والمواعيد القنصلية.'],
      ['عمرة وحج', 'حزم متكاملة بإدارة موثوقة.'],
    ]),
    products: products('travel', [
      ['رحلة عمرة — 10 أيام', 185000, 'عمرة', 'تذاكر، إقامة قريبة من الحرم ومرافقة.'],
      ['تذكرة طيران ذهاب وعودة', 45000, 'تذاكر', 'أسعار تنافسية على الرحلات الدولية.'],
      ['حزمة ساحل تركيا — 7 أيام', 120000, 'حزم', 'فندق 4 نجوم مع جولات سياحية.'],
      ['رحلة صحراوية — 3 أيام', 35000, 'داخلية', 'إقامة مخيم وتنقلات مع مرشد.'],
      ['تأشيرة ومرافقة', 12000, 'تأشيرات', 'تجهيز الملف وموعد قنصلي.'],
    ], 1),
  },
  construction: {
    name: 'مؤسسة البناء المتين',
    tagline: 'إنجاز متين في الوقت المحدد',
    description: 'مؤسسة مقاولات تنفّذ البناء والترميم والطلاء والأشغال المختلفة بفريق محترف وضمان مكتوب.',
    category: 'مقاولات وبناء',
    hours: 'السبت – الخميس: 07:30 – 17:30',
    cover: photo('construction', 0, 1600, 1000),
    gallery: [
      photo('construction', 1, 900, 700),
      photo('construction', 2, 900, 700),
      photo('office', 0, 900, 700),
      photo('estate', 1, 900, 700),
      photo('office', 2, 900, 700),
      photo('estate', 0, 900, 700),
    ],
    services: services([
      ['أشغال البناء', 'هياكل وجدران وخرسانة وفق معايير الجودة.'],
      ['الترميم', 'تجديد الواجهات والأسطح ومعالجة الرطوبة.'],
      ['الطلاء والديكور', 'لمسات نهائية نظيفة ومتينة.'],
      ['كهرباء وسباكة', 'تنفيذ وصيانة الشبكات الداخلية.'],
    ]),
    products: products('construction', [
      ['بناء فيلا', 0, 'سكني', 'من الحفر إلى التسليم مع متابعة يومية.', photo('construction', 0, 800, 800)],
      ['ترميم عمارة', 0, 'ترميم', 'معالجة الواجهات والأسطح والرطوبة.', photo('construction', 1, 800, 800)],
      ['طلاء واجهات', 0, 'طلاء', 'تحضير السطح وطلاء مقاوم للعوامل.', photo('construction', 2, 800, 800)],
      ['كهرباء وسباكة', 0, 'تقني', 'تنفيذ الشبكات الداخلية وفق المعايير.', photo('office', 2, 800, 800)],
      ['توسعة محل تجاري', 0, 'تجاري', 'هيكل جديد وواجهة عصرية.', photo('estate', 0, 800, 800)],
    ]),
    team: [
      { name: 'أحمد بن علي', role: 'المهندس المسؤول', specialty: 'الإشراف الهندسي', experience: '12 سنة', photoUrl: photo('person', 0, 700, 800) },
      { name: 'خالد تميمي', role: 'مهندس موقع', specialty: 'التنفيذ والمتابعة', experience: '8 سنوات', photoUrl: photo('person', 2, 700, 800) },
      { name: 'فاطمة زكري', role: 'مهندسة الديكور', specialty: 'التشطيب والديكور', experience: '6 سنوات', photoUrl: photo('woman', 3, 700, 800) },
    ],
  },
  agriculture: {
    name: 'مزرعة البركة',
    tagline: 'من الأرض إلى مائدتك',
    description: 'منتجات فلاحية طبيعية: زيت زيتون، عسل، بروتينات وخضر موسمية، مباشرة من المزرعة بجودة مضمونة.',
    category: 'منتجات فلاحية',
    hours: 'السبت – الخميس: 08:00 – 17:00',
    cover: photo('agriculture', 0, 1600, 1000),
    gallery: [
      photo('agriculture', 1, 900, 700),
      photo('agriculture', 2, 900, 700),
      photo('agriculture', 3, 900, 700),
      photo('food', 0, 900, 700),
      photo('food', 7, 900, 700),
      photo('food', 8, 900, 700),
    ],
    services: services([
      ['زيت زيتون بكر', 'معصور على البارد هذا الموسم.'],
      ['عسل طبيعي', 'مناحل خاصة بدون إضافات.'],
      ['خضر موسمية', 'قطف يومي وتوصيل سريع.'],
    ]),
    products: products('agriculture', [
      ['زيت زيتون 5 لتر', 4200, 'زيوت', 'زيت بكر ممتاز معصور على البارد.'],
      ['عسل جبلي 1 كغ', 3500, 'عسل', 'عسل طبيعي خام غير مبستر.'],
      ['دقيق قمح كامل 10 كغ', 1800, 'حبوب', 'طحين طازج من قمح المزرعة.'],
      ['بيض بلدي 30 حبة', 900, 'بيض', 'بيض مزرعة طازج يومياً.'],
      ['طماطم عضوية 5 كغ', 700, 'خضر', 'قطف يومي من البيوت المحمية.'],
      ['صابون زيت الزيتون', 1500, 'عناية', 'صابون طبيعي بزيت الزيتون البكر.'],
    ], 1),
  },
  hotel: {
    name: 'فندق وقلعة الذهب',
    tagline: 'إقامة فاخرة في قلب المدينة',
    description: 'فندق خمس نجوم يقدّم غرفاً وأجنحة فاخرة، خدمات ضيافة عالمية، مطعم فاخر ومنتجع صحي، مع حجز مريح عبر واتساب.',
    category: 'فندق ومنتجع سياحي',
    hours: 'على مدار الساعة',
    cover: photo('hotel', 0, 1600, 1000),
    gallery: [
      photo('hotel', 1, 900, 700),
      photo('hotel', 2, 900, 700),
      photo('hotel', 3, 900, 700),
      photo('hotel', 4, 900, 700),
      photo('hotel', 5, 900, 700),
      photo('office', 0, 900, 700),
    ],
    services: services([
      ['غرف وأجنحة', 'إقامة فاخرة مع إطلالات مذهلة ووسائل راحة حديثة.'],
      ['مطعم فاخر', 'أطباق عالمية ومحلية بأيدي طباخين محترفين.'],
      ['منتجع صحي', 'سبا وساونا وعلاجات استرخاء وتجميل.'],
      ['قاعات مؤتمرات', 'قاعات مجهزة للاجتماعات والمناسبات الخاصة.'],
      ['خدمة الغرف', 'خدمة على مدار الساعة لتلبية جميع احتياجاتك.'],
    ]),
    products: products('hotel', [
      ['غرفة كلاسيكية', 8000, 'غرف', 'غرفة مريحة مع سرير مزدوج وإطلالة على المدينة.'],
      ['غرفة ديلوكس', 12000, 'غرف', 'غرفة فسيحة مع كرسي استرخاء وإطلالة على البحر.'],
      ['جناح ملكي', 25000, 'أجنحة', 'جناح فاخر مع غرفة معيشة وخدمة ماستر.'],
      ['جناح عرس', 35000, 'أجنحة', 'جناح رومانسي مع شرفة خاصة وجاكوزي.'],
      ['إقامة ليلة واحدة', 6000, 'باقات', 'باقة إقامة مع وجبة إفطار مجانية.'],
      ['باقة نهاية الأسبوع', 18000, 'باقات', 'إقامة ليلتين مع عشاء رومانسي.'],
    ], 1),
    team: [
      { name: 'ليلى بن علي', role: 'مديرة الفندق', specialty: 'إدارة الضيافة', experience: '10 سنوات', photoUrl: photo('woman', 1, 700, 800) },
      { name: 'أحمد تميمي', role: 'مدير الاستقبال', specialty: 'خدمات النزلاء', experience: '8 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'فاطمة زكري', role: 'مسؤولة الحجوزات', specialty: 'الحجوزات والضيافة', experience: '6 سنوات', photoUrl: photo('woman', 0, 700, 800) },
    ],
  },
  showroom: {
    name: 'صالة العرض الذهبي للسيارات',
    tagline: 'قيادة فاخرة تبدأ من هنا',
    description: 'صالة عرض سيارات فاخرة تقدّم تشكيلة من السيارات الجديدة والمستعملة مع ضمان شامل، خيارات تقسيط مرنة، وخدمة عملاء متميزة.',
    category: 'صالة عرض سيارات',
    hours: 'السبت – الخميس: 09:00 – 19:00',
    cover: photo('cars', 0, 1600, 1000),
    gallery: [
      photo('cars', 1, 900, 700),
      photo('cars', 2, 900, 700),
      photo('cars', 3, 900, 700),
      photo('cars', 4, 900, 700),
      photo('cars', 5, 900, 700),
      photo('office', 0, 900, 700),
    ],
    services: services([
      ['بيع السيارات', 'سيارات جديدة ومستعملة مع ضمان وشهادة المنشأ.'],
      ['التقسيط والتمويل', 'خيارات تقسيط مرنة مع بنوك ومؤسسات تمويل موثوقة.'],
      ['الصيانة والضمان', 'صيانة دورية وضمان شامل على جميع السيارات المباعة.'],
      ['تأمين السيارات', 'تأمين شامل ضد جميع المخاطر بأسعار تنافسية.'],
    ]),
    products: products('cars', [
      ['مرسيدس سي-كلاس 2024', 2800000, 'فاخرة', 'سيارة سيدان فاخرة مع جميع الكماليات.'],
      ['تويوتا كامري 2023', 1500000, 'عائلية', 'سيارة عائلية موثوقة واقتصادية في الاستهلاك.'],
      ['هوندا سيفيك 2024', 1300000, 'مدمجة', 'سيارة صغيرة عملية للمدينة.'],
      ['بي إم دبليو X5 2024', 3200000, 'دفع رباعي', 'سيارة دفع رباعي فاخرة وقوية.'],
      ['نيسان صني 2023', 950000, 'اقتصادية', 'سيارة اقتصادية مثالية للاستخدام اليومي.'],
      ['هيونداي إلنترا 2024', 1100000, 'سيدان', 'سيارة سيدان عصرية وموفرة.'],
    ], 1),
    team: [
      { name: 'سعيد بن علي', role: 'مدير الصالة', specialty: 'مبيعات السيارات', experience: '12 سنة', photoUrl: photo('person', 0, 700, 800) },
      { name: 'كريم تميمي', role: 'استشاري مبيعات', specialty: 'السيارات الفاخرة', experience: '8 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'نسرين زكري', role: 'مسؤولة العملاء', specialty: 'التقسيط والتمويل', experience: '5 سنوات', photoUrl: photo('woman', 2, 700, 800) },
    ],
  },
  clinic: {
    name: 'مركز الشفاء الطبي',
    tagline: 'صحتك أولويتنا',
    description: 'مركز طبي متخصص يقدّم خدمات طبية شاملة تشمل عيادات الأسنان، التحليلات الطبية، والكشف الدوري، بفريق طبي مؤهل وتقنيات حديثة.',
    category: 'مركز طبي متخصص',
    hours: 'السبت – الخميس: 08:30 – 19:00',
    cover: photo('clinic', 0, 1600, 1000),
    gallery: [
      photo('clinic', 1, 900, 700),
      photo('clinic', 2, 900, 700),
      photo('clinic', 3, 900, 700),
      photo('clinic', 4, 900, 700),
      photo('clinic', 5, 900, 700),
      photo('office', 0, 900, 700),
    ],
    services: services([
      ['عيادات الأسنان', 'حشوات، تركيبات، تبييض، وعلاج الأعصاب بأحدث التقنيات.'],
      ['التحليلات الطبية', 'فحوصات مخبرية دقيقة مع نتائج سريعة وموثوقة.'],
      ['الكشف الدوري', 'باقات فحص شامل للكشف المبكر عن الأمراض.'],
      ['العلاج الطبيعي', 'جلسات تأهيل وعلاج طبيعي بإشراف أطباء متخصصين.'],
    ]),
    products: products('clinic', [
      ['كشف أسنان عام', 2500, 'عناية أسنان', 'فحص أسنان شامل مع خطة علاجية مبدئية.'],
      ['تنظيف وتلميع أسنان', 4000, 'عناية أسنان', 'إزالة الجير والتلميع للأسنان واللثة.'],
      ['فحص دم شامل', 3500, 'تحليلات', 'تحليل دم كامل مع نتائج خلال 24 ساعة.'],
      ['جلسة علاج طبيعي', 6000, 'تأهيل', 'جلسة علاج طبيعي بإشراف مختص.'],
      ['حزمة فحص دوري', 12000, 'باقات', 'فحص شامل شامل جميع الفحوصات الأساسية.'],
    ], 1),
    team: [
      { name: 'د. سامية بلقاسم', role: 'طبيبة أسنان رئيسة', specialty: 'جراحة الأسنان والتجميل', experience: '12 سنة', photoUrl: photo('woman', 0, 700, 800) },
      { name: 'د. عمر حداد', role: 'طبيب عام', specialty: 'طب عام', experience: '9 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'د. نادية مرابط', role: 'أخصائية مختبر', specialty: 'التحليلات الطبية', experience: '7 سنوات', photoUrl: photo('woman', 1, 700, 800) },
    ],
  },
  electronics: {
    name: 'تكنو ستور',
    tagline: 'أحدث التقنية بأسعار منافسة',
    description: 'متجر متخصص في الهواتف والإلكترونيات: أجهزة أصلية، ضمان رسمي وتقسيط مريح.',
    category: 'إلكترونيات وهواتف',
    hours: 'يومياً: 09:00 – 20:00',
    cover: photo('tech', 1, 1600, 1000),
    gallery: photos('tech', 6, 900, 700, 2),
    services: services([
      ['ضمان رسمي', 'أجهزة جديدة مرفوقة بضمان الوكيل.'],
      ['تقسيط مريح', 'دفع ميسّر على عدة أشهر.'],
      ['إعداد الجهاز', 'نقل البيانات وتثبيت التطبيقات مجاناً.'],
    ]),
    products: products('tech', [
      ['هاتف ذكي 256GB', 78000, 'هواتف', 'شاشة AMOLED وكاميرا 108MP مع شاحن سريع.'],
      ['سماعات لاسلكية', 12500, 'صوتيات', 'عزل ضوضاء نشط وبطارية تدوم 30 ساعة.'],
      ['ساعة ذكية', 24000, 'أجهزة قابلة', 'متابعة النشاط والنوم مع مقاومة للماء.'],
      ['شاحن سريع 65W', 4500, 'شواحن', 'شحن سريع لثلاثة أجهزة في نفس الوقت.'],
      ['مكبر صوت محمول', 8900, 'صوتيات', 'صوت قوي ومقاوم للماء للرحلات.'],
      ['تابلت 11 بوصة', 52000, 'أجهزة لوحية', 'شاشة 2K وقلم رقمي مع لوحة مفاتيح.'],
    ], 2),
  },
  fashion: {
    name: 'أناقة بوتيك',
    tagline: 'تألّق بلمسة مختلفة',
    description: 'بوتيك أزياء نسائية ورجالية يعرض تشكيلات جديدة كل أسبوع، بجودة عالية ومقاسات مريحة.',
    category: 'أزياء وملابس',
    hours: 'السبت – الخميس: 10:00 – 20:00',
    cover: photo('fashion', 0, 1600, 1000),
    gallery: [
      photo('fashion', 1, 900, 700),
      photo('fashion', 2, 900, 700),
      photo('fashion', 3, 900, 700),
      photo('fashion', 4, 900, 700),
      photo('fashion', 5, 900, 700),
      photo('person', 2, 900, 700),
    ],
    services: services([
      ['تشكيلة متجددة', 'وصلات جديدة كل أسبوع.'],
      ['مقاسات مختلفة', 'من S إلى XXL مع دليل مقاسات واضح.'],
      ['توصيل وإرجاع', 'توصيل سريع وإمكانية الاستبدال.'],
    ]),
    products: products('fashion', [
      ['فستان صيفي', 6800, 'نساء', 'قماش خفيف يناسب المناسبات اليومية.'],
      ['قميص كلاسيكي', 4200, 'رجال', 'قطن عالي الجودة بقصة مستقيمة.'],
      ['حقيبة يد جلدية', 5900, 'إكسسوارات', 'تصميم أنيق بمساحة عملية.'],
      ['حذاء رياضي', 7200, 'أحذية', 'نعل مريح مناسب لكل الأيام.'],
      ['معطف شتوي', 9800, 'رجال', 'قماش دافئ بقصة عصرية.'],
      ['نظارات شمسية', 3200, 'إكسسوارات', 'حماية UV400 بعدسات مستقطبة.'],
    ], 1),
  },
  bakery: {
    name: 'مخبزة الحلويات الشرقية',
    tagline: 'رائحة الفرن كل صباح',
    description: 'خبز طازج وحلويات شرقية وغربية تُحضّر يومياً بمكونات طبيعية دون مواد حافظة.',
    category: 'مخبزة وحلويات',
    hours: 'يومياً: 06:30 – 21:00',
    cover: photo('bakery', 0, 1600, 1000),
    gallery: [
      photo('bakery', 1, 900, 700),
      photo('bakery', 2, 900, 700),
      photo('bakery', 3, 900, 700),
      photo('bakery', 4, 900, 700),
      photo('food', 0, 900, 700),
      photo('food', 8, 900, 700),
    ],
    services: services([
      ['خبز يومي طازج', 'خبز تقليدي وفرنسي من الفرن مباشرة.'],
      ['طلبات خاصة', 'حلويات أعراس وأعياد بالكمية المطلوبة.'],
      ['توصيل', 'توصيل مجاني للطلبات الكبيرة.'],
    ]),
    products: products('bakery', [
      ['بقلاوة باللوز', 2400, 'حلويات شرقية', 'علبة 1 كغ محضرة بالسمن الطبيعي.'],
      ['كعكة شوكولاتة', 3200, 'كعك', 'كعكة طازجة لثمانية أشخاص.'],
      ['خبز تقليدي', 80, 'خبز', 'خبز طازج من الفرن الحجري.'],
      ['معمول بالتمر', 2100, 'حلويات', 'علبة 800 غ بمذاق متوازن.'],
      ['كرواسون بالزبدة', 120, 'معجنات', 'معجنات فرنسية طازجة كل صباح.'],
      ['تشكيلة حلويات 2 كغ', 5200, 'حلويات', 'تنويع من أشهر الحلويات الشرقية.'],
    ], 1),
  },
  carrental: {
    name: 'وكالة كراء السيارات',
    tagline: 'سيارة تناسب رحلتك',
    description: 'كراء سيارات يومي وأسبوعي، أسطول حديث بصيانة دورية وتسليم في المطار أو عند عنوانك.',
    category: 'كراء سيارات',
    hours: 'يومياً: 08:00 – 20:00',
    cover: photo('car', 0, 1600, 1000),
    gallery: photos('car', 6, 900, 700, 1),
    services: services([
      ['أسطول حديث', 'سيارات اقتصادية وعائلية ورباعية الدفع.'],
      ['تسليم مرن', 'في المطار أو عند باب منزلك.'],
      ['تأمين شامل', 'كل سيارة مؤمنة بالكامل.'],
    ]),
    products: rentalCars([
      ['داسيا لوغان', 4500, 'اقتصادية', 'الخيار الاقتصادي الأكثر طلباً للمدينة والطرق السريعة.', { seats: 5, doors: 4, transmission: 'manual', fuel: 'petrol', luggage: 2, ac: true, year: 2023, badge: 'deal' }],
      ['بيجو 208', 5500, 'اقتصادية', 'سيارة عصرية بناقل حركة أوتوماتيكي واستهلاك منخفض.', { seats: 5, doors: 4, transmission: 'auto', fuel: 'petrol', luggage: 2, ac: true, year: 2024, badge: 'new' }],
      ['رينو كليو 5', 6000, 'اقتصادية', 'مريحة ورشيقة، مثالية للتنقل اليومي داخل المدينة.', { seats: 5, doors: 5, transmission: 'manual', fuel: 'petrol', luggage: 2, ac: true, year: 2023 }],
      ['داسيا سانديرو ستيبواي', 7000, 'عائلية', 'مساحة أمتعة كبيرة وارتفاع مريح لرحلات العائلة.', { seats: 5, doors: 5, transmission: 'manual', fuel: 'petrol', luggage: 3, ac: true, year: 2023 }],
      ['هيونداي توسان', 12000, 'SUV', 'دفع أمامي، كاميرا خلفية ومقاعد جلدية لرحلات مريحة.', { seats: 5, doors: 5, transmission: 'auto', fuel: 'diesel', luggage: 3, ac: true, year: 2024, badge: 'popular' }],
      ['كيا سبورتاج', 13000, 'SUV', 'سيارة عائلية واسعة بتجهيزات أمان حديثة.', { seats: 5, doors: 5, transmission: 'auto', fuel: 'diesel', luggage: 3, ac: true, year: 2024 }],
      ['تويوتا هيلوكس', 15000, '4x4', 'دفع رباعي متين للطرق الوعرة والرحلات الخارجية.', { seats: 5, doors: 4, transmission: 'manual', fuel: 'diesel', luggage: 2, ac: true, year: 2022 }],
      ['مرسيدس الفئة C', 22000, 'فاخرة', 'تجربة قيادة راقية للمناسبات الخاصة ورجال الأعمال.', { seats: 5, doors: 4, transmission: 'auto', fuel: 'petrol', luggage: 2, ac: true, year: 2024, badge: 'popular', minDays: 2 }],
    ]),
  },
  nonprofit: {
    name: 'جمعية الخير للتنمية',
    tagline: 'معاً نصنع أثراً حقيقياً',
    description: 'جمعية تطوعية تعمل على دعم الأسر المحتاجة، تشجيع التعليم ومبادرات التنمية المحلية.',
    category: 'جمعية خيرية',
    hours: 'السبت – الخميس: 09:00 – 16:00',
    cover: photo('charity', 0, 1600, 1000),
    gallery: [
      photo('charity', 1, 900, 700),
      photo('charity', 2, 900, 700),
      photo('charity', 3, 900, 700),
      photo('education', 1, 900, 700),
      photo('medical', 5, 900, 700),
      photo('events', 0, 900, 700),
    ],
    services: services([
      ['قفة رمضان', 'توزيع منتظم على الأسر المسجلة.'],
      ['دعم التمدرس', 'محافظ وأدوات مدرسية للتلاميذ المعوزين.'],
      ['التطوع', 'انضم لفريقنا في المبادرات القادمة.'],
      ['التبرع', 'كل مساهمة تُوجَّه إلى مشروع محدد.'],
    ]),
    products: products('charity', [
      ['قفة رمضان', 0, 'برامج', 'مواد غذائية أساسية لأسرة كاملة.'],
      ['دعم التمدرس', 0, 'برامج', 'محفظة وأدوات مدرسية لتلميذ.'],
      ['كسوة الشتاء', 0, 'برامج', 'ملابس وأغطية للأسر المحتاجة.'],
      ['مشروع الماء', 0, 'مشاريع', 'تجهيز نقطة ماء في المناطق النائية.'],
    ]),
  },
  events: {
    name: 'شركة تنظيم الفعاليات',
    tagline: 'فعالية تُنسى، بتفاصيل تُحفظ',
    description: 'ننظّم مؤتمرات وندوات ومعارض وافتتاحات: من الفكرة إلى التنفيذ الكامل بإدارة دقيقة.',
    category: 'تنظيم فعاليات',
    hours: 'بموعد مسبق: 09:00 – 18:00',
    cover: photo('events', 0, 1600, 1000),
    gallery: [
      photo('events', 1, 900, 700),
      photo('events', 2, 900, 700),
      photo('events', 3, 900, 700),
      photo('wedding', 0, 900, 700),
      photo('office', 2, 900, 700),
      photo('construction', 0, 900, 700),
    ],
    services: services([
      ['مؤتمرات وندوات', 'إدارة كاملة للبرنامج والضيوف والتقنية.'],
      ['معارض', 'تصميم الأجنحة وتنظيم الزوار واللوجستيك.'],
      ['افتتاحات', 'تنظيم يوم الافتتاح مع تغطية إعلامية.'],
      ['إدارة يوم الفعالية', 'فريق منسق يتابع كل تفصيل لحظة بلحظة.'],
    ]),
    products: products('events', [
      ['تنظيم مؤتمر', 120000, 'مؤتمرات', 'قاعة، تقنية، ضيافة وإدارة كاملة.', photo('events', 3, 800, 800)],
      ['معرض تجاري', 90000, 'معارض', 'أجنحة وتنظيم زوار ولوجستيك.', photo('events', 1, 800, 800)],
      ['حفل افتتاح', 70000, 'افتتاحات', 'تنظيم يوم الافتتاح مع تغطية إعلامية.', photo('events', 0, 800, 800)],
      ['إدارة يوم فعالية', 45000, 'إدارة', 'فريق منسق يتابع كل التفاصيل.', photo('office', 2, 800, 800)],
      ['تغطية إعلامية', 30000, 'إعلام', 'تصوير فوتوغرافي وفيديو ومونتاج.', photo('wedding', 0, 800, 800)],
    ]),
  },
  digital: {
    name: 'متجر أفق الرقمي',
    tagline: 'أصول رقمية جاهزة لتنطلق',
    description: 'متجر منتجات رقمية يقدّم قوالب احترافية، كتباً إلكترونية، دورات تدريبية وأدوات جاهزة للاستخدام، مع تحميل فوري وترخيص واضح ودعم كامل.',
    category: 'منتجات رقمية',
    hours: 'دعم على مدار الساعة',
    cover: photo('design', 0, 1600, 1000),
    gallery: [
      photo('design', 1, 900, 700),
      photo('design', 2, 900, 700),
      photo('office', 0, 900, 700),
      photo('office', 1, 900, 700),
      photo('tech', 1, 900, 700),
      photo('education', 1, 900, 700),
    ],
    services: services([
      ['قوالب احترافية', 'قوالب مواقع وعروض وهوية بصرية قابلة للتعديل.'],
      ['كتب إلكترونية', 'أدلة عملية في التسويق والتصميم وإدارة الأعمال.'],
      ['دورات تدريبية', 'دروس مسجلة مع ملفات تطبيقية وشهادة إتمام.'],
      ['دعم بعد الشراء', 'إجابات سريعة وتحديثات مجانية للمنتجات.'],
    ]),
    products: products('design', [
      ['قالب موقع معرض أعمال', 4500, 'قوالب', 'قالب احترافي متجاوب مع 6 صفحات وملفات مصدرية.', photo('design', 0, 800, 800)],
      ['حزمة هوية بصرية كاملة', 12000, 'قوالب', 'شعار ودليل ألوان وقوالب سوشيال جاهزة.', photo('design', 1, 800, 800)],
      ['دليل التسويق الرقمي PDF', 2500, 'كتب', 'دليل عملي من 80 صفحة مع خطط جاهزة للتطبيق.', photo('office', 1, 800, 800)],
      ['دورة تصميم واجهات UI/UX', 18000, 'دورات', '12 ساعة فيديو مع مشاريع تطبيقية وشهادة إتمام.', photo('tech', 0, 800, 800)],
      ['حزمة أيقونات ورسومات', 3500, 'أدوات', 'أكثر من 300 أيقونة SVG قابلة للتعديل.', photo('design', 2, 800, 800)],
      ['قالب عرض تقديمي احترافي', 6500, 'قوالب', '60 شريحة أنيقة قابلة للتخصيص بسهولة.', photo('education', 1, 800, 800)],
    ], 0),
  },
  gym: {
    name: 'نادي أوريكس الرياضي',
    tagline: 'قوة، انضباط، ورفاهية',
    description: 'نادٍ رياضي فاخر يقدّم أحدث الأجهزة، حصصاً جماعية متنوعة ومدربين معتمدين، مع مساحات استرخاء واستشفاء لتحقيق أفضل نسخة من نفسك.',
    category: 'نادي رياضي فاخر',
    hours: 'يومياً: 06:00 – 23:00',
    cover: photo('fitness', 0, 1600, 1000),
    gallery: [
      photo('fitness', 1, 900, 700),
      photo('fitness', 2, 900, 700),
      photo('fitness', 3, 900, 700),
      photo('fitness', 4, 900, 700),
      photo('person', 2, 900, 700),
      photo('office', 0, 900, 700),
    ],
    services: services([
      ['قوة وتضخيم', 'أوزان حرة وأجهزة متكاملة مع برنامج تدريجي.'],
      ['لياقة وكارديو', 'حصص عالية الكثافة لحرق الدهون وتقوية القلب.'],
      ['يوغا ومرونة', 'جلسات هادئة لتحسين التوازن والاسترخاء.'],
      ['تدريب شخصي', 'متابعة فردية مع مدرب معتمد وخطط مخصصة.'],
    ]),
    products: products('fitness', [
      ['عضوية شهرية', 4500, 'شهري', 'دخول غير محدود لمدة شهر مع جميع المرافق.'],
      ['عضوية ربع سنوية', 12000, '3 أشهر', 'توفير 10% مع دخول غير محدود وحصص جماعية.'],
      ['عضوية سنوية', 40000, 'سنوي', 'أفضل قيمة مع مدرب شخصي وجلسة تقييم.'],
    ], 2),
    team: [
      { name: 'ياسين بلقاسم', role: 'مدرب قوة', specialty: 'التضخيم والرفع', experience: '10 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'ليلى حداد', role: 'مدربة يوغا', specialty: 'المرونة والاستشفاء', experience: '7 سنوات', photoUrl: photo('woman', 2, 700, 800) },
      { name: 'مراد تميمي', role: 'مدرب لياقة', specialty: 'الكارديو وHIIT', experience: '8 سنوات', photoUrl: photo('person', 3, 700, 800) },
    ],
  },
  boutique: {
    name: 'دار الأناقة',
    tagline: 'أزياء ومجوهرات فاخرة',
    description: 'دار أزياء ومجوهرات تجمع بين الحرفية اليدوية والتصميم المعاصر: إصدارات محدودة، مجوهرات مصنوعة يدوياً وخدمة تسوق شخصية.',
    category: 'أزياء ومجوهرات فاخرة',
    hours: 'السبت – الخميس: 10:00 – 19:00',
    cover: photo('fashion', 0, 1600, 1000),
    gallery: [
      photo('fashion', 1, 900, 1100),
      photo('fashion', 2, 900, 900),
      photo('fashion', 3, 900, 900),
      photo('fashion', 4, 900, 900),
      photo('fashion', 5, 900, 900),
      photo('beauty', 0, 900, 900),
    ],
    services: services([
      ['قطع حصرية', 'إصدارات محدودة لا تتكرر بكميات كبيرة.'],
      ['مجوهرات يدوية', 'قطع من الذهب والأحجار الكريمة بصناعة يدوية.'],
      ['تفصيل حسب الطلب', 'خدمة تفصيل على المقاس خلال أسبوعين.'],
      ['تسوق شخصي', 'مستشار أناقة يرافقك في اختيار إطلالتك.'],
    ]),
    products: products('fashion', [
      ['فستان سهرة حريري', 32000, 'أزياء', 'فستان طويل بحرير طبيعي وقصة خالدة.', photo('fashion', 1, 800, 1000)],
      ['طقم كتان صيفي', 18500, 'أزياء', 'طقم من الكتان الفاخر بلون محايد.', photo('fashion', 3, 800, 1000)],
      ['عقد ذهبي بحجر العقيق', 48000, 'مجوهرات', 'عقد مصنوع يدوياً من الذهب وحجر العقيق.', photo('fashion', 2, 800, 1000)],
      ['أقراط لؤلؤ طبيعي', 22000, 'مجوهرات', 'أقراط أنيقة بلؤلؤ طبيعي وغلاف فضي.', photo('fashion', 4, 800, 1000)],
      ['حقيبة جلدية كلاسيكية', 27000, 'حقائب', 'حقيبة جلد طبيعي بتصميم يدوم طويلاً.', photo('fashion', 0, 800, 1000)],
      ['عطر عنبر الليل', 9500, 'عطور', 'عطر شرقي دافئ بمزيج العنبر والعود.', photo('beauty', 0, 800, 1000)],
    ], 1),
  },
  saas: {
    name: 'منصة أُفق السحابية',
    tagline: 'أدر أعمالك من مكان واحد',
    description: 'منصة سحابية متكاملة لإدارة المشاريع والفريق والفواتير، مع تقارير ذكية وأتمتة للمهام ودعم محلي على مدار الساعة.',
    category: 'منصة SaaS',
    hours: 'دعم: 24/7',
    cover: photo('office', 2, 1600, 1000),
    gallery: [
      photo('office', 0, 900, 700),
      photo('office', 1, 900, 700),
      photo('tech', 1, 900, 700),
      photo('tech', 2, 900, 700),
      photo('design', 1, 900, 700),
      photo('design', 2, 900, 700),
    ],
    services: services([
      ['إدارة المشاريع', 'خطط ومهام ومواعيد نهائية مع متابعة مباشرة.'],
      ['تعاون الفريق', 'أدوار وصلاحيات وتعليقات في مكان واحد.'],
      ['الفواتير والمدفوعات', 'فواتير احترافية وتذكير تلقائي بالدفع.'],
      ['تقارير ذكية', 'مؤشرات أداء ولوحات قابلة للتخصيص.'],
      ['أمان متقدم', 'تشفير كامل ونسخ احتياطي يومي.'],
      ['أتمتة المهام', 'قواعد تلقائية تختصر العمل المتكرر.'],
    ]),
    products: products('tech', [
      ['الخطة الأساسية', 2900, 'شهرياً', 'للمستقلين والفرق الصغيرة: حتى 5 مستخدمين.', photo('tech', 0, 800, 800)],
      ['خطة النمو', 6900, 'شهرياً', 'للشركات النامية: حتى 20 مستخدماً وتقارير متقدمة.', photo('office', 1, 800, 800)],
      ['خطة المؤسسات', 14900, 'شهرياً', 'للمؤسسات: مستخدمون غير محدودين ودعم أولوية.', photo('office', 2, 800, 800)],
    ], 0),
  },
  bistro: {
    name: 'مطعم لؤلؤة الشرق',
    tagline: 'نكهات متوسطية بلمسة معاصرة',
    description: 'مطعم فاخر يقدّم مأكولات متوسطية معاصرة بمكونات موسمية طازجة، في أجواء دافئة وخدمة راقية، مع إمكانية حجز الطاولات والمناسبات الخاصة.',
    category: 'مطعم فاخر',
    hours: 'يومياً: 12:00 – 23:00',
    cover: photo('food', 0, 1600, 1000),
    gallery: [
      photo('food', 1, 900, 900),
      photo('food', 2, 900, 900),
      photo('food', 3, 900, 900),
      photo('food', 4, 900, 900),
      photo('food', 5, 900, 900),
      photo('food', 6, 900, 900),
    ],
    services: services([
      ['مأكولات موسمية', 'قائمة تتغيّر مع الموسم ومكونات طازجة يومياً.'],
      ['أطباق الشيف', 'أطباق موقّعة تجمع بين التقليد والابتكار.'],
      ['مناسبات خاصة', 'قاعة خاصة وقوائم مخصصة للأعراس والاجتماعات.'],
      ['خدمة راقية', 'فريق خدمة يعتني بكل تفصيل خلال زيارتك.'],
    ]),
    products: products('food', [
      ['حمص بالكمأة', 1200, 'مقبلات', 'حمص كريمي بزيت الزيتون والكمأة.', photo('food', 1, 800, 800)],
      ['برشوتة بالبوراتا', 1800, 'مقبلات', 'خبز محمص طازج مع بوراتا وطماطم كرزية.', photo('food', 2, 800, 800)],
      ['لحم بقري مشوي', 4200, 'أطباق رئيسية', 'لحم بقري طري مع صلصة الفلفل والخضار المشوية.', photo('food', 3, 800, 800)],
      ['سمك دورادو بالليمون', 3800, 'أطباق رئيسية', 'سمك طازج مشوي مع الليمون والأعشاب.', photo('food', 4, 800, 800)],
      ['ريزوتو الفطر', 2900, 'أطباق رئيسية', 'أرز كريمي بفطر بري وجبن بارميزان.', photo('food', 5, 800, 800)],
      ['كيك الشوكولاتة الداكنة', 1500, 'حلويات', 'كيك شوكولاتة غني مع صوص الكراميل.', photo('food', 6, 800, 800)],
      ['عصير رمان طازج', 700, 'مشروبات', 'عصير رمان طبيعي بدون سكر مضاف.', photo('food', 7, 800, 800)],
    ], 0),
    team: [
      { name: 'كريم بن علي', role: 'الشيف التنفيذي', specialty: 'المطبخ المتوسطي', experience: '15 سنة', photoUrl: photo('person', 0, 700, 800) },
      { name: 'سلمى بوزيد', role: 'شيف الحلويات', specialty: 'الحلويات الفرنسية', experience: '9 سنوات', photoUrl: photo('woman', 3, 700, 800) },
    ],
  },
  agency: {
    name: 'وكالة نبض الإبداع',
    tagline: 'استراتيجيات تسويق تصنع الفرق',
    description: 'وكالة تسويق رقمي متخصصة في بناء العلامات التجارية، إدارة الحملات الإعلانية وصناعة المحتوى الذي يحقق نتائج قابلة للقياس.',
    category: 'وكالة تسويق رقمي',
    hours: 'الأحد – الخميس: 09:00 – 18:00',
    cover: photo('design', 0, 1600, 1000),
    gallery: [
      photo('design', 1, 900, 700),
      photo('design', 2, 900, 700),
      photo('design', 3, 900, 700),
      photo('office', 0, 900, 700),
      photo('office', 1, 900, 700),
      photo('design', 4, 900, 700),
    ],
    services: services([
      ['استراتيجية تسويقية', 'تحليل السوق والجمهور وبناء خطة قابلة للقياس.'],
      ['إدارة السوشيال ميديا', 'محتوى يومي وتفاعل حقيقي مع جمهورك.'],
      ['إعلانات مدفوعة', 'حملات Meta وGoogle محسّنة لأفضل عائد.'],
      ['تحسين محركات البحث', 'SEO تقني ومحتوى يجذب زيارات مستهدفة.'],
      ['هوية بصرية', 'شعار ودليل ألوان وتصاميم متسقة.'],
      ['تحليلات وتقارير', 'تقارير شهرية واضحة بمؤشرات حقيقية.'],
    ]),
    team: [
      { name: 'ياسمين بلقاسم', role: 'مديرة الاستراتيجية', specialty: 'التخطيط التسويقي', experience: '10 سنوات', photoUrl: photo('woman', 0, 700, 800) },
      { name: 'وليد سعدي', role: 'مدير الإعلانات', specialty: 'Meta & Google Ads', experience: '8 سنوات', photoUrl: photo('person', 3, 700, 800) },
      { name: 'هدى رحماني', role: 'مديرة الإبداع', specialty: 'المحتوى والهوية البصرية', experience: '7 سنوات', photoUrl: photo('woman', 1, 700, 800) },
    ],
  },
  cleaning: {
    name: 'شركة البيت النظيف',
    tagline: 'منزل نظيف بلا عناء',
    description: 'شركة متخصصة في تنظيف المنازل والمكاتب وصيانتها، بفريق موثوق ومواد صديقة للبيئة وضمان رضا كامل.',
    category: 'تنظيف وصيانة منزلية',
    hours: 'السبت – الخميس: 08:00 – 18:00',
    cover: photo('estate', 0, 1600, 1000),
    gallery: [
      photo('estate', 1, 900, 700),
      photo('estate', 2, 900, 700),
      photo('estate', 3, 900, 700),
      photo('estate', 4, 900, 700),
      photo('office', 0, 900, 700),
      photo('estate', 5, 900, 700),
    ],
    services: services([
      ['تنظيف المنازل', 'تنظيف دوري كامل للغرف والمطبخ والحمامات.'],
      ['تنظيف عميق', 'تنظيف تفصيلي للزوايا والأجهزة والأسطح.'],
      ['تنظيف المكاتب', 'عقود تنظيف يومية أو أسبوعية للشركات.'],
      ['تنظيف السجاد', 'غسيل وتجفيف السجاد والموكيت بأجهزة حديثة.'],
      ['صيانة منزلية', 'إصلاحات كهربائية وسباكة بسيطة.'],
      ['تعقيم', 'تعقيم شامل بالبخار للمساحات والأسطح.'],
    ]),
    products: products('estate', [
      ['تنظيف أساسي', 4500, 'شقة صغيرة', 'غرفة وصالة والمطبخ والحمام، فريق من شخصين.', photo('estate', 0, 800, 800)],
      ['تنظيف عميق', 9000, 'شقة متوسطة', 'تنظيف تفصيلي كامل مع الأجهزة والزوايا.', photo('estate', 1, 800, 800)],
      ['باقة الفيلا', 15000, 'فيلا', 'فريق من 4 أفراد مع تنظيف السجاد والتعقيم.', photo('estate', 2, 800, 800)],
    ], 1),
  },
  'car-showroom-dz': {
    name: 'معرض التنين الأحمر — سيارات صينية بالجزائر',
    tagline: 'سيارات صينية بأسعار الجزائر وتقسيط ميسّر',
    description:
      'معرض متخصص في السيارات الصينية بالجزائر: جيتور، جيلي، بيستون وكيا بيكانتو بأسعار السوق الرسمية، مع ضمان المصنع، تسهيلات في الدفع واستلام فوري.',
    category: 'معرض سيارات صينية',
    hours: 'السبت – الخميس: 09:00 – 19:00',
    cover: 'https://aos-tech.store/showroom/jetour-dashing-blue.jpg',
    gallery: [
      '/showroom/jetour-dashing-blue.jpg',
      '/showroom/jetour-x70-plus-front.jpg',
      '/showroom/jetour-x90-plus-white.jpg',
      '/showroom/jetour-traveler.jpg',
      '/showroom/bestune-t99.jpg',
      '/showroom/geely-coolray-rear.jpg',
    ],
    services: services([
      ['بيع نقدي وتقسيط', 'تسعير واضح وأقساط شهرية مريحة مع بنوك شريكة.'],
      ['ضمان المصنع', 'ضمان رسمي حتى 5 سنوات أو 100 ألف كلم.'],
      ['صيانة وقطع غيار', 'ورشة معتمدة وقطع غيار أصلية متوفرة دائماً.'],
      ['تأمين شامل', 'تأمين ضد جميع المخاطر بأسعار تنافسية.'],
      ['تسجيل وترقيم', 'نتكفل بكل إجراءات الترقيم والتسجيل بدل عنك.'],
      ['توصيل السيارة', 'تسليم السيارة في 58 ولاية خلال أيام.'],
    ]),
    products: products('cars', [
      ['كيا بيكانتو 2025', 2590000, 'اقتصادية', 'سيارة المدينة المثالية: استهلاك منخفض وقطع غيار متوفرة.', photo('car', 1, 800, 800)],
      ['جيلي كولراي 2025', 4390000, 'SUV', 'محرك 1.5 تيربو، تصميم عصري وأداء قوي على الطريق.', '/showroom/geely-coolray-rear.jpg'],
      ['جيتور داشينغ 2025', 4890000, 'SUV', 'تصميم رياضي، شاشة 10 بوصة وكاميرا محيطية 360°.', '/showroom/jetour-dashing-blue.jpg'],
      ['بيستون T99 2025', 5400000, 'SUV فاخرة', 'محرك 2.0 تيربو، مقاعد جلدية وتجهيزات كاملة.', '/showroom/bestune-t99.jpg'],
      ['جيتور X70 بلس 2025', 5690000, 'عائلية 7 مقاعد', 'محرك 1.5 تيربو وناقل أوتوماتيكي، الأكثر طلباً للعائلات.', '/showroom/jetour-x70-plus-front.jpg'],
      ['جيتور X90 بلس 2025', 5990000, 'عائلية كبيرة', 'مساحة واسعة لسبعة مقاعد ومحرك 2.0 تيربو قوي.', '/showroom/jetour-x90-plus-white.jpg'],
      ['جيتور ترافلر 2025', 6900000, '4x4', 'دفع رباعي بملامح خشنة، مثالي للصحراء والطرق الوعرة.', '/showroom/jetour-traveler.jpg'],
    ], 1),
    team: [
      { name: 'سفيان بوعزة', role: 'مدير المعرض', specialty: 'مبيعات السيارات الصينية', experience: '11 سنة', photoUrl: photo('person', 0, 700, 800) },
      { name: 'أمينة قاسمي', role: 'مستشارة مبيعات', specialty: 'التقسيط والتمويل', experience: '6 سنوات', photoUrl: photo('woman', 2, 700, 800) },
      { name: 'ياسين حمداني', role: 'مسؤول ما بعد البيع', specialty: 'الضمان والصيانة', experience: '8 سنوات', photoUrl: photo('person', 2, 700, 800) },
    ],
  },
};

/* -------------------------------------------------------------------------
 * Category demos for new catalog templates
 *
 * Several new templates reuse a layout family but need business-appropriate
 * demo copy, otherwise a car-wash preview would show a home-cleaning company.
 * These seeds keep the shared layout while giving each trade a credible name,
 * services and photos.
 * ---------------------------------------------------------------------- */

interface DemoIdentity {
  name: string;
  tagline: string;
  category: string;
  description?: string;
  hours?: string;
  services?: RenderService[];
  products?: RenderProduct[];
  team?: RenderTeamMember[];
}

function addDemoIdentities(base: DemoSeed, identities: Record<string, DemoIdentity>): void {
  for (const [slug, identity] of Object.entries(identities)) {
    DEMO[slug] = {
      ...base,
      name: identity.name,
      tagline: identity.tagline,
      category: identity.category,
      description: identity.description || base.description,
      hours: identity.hours || base.hours,
      services: identity.services || base.services,
      products: identity.products || base.products,
      team: identity.team || base.team,
    };
  }
}

const TRADE_SEED: DemoSeed = {
  name: 'شركة الخدمات السريعة',
  tagline: 'خدمة احترافية تصلك أينما كنت',
  description: 'فريق تقني متخصص في الصيانة والإصلاح للمنازل والمحلات، بتدخل سريع وأسعار واضحة وضمان على كل خدمة.',
  category: 'خدمات منزلية',
  hours: 'السبت – الخميس: 08:00 – 19:00',
  cover: photo('construction', 3, 1600, 1000),
  gallery: photos('construction', 6, 900, 700, 1),
  services: services([
    ['تدخل سريع', 'فريقنا يصلك في نفس اليوم ويشخّص المشكلة بدقة قبل بدء العمل.'],
    ['إصلاح بضمان', 'إصلاح احترافي بمواد وقطع أصلية مع ضمان مكتوب على الأشغال.'],
    ['عقود صيانة', 'برامج صيانة دورية للمنازل والمحلات بأسعار شهرية واضحة.'],
    ['أسعار شفافة', 'عرض سعر مفصل قبل التنفيذ دون مصاريف مفاجئة.'],
  ]),
};

addDemoIdentities(TRADE_SEED, {
  'translation-company': {
    name: 'مكتب اللسان للترجمة',
    tagline: 'كلماتك تصل كما تقصدها',
    category: 'ترجمة وتفسير',
    description: 'مكتب ترجمة معتمد يقدم ترجمة قانونية وتقنية وفورية، مع تصديق الوثائق وتسليم في الآجال المتفق عليها.',
    services: services([
      ['ترجمة قانونية', 'ترجمة العقود والوثائق الرسمية بدقة معتمدة.'],
      ['ترجمة تقنية', 'مصطلحات تقنية وطبية موحدة لفريقك ومشاريعك.'],
      ['ترجمة فورية', 'مترجمون محترفون للاجتماعات والمؤتمرات.'],
      ['تصديق الوثائق', 'متابعة التصديق والتوثيق لدى الجهات المختصة.'],
    ]),
  },
  'plumbing-service': {
    name: 'شركة الماء الصافي',
    tagline: 'تسريب اليوم… حل دائم غداً',
    category: 'سباكة وصرف',
    services: services([
      ['تسليك المجاري', 'معالجة الانسدادات بأجهزة حديثة دون إتلاف الأنابيب.'],
      ['إصلاح التسريبات', 'كشف دقيق للتسريبات وإصلاحها مع ضمان.'],
      ['سخانات المياه', 'تركيب وصيانة السخانات الغازية والكهربائية.'],
      ['أدوات صحية', 'تركيب الأحواض والمراحيض والخلاطات باحترافية.'],
    ]),
  },
  'electrician-service': {
    name: 'نور المدينة للكهرباء',
    tagline: 'كهرباء آمنة بلا انقطاع',
    category: 'كهرباء وصيانة',
    services: services([
      ['تركيبات كهربائية', 'تمديدات ولوحات كهربائية مطابقة لمعايير السلامة.'],
      ['صيانة الشبكات', 'تشخيص الأعطال وإصلاح الشبكات والأجهزة.'],
      ['إنارة LED', 'حلول إنارة موفرة للمنزل والمحل والورشة.'],
      ['أنظمة الأمان', 'تركيب قواطع الحماية وأنظمة التأريض.'],
    ]),
  },
  'pest-control': {
    name: 'درع الوقاية',
    tagline: 'بيئة نظيفة بلا حشرات',
    category: 'مكافحة حشرات',
    description: 'شركة مكافحة حشرات وقوارض تعالج المنازل والمطاعم والمكاتب بمواد معتمدة ومتابعة دورية.',
    services: services([
      ['مكافحة الحشرات الزاحفة', 'معالجة آمنة للمنازل والمطاعم والمكاتب.'],
      ['مكافحة القوارض', 'خطة شاملة للمراقبة والمكافحة مع سد منافذ الدخول.'],
      ['تعقيم الوقاية', 'مواد معتمدة وآمنة على الأطفال والحيوانات الأليفة.'],
      ['متابعة دورية', 'زيارات متابعة للتأكد من استمرار النتيجة.'],
    ]),
  },
  'moving-service': {
    name: 'نقل الأمين',
    tagline: 'ننقل أثاثك بكل عناية',
    category: 'نقل وتخزين',
    description: 'شركة نقل أثاث ومكاتب مع فك وتغليف وتركيب وتخزين مؤقت، وفريق يحافظ على ممتلكاتك.',
    services: services([
      ['نقل المنازل', 'فك وتغليف ونقل وتركيب الأثاث في اليوم نفسه.'],
      ['نقل المكاتب', 'تجهيز ونقل مكاتبكم دون توقف النشاط.'],
      ['تخزين مؤقت', 'مستودعات نظيفة وآمنة بعقود شهرية مرنة.'],
      ['فك وتركيب', 'فريق نجارة متخصص للأثاث القابل للفك.'],
    ]),
  },
  landscaping: {
    name: 'حدائق الواحة',
    tagline: 'مساحات خضراء تنبض بالحياة',
    category: 'تنسيق حدائق',
    description: 'شركة تنسيق حدائق تصمم وترعى المساحات الخضراء: زراعة، عشب، ري وصيانة دورية.',
    services: services([
      ['تصميم الحدائق', 'مخططات عصرية تناسب مساحة منزلك أو مشروعك.'],
      ['زراعة الأشجار', 'اختيار وزراعة نباتات مناسبة للمناخ المحلي.'],
      ['عشب طبيعي وصناعي', 'تركيب وصيانة عشب أخضر طوال السنة.'],
      ['صيانة دورية', 'ري وتقليم وتسميد بزيارات منتظمة.'],
    ]),
  },
});

const AUTO_CARE_SEED: DemoSeed = {
  name: 'مركز العناية بالسيارات',
  tagline: 'سيارتك في أيدٍ أمينة',
  description: 'مركز متخصص في صيانة وتنظيف وتلميع السيارات، بفريق تقني وأجهزة حديثة ومواعيد مرنة.',
  category: 'خدمات سيارات',
  hours: 'السبت – الخميس: 08:00 – 18:00',
  cover: photo('car', 2, 1600, 1000),
  gallery: photos('car', 6, 900, 700, 1),
  services: services([
    ['فحص شامل', 'تشخيص إلكتروني دقيق قبل أي إصلاح.'],
    ['تغيير الزيت والفلاتر', 'زيوت أصلية وفلاتر مناسبة لمحرك سيارتك.'],
    ['فرامل وإطارات', 'فحص وتغيير آمن مع ضبط التوازن.'],
    ['تكييف السيارة', 'تنظيف وشحن وصيانة نظام التكييف.'],
  ]),
};

addDemoIdentities(AUTO_CARE_SEED, {
  'automotive-service': {
    name: 'مركز الروّاد للسيارات',
    tagline: 'صيانة دقيقة تعيد لسيارتك قوتها',
    category: 'صيانة سيارات',
  },
  'car-wash': {
    name: 'لمعة الأناقة',
    tagline: 'غسيل احترافي يعيد لها اللمعان',
    category: 'غسيل وتلميع سيارات',
    services: services([
      ['غسيل خارجي', 'غسيل يدوي آمن مع تجفيف وتلميع سريع.'],
      ['تنظيف داخلي', 'تنظيف المقاعد والسجاد وتعقيم المقصورة.'],
      ['تلميع وحماية', 'تلميع الطلاء وطبقة حماية تدوم أشهراً.'],
      ['غسيل المحرك', 'تنظيف المحرك بمواد آمنة على الأجزاء الكهربائية.'],
    ]),
  },
});

const PRO_SEED: DemoSeed = {
  name: 'مكتب الاستشارات المهنية',
  tagline: 'خبرة ترافقك في كل خطوة',
  description: 'فريق من الخبراء يقدم استشارات دقيقة ومتابعة عملية للأفراد والشركات، بسرية تامة ومواعيد مرنة.',
  category: 'خدمات مهنية',
  hours: 'الأحد – الخميس: 08:30 – 17:00',
  cover: photo('office', 0, 1600, 1000),
  gallery: photos('office', 6, 900, 700, 1),
  services: services([
    ['استشارة أولية', 'جلسة تشخيص لفهم وضعك وأهدافك قبل أي التزام.'],
    ['متابعة دورية', 'تقارير واضحة واجتماعات متابعة حسب الحاجة.'],
    ['تمثيل ومتابعة', 'نتكفل بالإجراءات والمتابعة نيابة عنك.'],
    ['سرية تامة', 'حماية كاملة لبياناتك وملفاتك.'],
  ]),
};

addDemoIdentities(PRO_SEED, {
  'accounting-office': {
    name: 'مكتب الميزان للمحاسبة',
    tagline: 'أرقامك في أيدٍ خبيرة',
    category: 'محاسبة ومالية',
    description: 'مكتب محاسبة ومراجعة يرافق الشركات الصغيرة والمتوسطة في مسك الحسابات والتصريحات والإيداع السنوي.',
    services: services([
      ['مسك الحسابات', 'تنظيم يومية ودفاتر المحاسبة بدقة.'],
      ['التصريحات الضريبية', 'إعداد وإيداع التصريحات في آجالها.'],
      ['الإيداع السنوي', 'إعداد القوائم المالية والإيداع لدى الجهات المختصة.'],
      ['مراجعة الحسابات', 'تدقيق داخلي يكشف الأخطاء قبل أن تكلفك.'],
    ]),
  },
  'financial-advisor': {
    name: 'مستشار الاستثمار',
    tagline: 'قرارات مالية أكثر ثقة',
    category: 'استشارات مالية',
    description: 'مستشار مالي يساعد الأفراد والعائلات على الادخار والاستثمار والتخطيط للتقاعد بحلول واضحة.',
    services: services([
      ['خطة ادخار', 'ميزانية شخصية وهدف ادخار واقعي.'],
      ['استثمار', 'توزيع محفظة يناسب أهدافك ومخاطرك.'],
      ['تأمين', 'حماية عائلتك وممتلكاتك من المفاجآت.'],
      ['تقاعد', 'تحضير مالي هادئ لمرحلة التقاعد.'],
    ]),
  },
  'insurance-company': {
    name: 'شركة الأمان لتأمين السيارات',
    tagline: 'تغطية شاملة بسعر عادل',
    category: 'تأمين سيارات',
    description: 'شركة تأمين سيارات تقدم تغطية شاملة وضد الغير ومساعدة على الطريق وتعويضاً سريعاً بملف بسيط.',
    services: services([
      ['تأمين شامل', 'تغطية الحوادث والسرقة والأضرار بشرط واضح.'],
      ['تأمين ضد الغير', 'الحد الأدنى القانوني بسعر مناسب.'],
      ['مساعدة على الطريق', 'سطحة ومساعدة فورية عند العطل.'],
      ['تعويض سريع', 'ملف بسيط ومتابعة حتى استلام التعويض.'],
    ]),
  },
});

const WEB_SEED: DemoSeed = {
  name: 'استوديو الويب',
  tagline: 'مواقع سريعة تبيع نيابة عنك',
  description: 'استوديو رقمي يصمم ويطور مواقع وتطبيقات سريعة، بهوية واضحة وتجربة استخدام مريحة ودعم مستمر.',
  category: 'تطوير ويب',
  hours: 'الأحد – الخميس: 09:00 – 18:00',
  cover: photo('tech', 2, 1600, 1000),
  gallery: photos('design', 6, 900, 700, 1),
  services: services([
    ['تصميم واجهات', 'تصميم UI/UX يركز على العميل ويحول الزائر إلى طلب.'],
    ['تطوير المواقع', 'مواقع سريعة ومتجاوبة مع لوحة تحكم سهلة.'],
    ['متاجر إلكترونية', 'بيع أونلاين مع دفع وتوصيل وإدارة مخزون.'],
    ['دعم وتحسين', 'متابعة بعد الإطلاق وتحسين السرعة والظهور.'],
  ]),
};

addDemoIdentities(WEB_SEED, {
  'web-development': {
    name: 'استوديو الويب',
    tagline: 'مواقع سريعة تبيع نيابة عنك',
    category: 'تطوير ويب',
  },
  'content-writer': {
    name: 'قلم المحتوى',
    tagline: 'كلمات تصنع الثقة وتبيع',
    category: 'كتابة محتوى',
    description: 'كاتب محتوى محترف ينتج مقالات SEO ونصوصاً تسويقية وإعلانية واضحة تحوّل الزائر إلى عميل.',
    services: services([
      ['مقالات SEO', 'محتوى مفيد يستهدف كلمات يبحث عنها عملاؤك.'],
      ['محتوى تسويقي', 'نصوص صفحات ورسائل بريد تدفع للتصرف.'],
      ['نصوص إعلانية', 'عبارات قصيرة قوية لحملات التواصل والإعلانات.'],
      ['تحرير وتدقيق', 'مراجعة لغوية وأسلوبية قبل النشر.'],
    ]),
  },
});

addDemoIdentities(DEMO.restaurant, {
  pizzeria: {
    name: 'بيتزا نابولي',
    tagline: 'عجينة طازجة من الفرن الحجري',
    category: 'مطعم بيتزا',
    description: 'مطعم بيتزا إيطالي يقدم بيتزا بعجينة طازجة، معكرونة، مقبلات وحلويات، مع طلب سريع وتوصيل.',
    services: services([
      ['عجينة طازجة يومياً', 'عجينة تُحضّر في المطعم وتُخبز في فرن حجري.'],
      ['مكونات إيطالية', 'جبن وطماطم وزيت زيتون مختارة بعناية.'],
      ['طلب وتوصيل', 'اطلب عبر واتساب واستلم طلبك ساخناً.'],
    ]),
    products: products('food', [
      ['بيتزا مارغريتا', 1200, 'بيتزا', 'طماطم، موزاريلا طازجة وريحان.'],
      ['بيتزا بيبروني', 1500, 'بيتزا', 'سلامي حار، موزاريلا وصلصة طماطم.'],
      ['بيتزا الخضار', 1300, 'بيتزا', 'فلفل، زيتون، مشروم وطماطم كرزية.'],
      ['معكرونة ألفريدو', 1100, 'معكرونة', 'صلصة كريمية، دجاج مشوي وبارميزان.'],
      ['تيراميسو', 600, 'حلويات', 'طبقات قهوة ومسكربوني محضّرة يومياً.'],
    ]),
  },
  'delivery-service': {
    name: 'مطبخ وتوصيل البحر الأزرق',
    tagline: 'طلبك ساخن إلى بابك',
    category: 'مطعم وتوصيل',
    description: 'مأكولات بحرية ومشاوي تُحضّر عند الطلب وتوصلك ساخنة خلال 30 إلى 45 دقيقة داخل المدينة.',
    services: services([
      ['توصيل سريع', 'خلال 30 إلى 45 دقيقة داخل المدينة.'],
      ['طلبات عائلية', 'أطباق وأحجام تناسب العائلة والمناسبات.'],
      ['دفع عند الاستلام', 'ادفع نقداً عند وصول طلبك.'],
    ]),
  },
});

addDemoIdentities(DEMO.bistro, {
  'coffee-cafe': {
    name: 'مقهى الرصيف',
    tagline: 'قهوة مختصة وحلويات طازجة',
    category: 'مقهى ووجبات خفيفة',
    description: 'مقهى يقدم قهوة مختصة، مشروبات باردة، ساندويتشات وحلويات طازجة في جو هادئ.',
    services: services([
      ['قهوة مختصة', 'حبوب محمصة طازجة ووصفات قهوة متنوعة.'],
      ['حلويات يومية', 'كرواسون وحلويات تُخبز كل صباح.'],
      ['وجبات خفيفة', 'ساندويتشات وسلطات طازجة طوال اليوم.'],
    ]),
    products: products('food', [
      ['إسبريسو مزدوج', 250, 'قهوة', 'تحميص متوسط ونكهة كاكاو.'],
      ['لاتيه مثلج', 450, 'مشروبات باردة', 'حليب طازج وثلج مع قهوة مختصة.'],
      ['كابتشينو', 350, 'قهوة', 'رغوة حليب ناعمة وتوازن مثالي.'],
      ['كرواسون لوز', 300, 'حلويات', 'مخبوز طازج محشو بكريمة اللوز.'],
      ['ساندويتش دجاج', 650, 'ساندويتشات', 'خبز طازج، دجاج مشوي وصوص خاص.'],
    ]),
  },
});

addDemoIdentities(DEMO.fitness, {
  'personal-trainer': {
    name: 'المدرب الشخصي',
    tagline: 'برنامجك الرياضي على مقاسك',
    category: 'تدريب شخصي',
    description: 'مدرب شخصي معتمد يصمم برامج تدريب وتغذية فردية مع متابعة أسبوعية داخل القاعة أو أونلاين.',
    services: services([
      ['تقييم أولي', 'قياس اللياقة وتحديد الأهداف قبل الانطلاق.'],
      ['برنامج تدريبي', 'خطة تمارين فردية تناسب مستواك وجدولك.'],
      ['تغذية ومتابعة', 'توجيه غذائي ومتابعة أسبوعية للنتائج.'],
    ]),
    products: products('fitness', [
      ['حصة تجريبية', 1500, 'تدريب', 'تقييم أولي وحصة تدريب فردية.'],
      ['8 حصص شخصية', 12000, 'تدريب', 'برنامج فردي ومتابعة أسبوعية.'],
      ['متابعة أونلاين', 6000, 'متابعة', 'خطة تدريب وغذاء مع تواصل مباشر.'],
    ]),
  },
  'dance-studio': {
    name: 'استوديو الرقص',
    tagline: 'حركة، إيقاع وثقة',
    category: 'رقص',
    description: 'استوديو رقص يقدم حصصاً جماعية للأطفال والكبار في الرقص المعاصر والسالسا والرقص الشرقي.',
    services: services([
      ['حصص للمبتدئين', 'تأسيس حركي خطوة بخطوة في مجموعات صغيرة.'],
      ['حصص للأطفال', 'برنامج ممتع يبني الثقة والتناسق الحركي.'],
      ['عروض ومناسبات', 'تحضير choreographies للعروض والأعراس.'],
    ]),
    products: products('fitness', [
      ['حصص السالسا', 2500, 'سالسا', 'حصص أسبوعية للمبتدئين والمتقدمين.'],
      ['رقص معاصر', 3000, 'معاصر', 'تقنيات الحركة والتعبير المسرحي.'],
      ['رقص شرقي', 2500, 'شرقي', 'حصص نسائية مع مدربة محترفة.'],
      ['حصص الأطفال', 2000, 'أطفال', 'تأسيس حركي ومتعة في مجموعات صغيرة.'],
    ]),
  },
  'yoga-studio': {
    name: 'استوديو اليوغا',
    tagline: 'تنفّس أعمق وعقل أهدأ',
    category: 'يوغا وتأمل',
    description: 'استوديو يوغا وتأمل يقدم حصصاً صباحية ومسائية للمبتدئين والمتقدمين في جو هادئ.',
    services: services([
      ['حصص صباحية', 'بداية هادئة لليوم مع تمارين تنفس ووضعيات.'],
      ['تأمل موجه', 'جلسات قصيرة لتهدئة الذهن وتقليل التوتر.'],
      ['حصص فردية', 'برنامج مخصص حسب حالتك وأهدافك.'],
    ]),
    products: products('fitness', [
      ['يوغا هاثا', 2500, 'يوغا', 'وضعيات أساسية وتنفس واعٍ.'],
      ['تأمل موجه', 2000, 'تأمل', 'جلسات قصيرة لتهدئة الذهن.'],
      ['يوغا علاجية', 3000, 'علاجي', 'حصص فردية لتحسين المرونة وتخفيف الألم.'],
      ['اشتراك شهري', 8000, 'اشتراك', 'دخول غير محدود لحصص المجموعة.'],
    ]),
  },
});

addDemoIdentities(DEMO.portfolio, {
  'video-production': {
    name: 'استوديو الفيلم',
    tagline: 'قصص تُروى بالصورة',
    category: 'إنتاج فيديو',
    description: 'استوديو إنتاج فيديو ينجز إعلانات، أفلاماً تعريفية وتغطية فعاليات من الكتابة إلى المونتاج.',
    services: services([
      ['كتابة وسيناريو', 'فكرة إبداعية وسيناريو واضح قبل التصوير.'],
      ['تصوير احترافي', 'فريق وكاميرات وإضاءة مناسبة لكل مشروع.'],
      ['مونتاج وتصحيح ألوان', 'مونتاج سريع ولمسة سينمائية نهائية.'],
    ]),
    products: products('events', [
      ['فيلم تعريفي للشركة', 45000, 'فيلم مؤسسي', 'كتابة، تصوير ومونتاج فيلم تعريفي.'],
      ['إعلان تجاري', 60000, 'إعلان', 'فكرة إبداعية وتصوير احترافي لإعلان قصير.'],
      ['تغطية فعالية', 30000, 'تغطية', 'تصوير ومونتاج ملخص الفعالية في اليوم التالي.'],
    ]),
  },
});

/* -------------------------------------------------------------------------
 * Distinct identities for brand templates that share a layout family.
 *
 * The layout templates already carry their own demo seeds. Every brand
 * template that reuses a layout gets its own name, copy, services, products
 * and team here so no two gallery cards read as the same business.
 * ---------------------------------------------------------------------- */

addDemoIdentities(DEMO.agency, {
  'bold-branding': {
    name: 'استوديو برق للهوية البصرية',
    tagline: 'هوية جريئة تُرى قبل أن تُقرأ',
    category: 'هوية بصرية وعلامات تجارية',
    description:
      'استوديو متخصص في بناء الهويات البصرية الجريئة للعلامات الشابة: شعار، نظام ألوان وخطوط، دليل استخدام وحملات إطلاق تصنع حضوراً لا يُنسى.',
    hours: 'الأحد – الخميس: 09:00 – 18:00',
    services: services([
      ['هوية بصرية كاملة', 'شعار ونظام ألوان وخطوط ودليل استخدام متكامل.'],
      ['تصميم الشعارات', 'أفكار مميزة قابلة للتطبيق على كل الوسائط.'],
      ['نظام ألوان وخطوط', 'لوحة ألوان متناسقة وخطوط عربية ولاتينية.'],
      ['دليل العلامة التجارية', 'قواعد واضحة تحفظ اتساق علامتك في كل مادة.'],
      ['تصميم التغليف', 'علب وتغليف يلفت الأنظار على الرف.'],
      ['حملات الإطلاق', 'مواد إعلانية متكاملة لإطلاق علامتك الجديدة.'],
    ]),
    team: [
      { name: 'ريم بوعلام', role: 'مديرة الإبداع', specialty: 'الهوية البصرية', experience: '9 سنوات', photoUrl: photo('woman', 0, 700, 800) },
      { name: 'رضا مرزوق', role: 'مصمم جرافيك', specialty: 'الشعارات والتغليف', experience: '6 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'مهدي قاسمي', role: 'استراتيجي علامة', specialty: 'تموضع العلامات الشابة', experience: '5 سنوات', photoUrl: photo('person', 2, 700, 800) },
    ],
  },
  'digital-marketing': {
    name: 'وكالة موجة للسوشيال ميديا',
    tagline: 'محتوى يجذب… وحملات تبيع',
    category: 'تسويق رقمي وسوشيال ميديا',
    description:
      'وكالة متخصصة في إدارة صفحات التواصل الاجتماعي والإعلانات الممولة: خطة محتوى شهرية، تصوير وتصميم، وحملات Meta وTikTok بعائد قابل للقياس.',
    hours: 'الأحد – الخميس: 09:00 – 18:00',
    services: services([
      ['إدارة صفحات التواصل', 'تقويم محتوى شهري ونشر منظم على كل المنصات.'],
      ['إعلانات Meta وTikTok', 'استهداف دقيق واختبار إعلانات لخفض تكلفة الطلب.'],
      ['إنشاء المحتوى والتصوير', 'فيديو قصير وتصوير منتجات جاهز للنشر.'],
      ['تصميم المنشورات', 'قوالب بصرية متسقة مع هوية علامتك.'],
      ['حملات المؤثرين', 'اختيار المؤثرين المناسبين وإدارة التعاون.'],
      ['تقارير وتحليلات', 'تقرير شهري واضح بالنتائج والتوصيات.'],
    ]),
    team: [
      { name: 'إيمان شرفي', role: 'مديرة الحملات', specialty: 'استراتيجية المحتوى', experience: '8 سنوات', photoUrl: photo('woman', 1, 700, 800) },
      { name: 'أكرم بلعيد', role: 'صانع محتوى', specialty: 'الفيديو القصير', experience: '5 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'طارق مسعودي', role: 'مدير إعلانات', specialty: 'Meta & TikTok Ads', experience: '6 سنوات', photoUrl: photo('person', 3, 700, 800) },
    ],
  },
  'seo-services': {
    name: 'منصة صدارة لمحركات البحث',
    tagline: 'تصدّر نتائج البحث بثقة',
    category: 'تحسين محركات البحث SEO',
    description:
      'فريق SEO يساعد الشركات على الظهور في الصفحة الأولى: تدقيق تقني، بحث كلمات مفتاحية، تحسين المحتوى وبناء روابط نظيفة مع تقارير شهرية واضحة.',
    hours: 'الأحد – الخميس: 09:00 – 18:00',
    services: services([
      ['تدقيق SEO تقني', 'فحص شلّ كامل للموقع وإصلاح الأخطاء التي تعيق الفهرسة.'],
      ['بحث الكلمات المفتاحية', 'اختيار كلمات تجلب عملاء حقيقيين لا زيارات فقط.'],
      ['تحسين المحتوى', 'تحديث الصفحات والمدونة لتطابق نية الباحث.'],
      ['بناء الروابط', 'روابط نظيفة من مواقع موثوقة في مجالك.'],
      ['تحسين السرعة والتجربة', 'موقع أسرع وتجربة أفضل على الهاتف.'],
      ['تقارير وترتيب الكلمات', 'متابعة شهرية لمراكز كلماتك وحركة الزيارات.'],
    ]),
    team: [
      { name: 'سهام قندوز', role: 'مديرة تحسين البحث', specialty: 'استراتيجية SEO', experience: '10 سنوات', photoUrl: photo('woman', 2, 700, 800) },
      { name: 'وليد قاسمي', role: 'محلل SEO', specialty: 'SEO التقني والبيانات', experience: '6 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'نصر الدين حمادي', role: 'كاتب محتوى', specialty: 'محتوى موجّه للبحث', experience: '5 سنوات', photoUrl: photo('person', 1, 700, 800) },
    ],
  },
});

addDemoIdentities(DEMO.hotel, {
  'airbnb-property': {
    name: 'دار الضيافة — شقق مفروشة',
    tagline: 'إقامة تشبه البيت… وأناقة الفندق',
    category: 'شقق ومنازل للكراء',
    description:
      'شقق وفيلات مفروشة للكراء اليومي والأسبوعي، نظيفة ومجهزة بالكامل، مع استقبال مرن وحجز سريع عبر واتساب.',
    hours: 'استقبال يومي: 08:00 – 22:00',
    services: services([
      ['شقق مفروشة', 'شقق نظيفة ومجهزة بالكامل للمسافرين والعائلات.'],
      ['فيلات للعائلات', 'فيلات واسعة مع حديقة ومواقف خاصة.'],
      ['كراء يومي وأسبوعي', 'أسعار مرنة مع خصم للإقامة الأسبوعية.'],
      ['تنظيف وخدمة دورية', 'تنظيف بين الحجوزات وتبديل الملاءات.'],
      ['واي فاي ومواقف', 'إنترنت سريع وموقف خاص لكل شقة.'],
    ]),
    products: products('hotel', [
      ['شقة استوديو — ليلة', 5500, 'شقق', 'استوديو مجهز بمطبخ صغير وحمام خاص.'],
      ['شقة غرفتين — ليلة', 8500, 'شقق', 'غرفتا نوم وصالة واسعة مع شرفة.'],
      ['فيلا عائلية — ليلة', 16000, 'فيلات', 'فيلا بثلاث غرف وحديقة خاصة.'],
      ['شقة مفروشة — أسبوع', 45000, 'باقات', 'إقامة أسبوعية كاملة مع تنظيف.'],
      ['فيلا مع مسبح — يوم', 28000, 'فيلات', 'فيلا فاخرة بمسبح ومساحة للعائلة.'],
      ['باقة 3 ليال', 21000, 'باقات', 'ثلاث ليال في شقة غرفتين مع إفطار.'],
    ], 1),
    team: [
      { name: 'خديجة بوعزة', role: 'مديرة الاستقبال', specialty: 'استقبال الضيوف', experience: '7 سنوات', photoUrl: photo('woman', 0, 700, 800) },
      { name: 'بلال شريف', role: 'مسؤول الحجوزات', specialty: 'الحجوزات والتنسيق', experience: '5 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'أمينة زروق', role: 'مسؤولة التنظيف', specialty: 'النظافة وتجهيز الشقق', experience: '6 سنوات', photoUrl: photo('woman', 2, 700, 800) },
    ],
  },
  'hotel-resort': {
    name: 'منتجع الواحة الأزرق',
    tagline: 'شمس، بحر وراحة لا تنتهي',
    category: 'منتجع سياحي عائلي',
    description:
      'منتجع عائلي على البحر يضم غرفاً وشاليهات، مسابح، نادياً للأطفال وأنشطة ترفيهية، مع إقامة شاملة وعروض موسمية.',
    hours: 'على مدار الساعة',
    services: services([
      ['شاليهات وغرف عائلية', 'إقامة مريحة للعائلات بإطلالة على البحر أو الحديقة.'],
      ['مسبح وسبا', 'مسابح للكبار والأطفال وعلاجات استرخاء.'],
      ['مطعم ومقهى', 'مأكولات محلية وعالمية مع إفطار مفتوح.'],
      ['نادٍ للأطفال وأنشطة', 'برنامج ترفيهي يومي بإشراف مختصين.'],
      ['رياضات مائية', 'تجديف وركوب أمواج و شاطئ خاص مجهز.'],
    ]),
    products: products('hotel', [
      ['شاليه عائلي — ليلة', 18000, 'شاليهات', 'شاليه بغرفتين وشرفة مطلة على المسبح.'],
      ['غرفة مزدوجة — ليلة', 9500, 'غرف', 'غرفة أنيقة مع شرفة وإفطار.'],
      ['جناح بإطلالة بحرية', 22000, 'أجنحة', 'جناح واسع مع صالة صغيرة.'],
      ['إقامة شاملة 3 ليال', 65000, 'باقات', 'تشمل الطعام والمشروبات والأنشطة.'],
      ['باقة عائلة — نهاية الأسبوع', 48000, 'باقات', 'غرفتان متصلتان لنهاية أسبوع كاملة.'],
      ['دخول يومي للمسبح', 2500, 'يومي', 'وصول إلى المسبح والشاطئ ليوم كامل.'],
    ], 0),
    team: [
      { name: 'رشيد عيساوي', role: 'مدير المنتجع', specialty: 'الإدارة السياحية', experience: '12 سنة', photoUrl: photo('person', 0, 700, 800) },
      { name: 'وفاء لعروسي', role: 'مديرة الضيافة', specialty: 'خدمات النزلاء', experience: '8 سنوات', photoUrl: photo('woman', 1, 700, 800) },
      { name: 'سامي بوعلام', role: 'منسق الأنشطة', specialty: 'الترفيه والرياضات المائية', experience: '6 سنوات', photoUrl: photo('person', 1, 700, 800) },
    ],
  },
});

addDemoIdentities(DEMO.showroom, {
  'auto-tuning': {
    name: 'جراج التعديل — قطع غيار وأداء',
    tagline: 'سيارتك… بقوة وقدرة على التميز',
    category: 'قطع غيار وتعديل سيارات',
    description:
      'جراج متخصص في قطع الغيار والاكسسوارات وتعديل أداء السيارات: تجهيزات أصلية، تركيبات دقيقة، وأنظمة صوت وإضاءة تناسب كل موديل.',
    hours: 'السبت – الخميس: 09:00 – 19:00',
    services: services([
      ['قطع غيار أصلية', 'قطع أصلية ومضمونة لجميع الماركات الشائعة.'],
      ['تعديل الأداء', 'ضبط المحرك والعادم لاستخراج أداء أفضل.'],
      ['اكسسوارات وإضاءة', 'جنوط، تظليل وأنظمة إضاءة LED عصرية.'],
      ['تركيب وضبط', 'تركيب احترافي مع اختبار قبل التسليم.'],
    ]),
    products: products('car', [
      ['باقة تعديل الأداء', 85000, 'تعديل', 'ضبط المحرك والعادم وفحص كامل للأداء.'],
      ['تركيب جنوط رياضية 18"', 62000, 'جنوط', 'أربعة جنوط ألمنيوم مع موازنة.'],
      ['نظام صوت متكامل', 45000, 'اكسسوارات', 'مكبرات ومضخم صوتي وتنظيم داخلي.'],
      ['تظليل وعزل حراري', 18000, 'اكسسوارات', 'تظليل حراري عازل للأشعة فوق البنفسجية.'],
      ['إضاءة LED متقدمة', 15000, 'إضاءة', 'مصابيح أمامية وخلفية بتركيب دقيق.'],
      ['صيانة دورية شاملة', 12000, 'صيانة', 'زيت وفلاتر وفحص شامل للسيارة.'],
    ], 1),
    team: [
      { name: 'جمال بوقرة', role: 'مدير الجراج', specialty: 'ميكانيك وتعديل', experience: '11 سنة', photoUrl: photo('person', 0, 700, 800) },
      { name: 'حمزة مرابط', role: 'فني تعديل', specialty: 'العادم والإلكترونيك', experience: '7 سنوات', photoUrl: photo('person', 2, 700, 800) },
      { name: 'نسيمة بلقاسم', role: 'مسؤولة القطع', specialty: 'قطع الغيار والطلبات', experience: '5 سنوات', photoUrl: photo('woman', 0, 700, 800) },
    ],
  },
  'tire-service': {
    name: 'مركز الإطارات المتخصص',
    tagline: 'إطارات آمنة… وتركيب في دقائق',
    category: 'بيع وتركيب إطارات',
    description:
      'متجر إطارات لجميع أنواع السيارات: بيع وتركيب وموازنة وفحص ضغط الهواء، بضمان على المنتج وخدمة سريعة دون موعد مسبق.',
    hours: 'يومياً: 08:00 – 20:00',
    services: services([
      ['بيع الإطارات', 'إطارات صيفية وشتوية وجميع المقاسات.'],
      ['التركيب والموازنة', 'تركيب دقيق وموازنة إلكترونية للعجلات.'],
      ['فحص ضغط الهواء', 'فحص مجاني وضبط ضغط الإطارات.'],
      ['تخزين الإطارات', 'تخزين موسمي آمن لأطقمك في مستودعنا.'],
    ]),
    products: products('car', [
      ['طقم 4 إطارات سياحية', 68000, 'إطارات', 'إطارات مقاس 205/55R16 بضمان المصنع.'],
      ['إطار شتوي 195/65R15', 21000, 'إطارات', 'تماسك ممتاز على الطرق المبللة.'],
      ['إطار 4x4 265/65R17', 29000, 'إطارات', 'إطار متين للطرق الوعرة والرمال.'],
      ['موازنة وضبط الزوايا', 3500, 'خدمات', 'موازنة إلكترونية وضبط اتجاه العجلات.'],
      ['تخزين طقم إطارات — موسم', 9000, 'خدمات', 'تخزين نظيف مع فحص عند الإرجاع.'],
      ['فحص وضبط ضغط — إطار', 500, 'خدمات', 'فحص سريع للضغط والنقشة.'],
    ], 3),
    team: [
      { name: 'فؤاد بن عمر', role: 'مدير المركز', specialty: 'مبيعات الإطارات', experience: '9 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'يوسف حمداني', role: 'فني تركيب', specialty: 'الموازنة والتركيب', experience: '6 سنوات', photoUrl: photo('person', 3, 700, 800) },
      { name: 'إكرام سعدي', role: 'مستشارة إطارات', specialty: 'اختيار الإطار المناسب', experience: '4 سنوات', photoUrl: photo('woman', 1, 700, 800) },
    ],
  },
});

addDemoIdentities(DEMO.bakery, {
  'bakery-patisserie': {
    name: 'حلويات الأصيل التقليدية',
    tagline: 'حلاوة التراث في كل قضمة',
    category: 'حلويات تقليدية ومخبوزات',
    description:
      'محل حلويات تقليدية يقدم البقلاوة والمقروط وكعب الغزال والفطائر المحشوة، مخبوزة يومياً وفق وصفات أصيلة.',
    hours: 'يومياً: 07:00 – 22:00',
    services: services([
      ['حلويات تقليدية', 'بقلاوة ومقروط وكعب الغزال بالسمن الأصيل.'],
      ['فطائر ومعجنات', 'فطائر مالحة ومحشوة طازجة كل صباح.'],
      ['طلبات المناسبات', 'كواعب وأطباق حلويات للأعراس والمناسبات.'],
    ]),
    products: products('bakery', [
      ['المقروط بالتمر — 1 كغ', 1800, 'مقروط', 'مقروط تقليدي محشو بمعجون التمر.'],
      ['كعب الغزال باللوز — 1 كغ', 2800, 'حلويات', 'كعب الغزال المحشو باللوز والعسل.'],
      ['بقلاوة جزائرية — 1 كغ', 2600, 'بقلاوة', 'طبقات رقيقة بالفستق والسمن الأصيل.'],
      ['الغريبية — 1 كغ', 1600, 'حلويات', 'غريبية هشة تذوب في الفم.'],
      ['فطائر محشوة — 6 قطع', 720, 'معجنات', 'فطائر بالجبن واللحم والخضر.'],
      ['تشكيلة عيد — 2 كغ', 4800, 'تشكيلات', 'أشهر الحلويات التقليدية في صينية واحدة.'],
    ], 0),
  },
});

addDemoIdentities(DEMO.portfolio, {
  'bold-portfolio': {
    name: 'استوديو الجرأة للهوية',
    tagline: 'تصميم لا يمر مرور الكرام',
    category: 'هوية بصرية وتصميم جرافيك',
    description:
      'استوديو تصميم جريء يصنع هويات وملصقات ومحتوى بصرياً عالي التأثير للعلامات التي تريد أن تُرى وتُتذكّر.',
    hours: 'الاثنين – الجمعة: 09:00 – 18:00',
    services: services([
      ['هوية بصرية جريئة', 'شعار ولوحة ألوان وأسلوب بصري لا يُنسى.'],
      ['تصميم الملصقات', 'ملصقات إعلانية وفنية بطباعة عالية الجودة.'],
      ['الإدارة الفنية', 'إشراف بصري كامل على حملتك الإعلانية.'],
      ['محتوى سوشيال', 'قوالب ومنشورات مفعمة بالحياة.'],
    ]),
    products: mixProducts(['design', 'photo', 'office'], [
      ['هوية لعلامة ملابس شبابية', 0, 'هوية', 'شعار جريء ونظام بصري متكامل.'],
      ['حملة إطلاق مطعم', 0, 'حملة', 'ملصقات ومنشورات وإعلانات الطريق.'],
      ['تصميم ألبوم موسيقي', 0, 'فن', 'غلاف وأعمال فنية مرتبطة بالألبوم.'],
      ['هوية مقهى مختص', 0, 'هوية', 'أكواب وتغليف ولافتة خارجية.'],
      ['ملصقات معرض فني', 0, 'ملصقات', 'سلسلة ملصقات كبيرة الحجم.'],
      ['دليل هوية كامل', 0, 'دليل', 'دليل استخدام من 40 صفحة.'],
    ]),
  },
  'dark-gallery': {
    name: 'غاليري الليل للفنون',
    tagline: 'فنون تلمع في العتمة',
    category: 'قاعة فنية ومعارض',
    description:
      'قاعة عرض مستقلة تحتضن أعمال الفنانين المعاصرين: معارض تصوير ولوحات وأعمال رقمية في فضاء داكن يبرز تفاصيل كل عمل.',
    hours: 'الثلاثاء – الأحد: 10:00 – 19:00',
    services: services([
      ['معارض مؤقتة', 'معرض جديد كل شهر لفنانين محليين ودوليين.'],
      ['عارض دائم', 'مجموعة دائمة من الأعمال الفنية المختارة.'],
      ['أمسيات ثقافية', 'لقاءات مع الفنانين وقراءات وعروض.'],
      ['تأطير وبيع الأعمال', 'خدمة تأطير احترافية وبيع موثّق للأعمال.'],
    ]),
    products: mixProducts(['photo', 'design', 'office'], [
      ['لوحة «ليل المدينة»', 45000, 'لوحات', 'عمل زيتي أصلي بإطار خشبي.'],
      ['صورة فوتوغرافية محدودة', 18000, 'تصوير', 'طبعة موقعة من 20 نسخة.'],
      ['عمل رقمي فني', 25000, 'فن رقمي', 'عمل رقمي بشهادة أصالة رقمية.'],
      ['نحت برونزي صغير', 38000, 'نحت', 'قطعة برونزية مصبوبة يدوياً.'],
      ['طبعة فنية موقعة', 12000, 'طبعات', 'طبعة عالية الدقة بإطار أسود.'],
      ['تأطير احترافي للوحة', 3500, 'خدمات', 'إطار متحفي مع زجاج مضاد للانعكاس.'],
    ]),
  },
  'elegant-portfolio': {
    name: 'بيت الأناقة للتصميم الداخلي',
    tagline: 'مساحات راقية تعبّر عنك',
    category: 'تصميم داخلي وديكور',
    description:
      'استوديو تصميم داخلي ينجز مساحات سكنية وتجارية أنيقة، من الفكرة والمخططات ثلاثية الأبعاد إلى اختيار الأثاث والإشراف الكامل.',
    hours: 'السبت – الخميس: 09:00 – 18:00',
    services: services([
      ['تصميم داخلي كامل', 'مخططات وتوزيع مساحات يلبي احتياجك.'],
      ['ديكور وتأثيث', 'اختيار الأثاث والألوان والإضاءة المناسبة.'],
      ['تصاميم ثلاثية الأبعاد', 'معاينة واقعية للنتيجة قبل التنفيذ.'],
      ['إشراف على التنفيذ', 'متابعة يومية للورشة حتى التسليم.'],
    ]),
    products: mixProducts(['estate', 'office'], [
      ['تصميم صالون فاخر', 0, 'سكني', 'توزيع عصري مع إضاءة وإكسسوارات.'],
      ['تأثيث فيلا كاملة', 0, 'فيلا', 'اختيار الأثاث لكل الغرف والصالونات.'],
      ['تصميم مطبخ عصري', 0, 'مطبخ', 'مخطط عملي مع خامات متينة.'],
      ['مكتب إداري أنيق', 0, 'تجاري', 'فضاء عمل مريح يعكس هوية الشركة.'],
      ['غرفة نوم رئيسية', 0, 'سكني', 'ألوان هادئة ومساحات تخزين ذكية.'],
      ['إشراف على التنفيذ', 0, 'خدمات', 'متابعة الورشة والتسليم النهائي.'],
    ]),
  },
  'graphic-design': {
    name: 'استوديو الخط واللون',
    tagline: 'جرافيك واضح يخدم الرسالة',
    category: 'تصميم جرافيك وهوية',
    description:
      'استوديو جرافيك متخصص في الشعارات والهويات البصرية والمطبوعات: بروشورات، تغليف، لوحات إعلانية ومحتوى بصري متكامل.',
    hours: 'الأحد – الخميس: 09:00 – 18:00',
    services: services([
      ['شعارات', 'شعار مميز وملائم لمجال عملك.'],
      ['هوية بصرية', 'نظام بصري متكامل لكل تطبيقات العلامة.'],
      ['مطبوعات وتغليف', 'بروشورات وبطاقات وتغليف جاهز للطباعة.'],
      ['تصميم سوشيال', 'قوالب منشورات متناسقة وسهلة الاستخدام.'],
    ]),
    products: mixProducts(['design', 'photo', 'office'], [
      ['تصميم شعار احترافي', 15000, 'شعارات', 'ثلاثة مقترحات مع التعديلات.'],
      ['هوية بصرية كاملة', 48000, 'هوية', 'شعار وألوان وقرطاسية وقوالب.'],
      ['بروشور 8 صفحات', 12000, 'مطبوعات', 'ملف جاهز للطباعة بصيغة عالية الدقة.'],
      ['تصميم تغليف منتج', 22000, 'تغليف', 'علبة متكاملة مع النصوص البصرية.'],
      ['حزمة 12 منشور سوشيال', 9000, 'سوشيال', 'قوالب قابلة للتعديل لكل المنصات.'],
      ['لوحة إعلانية', 18000, 'إعلانات', 'تصميم لوحة كبيرة بمقاسات الطباعة.'],
    ]),
  },
  'minimalist-portfolio': {
    name: 'استوديو المساحة البيضاء',
    tagline: 'أقل عناصر… أثر أكبر',
    category: 'تصميم مينيمالي وواجهات',
    description:
      'مصمم واجهات وتجارب مينيمالي يركز على الوضوح والتفاصيل: مواقع وتطبيقات وهوية رقمية بسيطة وسهلة الاستخدام.',
    hours: 'الاثنين – الجمعة: 09:00 – 17:00',
    services: services([
      ['تصميم واجهات UI', 'واجهات نظيفة تركز على المحتوى.'],
      ['تجربة المستخدم UX', 'تنظيم المسارات لتسهيل كل مهمة.'],
      ['هوية رقمية بسيطة', 'ألوان وخطوط وأنماط متسقة.'],
      ['أنظمة تصميم', 'مكونات قابلة لإعادة الاستخدام لفريقك.'],
    ]),
    products: mixProducts(['design', 'photo', 'office'], [
      ['موقع بسيط 5 صفحات', 45000, 'مواقع', 'تصميم وتطوير متجاوب وسريع.'],
      ['تطبيق موبايل — واجهات', 90000, 'تطبيقات', 'تصميم واجهات iOS وAndroid.'],
      ['نظام تصميم كامل', 60000, 'أنظمة', 'مكونات وأدلة استخدام لفريق المنتج.'],
      ['إعادة تصميم واجهة', 35000, 'UX', 'تحسين تجربة صفحة أو تطبيق قائم.'],
      ['هوية رقمية مبسطة', 25000, 'هوية', 'شعار وألوان وخطوط للاستخدام الرقمي.'],
      ['مراجعة تجربة مستخدم', 12000, 'UX', 'تقرير بأهم المشاكل والحلول المقترحة.'],
    ]),
  },
  storyteller: {
    name: 'حكايات — استوديو محتوى',
    tagline: 'نكتب قصصاً يبقى أثرها',
    category: 'كتابة محتوى ورواية قصص',
    description:
      'استوديو محتوى يساعد العلامات والأفراد على رواية قصصهم: مقالات، نصوص موقع، سكريبت فيديو وكتب رقمية بأسلوب أصيل.',
    hours: 'الأحد – الخميس: 09:00 – 18:00',
    services: services([
      ['كتابة مقالات', 'مقالات مفيدة ومتوافقة مع البحث.'],
      ['نصوص المواقع', 'صفحات تشرح عرضك وتقنع الزائر.'],
      ['سكريبت فيديو', 'نصوص مصورة لمقاطع قصيرة وطويلة.'],
      ['كتب إلكترونية', 'أدلة وكتب رقمية باسم علامتك.'],
    ]),
    products: mixProducts(['photo', 'design', 'office'], [
      ['مقال SEO احترافي', 3500, 'مقالات', 'مقال من 1000 كلمة مع بحث كلمات.'],
      ['قصة علامة تجارية', 25000, 'قصص', 'نص ميثاق العلامة وقصتها.'],
      ['نص موقع كامل', 30000, 'مواقع', 'صفحة رئيسية وخدمات ومن نحن.'],
      ['سكريبت فيديو تعريفي', 12000, 'فيديو', 'سكريبت مصور لمدة دقيقتين.'],
      ['كتاب إلكتروني 40 صفحة', 40000, 'كتب', 'كتاب مفيد مع تصميم وتنسيق.'],
      ['سلسلة 4 مقالات', 12000, 'مقالات', 'حزمة مقالات شهرية بأسعار مخفضة.'],
    ]),
  },
});

addDemoIdentities(DEMO.boutique, {
  'fashion-boutique': {
    name: 'بوتيك خيوط للأزياء',
    tagline: 'موديلات الموسم… بأناقة تليق بك',
    category: 'أزياء نسائية ورجالية',
    description:
      'بوتيك أزياء عصري يعرض تشكيلات موسمية نسائية ورجالية، بجودة أقمشة عالية وأسعار مناسبة، مع توصيل سريع وطلب عبر واتساب.',
    hours: 'السبت – الخميس: 10:00 – 20:00',
    services: services([
      ['تشكيلات موسمية', 'وصولات جديدة تناسب كل فصل.'],
      ['قطع رجالية', 'قمصان وبناطيل وإطلالات يومية أنيقة.'],
      ['إكسسوارات وأحذية', 'أحذية وحقائب تكمل إطلالتك.'],
      ['توصيل واستبدال', 'توصيل سريع مع إمكانية التبديل.'],
    ]),
    products: products('fashion', [
      ['فستان صيفي منقّش', 7500, 'نساء', 'قماش خفيف يناسب المناسبات اليومية.'],
      ['طقم قطن رجالي', 8500, 'رجال', 'قميص وبنطال بقصّة عصرية.'],
      ['حقيبة كتف عصرية', 4800, 'إكسسوارات', 'تصميم أنيق بمساحة عملية.'],
      ['حذاء رياضي خفيف', 6500, 'أحذية', 'نعل مريح مناسب لكل الأيام.'],
      ['جاكيت جينز', 9200, 'رجال', 'قطن متين بقصة مستقيمة.'],
      ['وشاح حريري', 2400, 'إكسسوارات', 'طبعة راقية تلائم عدة إطلالات.'],
    ], 0),
  },
  handcrafts: {
    name: 'بيت الحرف التقليدية',
    tagline: 'حرف أصيلة صنعتها الأيدي',
    category: 'صناعات يدوية تقليدية',
    description:
      'متجر للصناعات التقليدية المحلية: الزرابي، الفخار، النحاس والخشب المنقوش، من ورشات حرفيين جزائريين مباشرة إلى بيتك.',
    hours: 'السبت – الخميس: 09:00 – 18:00',
    services: services([
      ['زرابي تقليدية', 'زرابي منسوجة يدوياً بنقوش محلية.'],
      ['فخار وخزف', 'أواني فخارية مصنوعة ومزخرفة يدوياً.'],
      ['نحاس وفضة', 'صواني وأوانٍ منقوشة بأيدي حرفيين.'],
      ['خشب منقوش', 'صناديق وأثاث صغير بنقوش تقليدية.'],
    ]),
    products: mixProducts(['estate', 'design'], [
      ['زربية تقليدية 2×3م', 38000, 'زرابي', 'نسيج يدوي بألوان طبيعية.'],
      ['طقم فخار مزخرف', 6500, 'فخار', 'إبريق وكؤوس مزخرفة يدوياً.'],
      ['صينية نحاس منقوشة', 12000, 'نحاس', 'صينية كبيرة بنقوش تقليدية.'],
      ['صندوق خشب مرصّع', 14000, 'خشب', 'خشب صلب مع تطعيم بنحاس.'],
      ['جرة فخارية كبيرة', 8500, 'فخار', 'قطعة ديكور تقليدية للحائط أو المدخل.'],
      ['أواني فضة تقليدية', 26000, 'فضة', 'طقم شاي فضي بتشطيب يدوي.'],
    ]),
  },
  'jewelry-showroom': {
    name: 'مجوهرات الياقوت',
    tagline: 'لمعة تدوم… بلمسة خاصة',
    category: 'مجوهرات فاخرة',
    description:
      'معرض مجوهرات فاخر يقدم الذهب والفضة والألماس بتصاميم عصرية وتقليدية، مع خدمة التصميم حسب الطلب وضمان رسمي.',
    hours: 'السبت – الخميس: 10:00 – 19:00',
    services: services([
      ['ذهب وفضة', 'قطع من الذهب عيار 18 والفضة الإسترليني.'],
      ['ألماس وأحجار كريمة', 'أحجار معتمدة بشهادات جودة.'],
      ['تصميم حسب الطلب', 'تصميم قطعة خاصة تناسب مناسبتك.'],
      ['صيانة وتلميع', 'تنظيف وتلميع وإصلاح المجوهرات.'],
    ]),
    products: products('fashion', [
      ['عقد ذهب عيار 18', 95000, 'ذهب', 'عقد أنيق بوزن 12 غرام.'],
      ['خاتم ألماس', 145000, 'ألماس', 'ألماس معتمد بقطع لامع.'],
      ['سلسلة فضة رجالية', 18000, 'فضة', 'فضة إسترليني 925 بتصميم بسيط.'],
      ['أقراط زمرد', 72000, 'أحجار', 'زمرد طبيعي بإطار ذهبي.'],
      ['سوار ذهب مزدوج', 68000, 'ذهب', 'سوار قابل للتعديل بتشطيب مصقول.'],
      ['تصميم خاتم خاص', 25000, 'خدمات', 'رسم وتنفيذ قطعة حسب طلبك.'],
    ], 1),
  },
  'premium-lifestyle': {
    name: 'دار لوكس — أسلوب حياة فاخر',
    tagline: 'تفاصيل صغيرة… رقيّ لا يُضاهى',
    category: 'أزياء وأسلوب حياة فاخر',
    description:
      'دار أسلوب حياة فاخر تجمع الأزياء الراقية والحقائب الجلدية والعطور، بقطع مختارة بعناية وخدمة عملاء خاصة.',
    hours: 'السبت – الخميس: 10:00 – 20:00',
    services: services([
      ['أزياء فاخرة', 'قطع مختارة من أقمشة وخامات راقية.'],
      ['حقائب وجلود', 'حقائب جلد طبيعي بتشطيبات متينة.'],
      ['عطور مختارة', 'تركيبات شرقية وزهرية بثبات طويل.'],
      ['خدمة خاصة', 'استقبال موعد تسوق خاص مع مستشار أناقة.'],
    ]),
    products: products('fashion', [
      ['معطف صوف فاخر', 42000, 'أزياء', 'صوف طبيعي بقصة طويلة أنيقة.'],
      ['حقيبة جلد طبيعي', 36000, 'حقائب', 'جلد مدبوغ يدوياً بتفاصيل ذهبية.'],
      ['عطر شرقي خاص', 14500, 'عطور', 'عنبر وعود بثبات يدوم طوال اليوم.'],
      ['ساعة كلاسيكية', 58000, 'إكسسوارات', 'ساعة أنيقة بسوار جلد طبيعي.'],
      ['طقم إكسسوارات', 21000, 'إكسسوارات', 'محفظة وحزام بتشطيب متطابق.'],
      ['وشاح كشمير', 16000, 'أزياء', 'كشمير ناعم ومريح لكل الفصول.'],
    ], 2),
  },
});

addDemoIdentities(DEMO.cleaning, {
  'cleaning-service': {
    name: 'شركة الصفاء لتنظيف المكاتب',
    tagline: 'بيئة عمل نظيفة… إنتاجية أعلى',
    category: 'تنظيف شركات ومكاتب',
    description:
      'شركة تنظيف معتمدة متخصصة في المكاتب والشركات والمحلات: عقود شهرية، فريق مدرب ومواد آمنة مع تقارير جودة دورية.',
    hours: 'السبت – الخميس: 07:00 – 20:00',
    services: services([
      ['عقود تنظيف شهرية', 'زيارات منتظمة للمكاتب والشركات.'],
      ['تنظيف المكاتب والمحلات', 'تنظيف الأرضيات والمكاتب والمناطق المشتركة.'],
      ['تعقيم الأسطح', 'تعقيم يومي للمقابض والطاولات والأجهزة.'],
      ['تنظيف الزجاج والواجهات', 'تنظيف النوافذ والواجهات الزجاجية.'],
      ['تعقيم دورات المياه', 'مواد معتمدة وجدول تعقيم منتظم.'],
      ['صيانة خفيفة', 'تغيير المصابيح وإصلاحات بسيطة ضمن العقد.'],
    ]),
    products: products('office', [
      ['عقد مكتب صغير — شهري', 12000, 'عقود', 'زيارتان أسبوعياً للمكاتب الصغيرة.'],
      ['عقد شركة — شهري', 28000, 'عقود', 'تنظيف يومي للفضاءات الكبيرة.'],
      ['تنظيف عميق بعد التشطيب', 45000, 'خدمات خاصة', 'إزالة مخلفات البناء وتنظيف شامل.'],
    ], 0),
  },
});

addDemoIdentities(DEMO.clinic, {
  'dental-center': {
    name: 'مركز الابتسامة لطب الأسنان',
    tagline: 'ابتسامة صحية من أول زيارة',
    category: 'طب وتجميل الأسنان',
    description:
      'مركز متخصص في طب الأسنان يقدم حشوات وتبييض وتقويماً وزراعة بتقنيات حديثة وأجهزة تعقيم معتمدة، مع خطة علاج واضحة وأسعار شفافة.',
    hours: 'السبت – الخميس: 08:30 – 19:00',
    services: services([
      ['حشوات وتجميل', 'حشوات تجميلية وتلبيسات بلون السن الطبيعي.'],
      ['تبييض الأسنان', 'تبييض بالليزر بنتائج فورية وآمنة.'],
      ['تقويم وتركيبات', 'تقويم ثابت وشفاف وتركيبات ثابتة.'],
      ['زراعة الأسنان', 'زراعة بتخطيط رقمي وغرسات معتمدة.'],
    ]),
    products: products('clinic', [
      ['كشف وتشخيص أسنان', 1500, 'كشف', 'فحص شامل مع خطة علاج مقترحة.'],
      ['جلسة تبييض بالليزر', 18000, 'تجميل', 'تبييض آمن بجلسة واحدة.'],
      ['حشوة تجميلية', 4500, 'علاج', 'حشوة بلون السن مع تلميع.'],
      ['زراعة سن واحد', 75000, 'زراعة', 'غرسة أصلية مع التاج النهائي.'],
      ['تقويم أسنان شهري', 8000, 'تقويم', 'متابعة شهرية ضمن خطة التقويم.'],
    ], 1),
    team: [
      { name: 'د. لمياء بوزيد', role: 'طبيبة أسنان رئيسة', specialty: 'تجميل وزراعة الأسنان', experience: '11 سنة', photoUrl: photo('woman', 0, 700, 800) },
      { name: 'د. رياض حداد', role: 'أخصائي زراعة', specialty: 'جراحة الفم والزراعة', experience: '8 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'أمينة شريف', role: 'أخصائية تقويم', specialty: 'التقويم والتركيبات', experience: '6 سنوات', photoUrl: photo('woman', 1, 700, 800) },
    ],
  },
  hospital: {
    name: 'المستشفى الخاص الشفاء',
    tagline: 'رعاية متكاملة على مدار الساعة',
    category: 'مستشفى خاص',
    description:
      'مستشفى خاص مجهز بأقسام الاستعجالات والجراحة والولادة والأطفال والأشعة، بفريق طبي مقيم وخدمات إيواء مريحة.',
    hours: 'استعجالات: 24/7',
    services: services([
      ['استعجالات 24/7', 'فريق طبي مقيم كل أيام الأسبوع.'],
      ['جراحة وولادة', 'قاعات عمليات حديثة وقسم ولادة مجهز.'],
      ['طب الأطفال والأشعة', 'عيادات أطفال وتصوير طبي متكامل.'],
      ['إيواء طبي', 'غرف مريحة مع خدمة تمريض دائمة.'],
    ]),
    products: products('clinic', [
      ['استشارة أخصائي', 3000, 'استشارات', 'فحص طبي شامل مع تقرير مكتوب.'],
      ['حزمة تحاليل شاملة', 8500, 'تحاليل', 'أكثر من 30 تحليلاً مخبرياً.'],
      ['ولادة طبيعية — باقة', 45000, 'ولادة', 'متابعة ومبيت وغرفة خاصة.'],
      ['إقامة يومية بالغرفة', 6000, 'إيواء', 'غرفة فردية مع وجبات وتمريض.'],
      ['جلسة أشعة بالصدى', 4500, 'أشعة', 'تصوير بالصدى مع تقرير الطبيب.'],
    ], 2),
    team: [
      { name: 'د. كمال عيساوي', role: 'المدير الطبي', specialty: 'جراحة عامة', experience: '18 سنة', photoUrl: photo('person', 0, 700, 800) },
      { name: 'د. خديجة مرابط', role: 'رئيسة قسم الولادة', specialty: 'أمراض النساء والتوليد', experience: '14 سنة', photoUrl: photo('woman', 1, 700, 800) },
      { name: 'د. سفيان بلعيد', role: 'أخصائي استعجالات', specialty: 'طب الطوارئ', experience: '9 سنوات', photoUrl: photo('person', 1, 700, 800) },
    ],
  },
  'private-clinic': {
    name: 'عيادة النخبة الخاصة',
    tagline: 'رعاية شخصية دون انتظار',
    category: 'عيادة خاصة',
    description:
      'عيادة خاصة متعددة التخصصات توفر مواعيد مرنة واستشارات معمقة ومرافقة شخصية للمريض، مع تحاليل سريعة ومتابعة دورية.',
    hours: 'السبت – الخميس: 09:00 – 18:00',
    services: services([
      ['طب باطني', 'تشخيص ومتابعة الأمراض المزمنة.'],
      ['طب عام', 'استشارات عامة وفحوصات روتينية.'],
      ['تحاليل سريعة', 'نتائج مخبرية في نفس اليوم.'],
      ['متابعة دورية', 'برنامج متابعة شخصي لكل مريض.'],
    ]),
    products: products('clinic', [
      ['استشارة باطنية', 2500, 'استشارات', 'فحص وتقييم مع خطة متابعة.'],
      ['استشارة عامة', 1800, 'استشارات', 'كشف عام وتوجيه علاجي.'],
      ['تحاليل دم سريعة', 3500, 'تحاليل', 'نتائج خلال ساعات مع تفسير الطبيب.'],
      ['تخطيط القلب', 4000, 'فحوصات', 'تخطيط سريع مع تقرير مختصر.'],
      ['باقة فحص سنوي', 14000, 'باقات', 'استشارة وتحاليل وتخطيط قلب.'],
    ], 3),
    team: [
      { name: 'د. إلياس مصباح', role: 'أخصائي باطني', specialty: 'أمراض القلب والضغط', experience: '12 سنة', photoUrl: photo('person', 2, 700, 800) },
      { name: 'د. وهيبة قاسمي', role: 'طبيبة عامة', specialty: 'الطب العام والعائلة', experience: '8 سنوات', photoUrl: photo('woman', 2, 700, 800) },
      { name: 'سمية زروقي', role: 'ممرضة رئيسة', specialty: 'التمريض والمتابعة', experience: '7 سنوات', photoUrl: photo('woman', 3, 700, 800) },
    ],
  },
});

addDemoIdentities(DEMO.company, {
  'gradient-corporate': {
    name: 'شركة قمة التقنية',
    tagline: 'حلول رقمية تُسرّع نموك',
    category: 'شركة تقنية وحلول رقمية',
    description:
      'شركة تقنية تنجز الحلول الرقمية للشركات: أنظمة إدارة ومنصات حجز وتطبيقات موبايل وبنية سحابية، مع فريق تطوير ودعم مستمر.',
    hours: 'الأحد – الخميس: 08:30 – 17:30',
    services: services([
      ['تطوير أنظمة إدارية', 'أنظمة مخصصة لإدارة المخزون والطلبات والعملاء.'],
      ['تطبيقات موبايل', 'تطبيقات iOS وAndroid سريعة وسهلة.'],
      ['حلول سحابية', 'استضافة وترحيل بيانات ونسخ احتياطي آمن.'],
      ['دعم وصيانة', 'عقود دعم فني ومتابعة بعد الإطلاق.'],
    ]),
    products: products('tech', [
      ['نظام إدارة الطلبات', 180000, 'أنظمة', 'لوحة تحكم وتقارير وربط بالتوصيل.'],
      ['موقع تعريفي احترافي', 65000, 'مواقع', 'موقع سريع متجاوب مع لوحة تحكم.'],
      ['تطبيق حجز مواعيد', 220000, 'تطبيقات', 'تطبيق iOS وAndroid مع إشعارات.'],
      ['صيانة شبكات سنوية', 45000, 'دعم', 'متابعة شهرية وتدخل عند الأعطال.'],
      ['ترحيل البيانات للسحابة', 95000, 'سحابة', 'نقل آمن مع اختبارات نسخ احتياطي.'],
      ['استشارة تحول رقمي', 30000, 'استشارات', 'تشخيص وتحليل وخطة تنفيذية للتحول الرقمي.'],
    ], 0),
  },
});

addDemoIdentities(DEMO.digital, {
  'digital-products': {
    name: 'مكتبة القوالب الاحترافية',
    tagline: 'قوالب وأدوات جاهزة… انطلق اليوم',
    category: 'قوالب ومنتجات رقمية',
    description:
      'متجر رقمي للقوالب والأدوات الجاهزة: ملفات Excel، عروض تقديمية، برامج صغيرة وقوالب مواقع، بتحميل فوري وتحديثات مجانية.',
    hours: 'تحميل فوري: 24/7',
    services: services([
      ['قوالب Excel محاسبية', 'جداول فواتير وميزانيات جاهزة للتعديل.'],
      ['عروض PowerPoint', 'عروض احترافية لكل الاجتماعات.'],
      ['قوالب مواقع', 'قوالب صفحة هبوط وسيرة ذاتية.'],
      ['أدوات وأكواد جاهزة', 'برامج صغيرة تختصر المهام اليومية.'],
    ]),
    products: mixProducts(['design', 'tech', 'office'], [
      ['حزمة ملفات Excel للمحاسبة', 5200, 'إكسل', 'فواتير ومصاريف وتقارير شهرية.'],
      ['قالب فاتورة احترافي', 1800, 'إكسل', 'فاتورة تلقائية قابلة للتخصيص.'],
      ['80 شريحة عرض تقديمي', 6500, 'عروض', 'قوالب عصرية قابلة للتعديل.'],
      ['قائمة برامج متجر', 12000, 'برامج', 'أدوات صغيرة لإدارة الطلبات.'],
      ['قالب دعوة إلكترونية', 2200, 'قوالب', 'دعوة أنيقة قابلة للمشاركة.'],
      ['دليل Excel من الصفر PDF', 3500, 'كتب', 'دليل عملي بالصور والأمثلة.'],
    ]),
  },
});

addDemoIdentities(DEMO.store, {
  'ecommerce-dz': {
    name: 'متجر التقنية الجزائري',
    tagline: 'أحدث الأجهزة… بأسعار وتوصيل جزائري',
    category: 'متجر إلكترونيات للجزائر',
    description:
      'متجر إلكتروني جزائري متخصص في الأجهزة الإلكترونية والملحقات: أسعار بالدينار، دفع عند الاستلام، وتوصيل إلى 58 ولاية.',
    hours: 'السبت – الخميس: 09:00 – 19:00',
    services: services([
      ['الدفع عند الاستلام', 'تفحص منتجك ثم تدفع نقداً للموزع.'],
      ['توصيل 58 ولاية', 'توصيل سريع إلى باب منزلك خلال أيام.'],
      ['ضمان واستبدال', 'ضمان رسمي وإمكانية الاستبدال خلال أسبوع.'],
    ]),
    products: products('tech', [
      ['هاتف ذكي 128GB', 36000, 'هواتف', 'شاشة كبيرة وبطارية تدوم اليوم كاملاً.'],
      ['سماعات بلوتوث', 4200, 'ملحقات', 'عزل ضوضاء وبطارية تدوم 20 ساعة.'],
      ['شاحن سريع 45W', 2800, 'شواحن', 'شحن سريع آمن لعدة أجهزة.'],
      ['ساعة ذكية رياضية', 15000, 'أجهزة', 'متابعة النشاط والنوم ومقاومة للماء.'],
      ['مكبر صوت محمول', 6500, 'صوتيات', 'صوت قوي ومقاوم للماء للرحلات.'],
      ['لوحة مفاتيح لاسلكية', 3900, 'ملحقات', 'استجابة سريعة وتصميم نحيف.'],
    ], 3),
  },
  'vibrant-commerce': {
    name: 'متجر ألوان للسمعيات والألعاب',
    tagline: 'صوت أقوى… ولعب بلا حدود',
    category: 'سمعيات وملحقات ألعاب',
    description:
      'متجر متخصص في السماعات ومكبرات الصوت وملحقات الألعاب: منتجات أصلية بألوان عصرية، عروض أسبوعية وطلب سريع عبر واتساب.',
    hours: 'يومياً: 10:00 – 21:00',
    services: services([
      ['سماعات ومكبرات صوت', 'سماعات رأس ولاسلكية ومكبرات محمولة.'],
      ['ملحقات ألعاب', 'لوحات مفاتيح وفأرات وكراسي مريحة.'],
      ['عروض وتخفيضات', 'عروض أسبوعية على منتجات مختارة.'],
    ]),
    products: products('tech', [
      ['سماعة رأس للألعاب', 8900, 'سمعيات', 'صوت محيطي وميكروفون واضح.'],
      ['مكبر صوت بلوتوث', 5400, 'سمعيات', 'بطارية 12 ساعة وصوت قوي.'],
      ['لوحة مفاتيح RGB', 7200, 'ألعاب', 'مفاتيح ميكانيكية وإضاءة ملونة.'],
      ['فأرة ألعاب لاسلكية', 4600, 'ألعاب', 'حساسية عالية وبطارية طويلة.'],
      ['سماعات لاسلكية', 6800, 'سمعيات', 'عزل ضوضاء وجودة صوت عالية.'],
      ['كرسي ألعاب', 22000, 'ألعاب', 'دعم قطني وارتفاع قابل للضبط.'],
    ], 5),
  },
});

addDemoIdentities(DEMO.education, {
  'language-school': {
    name: 'مدرسة اللغات العالمية',
    tagline: 'افتح باباً إلى العالم بلغة جديدة',
    category: 'مدرسة لغات أجنبية',
    description:
      'مدرسة لغات متخصصة في الفرنسية والإنجليزية والإسبانية والألمانية، بدروس جماعية وخاصة ومحضري اختبارات معتمدين.',
    hours: 'السبت – الخميس: 09:00 – 19:00',
    services: services([
      ['اللغة الفرنسية', 'مستويات من A1 إلى B2 بمجموعات صغيرة.'],
      ['اللغة الإنجليزية', 'تأسيس ومحادثة وتحضير IELTS.'],
      ['الإسبانية والألمانية', 'دروس للمبتدئين والمتقدمين.'],
      ['تحضير الاختبارات', 'تدريب مكثف على نماذج الاختبارات.'],
    ]),
    products: products('education', [
      ['دورة فرنسية A1 — شهر', 12000, 'فرنسية', 'ثلاث حصص أسبوعياً مع كتاب المنهج.'],
      ['دورة إنجليزية B1', 28000, 'إنجليزية', 'مستوى كامل مع محادثة وتقييم.'],
      ['دروس عبر الإنترنت — شهر', 9000, 'أونلاين', 'حصص مباشرة أونلاين بجدول مرن.'],
      ['تحضير TCF', 35000, 'اختبارات', 'تدريب مكثف مع نماذج وتصحيح.'],
      ['دورة إسبانية للمبتدئين', 22000, 'إسبانية', 'أساسيات النطق والمحادثة اليومية.'],
    ], 0),
    team: [
      { name: 'هاجر بن حمودة', role: 'مديرة الدروس', specialty: 'المناهج وتقييم المستويات', experience: '9 سنوات', photoUrl: photo('woman', 1, 700, 800) },
      { name: 'نور الدين شريف', role: 'أستاذ إنجليزية', specialty: 'المحادثة والتحضير للاختبارات', experience: '7 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'كنزة عماري', role: 'أستاذة فرنسية', specialty: 'القواعد والكتابة', experience: '6 سنوات', photoUrl: photo('woman', 2, 700, 800) },
    ],
  },
  'online-courses': {
    name: 'منصة إتقان للتعلم عبر الإنترنت',
    tagline: 'تعلّم بوتيرتك من أي مكان',
    category: 'منصة دورات إلكترونية',
    description:
      'منصة دورات أونلاين تقدم مسارات مسجلة في البرمجة والتصميم والتسويق واللغات، مع اختبارات وشهادات إتمام ومتابعة من مدربين.',
    hours: 'منصة متاحة 24/7',
    services: services([
      ['دورات مسجلة', 'محتوى فيديو عالي الجودة تشاهده وقتما تريد.'],
      ['مسارات احترافية', 'مسار متكامل من المستوى الأول إلى المشروع.'],
      ['اختبارات وشهادات', 'تقييم عملي وشهادة إتمام قابلة للمشاركة.'],
      ['متابعة المدربين', 'أسئلة وأجوبة ومجتمع متعلمين.'],
    ]),
    products: products('education', [
      ['مسار تطوير الويب — 40 ساعة', 18000, 'برمجة', 'HTML وCSS وJavaScript مع مشاريع.'],
      ['دورة تصميم UI/UX', 15000, 'تصميم', 'من البحث إلى النموذج التفاعلي.'],
      ['دورة تسويق رقمي', 12000, 'تسويق', 'إعلانات ومحتوى وتحليلات عملية.'],
      ['دورة Excel متقدمة', 6500, 'مكتبي', 'الدوال والجداول والتقارير التفاعلية.'],
      ['اشتراك منصة سنوي', 32000, 'اشتراكات', 'وصول غير محدود لكل المسارات.'],
    ], 1),
    team: [
      { name: 'أميرة بوعلام', role: 'مديرة التعلم', specialty: 'تصميم المسارات التعليمية', experience: '8 سنوات', photoUrl: photo('woman', 3, 700, 800) },
      { name: 'بلال مرزوقي', role: 'مدرب برمجة', specialty: 'تطوير الويب', experience: '7 سنوات', photoUrl: photo('person', 2, 700, 800) },
      { name: 'سهام لعروسي', role: 'مدربة تصميم', specialty: 'UI/UX', experience: '5 سنوات', photoUrl: photo('woman', 0, 700, 800) },
    ],
  },
  'tutoring-service': {
    name: 'الدعم المدرسي — دروس خصوصية',
    tagline: 'دعم فردي… نتائج أفضل',
    category: 'دروس خصوصية ودعم مدرسي',
    description:
      'خدمة دروس خصوصية للابتدائي والمتوسط والثانوي في الرياضيات والفيزياء واللغات، داخل البيت أو عبر الإنترنت مع أساتذة مختصين.',
    hours: 'السبت – الخميس: 15:00 – 20:00',
    services: services([
      ['ابتدائي ومتوسط', 'تأسيس ودعم في كل المواد الأساسية.'],
      ['ثانوي وبكالوريا', 'مراجعة مكثفة وحل مواضيع سابقة.'],
      ['رياضيات وفيزياء', 'شرح مبسط وتمارين متدرجة.'],
      ['دعم في اللغات', 'عربية وفرنسية وإنجليزية بقواعد وتمارين.'],
    ]),
    products: products('education', [
      ['حصة دعم رياضيات', 1500, 'رياضيات', 'حصة فردية ساعة مع تمارين.'],
      ['باقة 8 حصص فيزياء', 11000, 'فيزياء', 'دعم شامل مع امتحانات تجريبية.'],
      ['دروس لغة عربية وفرنسية', 1300, 'لغات', 'حصة أسبوعية بقواعد وتعبير.'],
      ['تحضير البكالوريا — شهر', 18000, 'بكالوريا', 'مراجعة مكثفة كل المواد الأساسية.'],
      ['دعم منزلي فردي', 2200, 'منزلي', 'الأستاذ ينتقل إلى بيتك.'],
    ], 2),
    team: [
      { name: 'سميرة بن عمر', role: 'منسقة الدروس', specialty: 'متابعة التلاميذ', experience: '8 سنوات', photoUrl: photo('woman', 2, 700, 800) },
      { name: 'عبد النور قادري', role: 'أستاذ رياضيات', specialty: 'الثانوي والبكالوريا', experience: '10 سنوات', photoUrl: photo('person', 3, 700, 800) },
      { name: 'ريمة بوعزة', role: 'أستاذة فرنسية', specialty: 'القواعد والتعبير الكتابي', experience: '6 سنوات', photoUrl: photo('woman', 1, 700, 800) },
    ],
  },
});

addDemoIdentities(DEMO.lawyer, {
  'lawyer-corporate': {
    name: 'مكتب ميزان للأعمال والقانون',
    tagline: 'قانون واضح… قرارات مُطمئنة',
    category: 'محاماة تجارية وقانون فرنسي',
    description:
      'مكتب محاماة متخصص في القانون التجاري والقانون الفرنسي: تأسيس الشركات، العقود الدولية، النزاعات التجارية والتمثيل أمام المحاكم.',
    hours: 'الأحد – الخميس: 09:00 – 17:30',
    services: services([
      ['القانون التجاري', 'تأسيس الشركات والنزاعات بين الشركاء.'],
      ['القانون الفرنسي', 'الاستشارة والعقود الخاضعة للقانون الفرنسي.'],
      ['العقود والصفقات', 'صياغة ومراجعة العقود الدولية والمحلية.'],
      ['التمثيل القانوني', 'الدفاع والتمثيل أمام المحاكم التجارية.'],
    ]),
    products: products('law', [
      ['استشارة قانون أعمال', 3500, 'استشارات', 'جلسة تقييم لملفك التجاري.'],
      ['صياغة عقد تجاري', 12000, 'عقود', 'عقد محكم يحمي مصالحك.'],
      ['تأسيس شركة EURL/SARL', 30000, 'شركات', 'مرافقة كاملة في الإجراءات.'],
      ['تدقيق قانوني للصفقات', 18000, 'تدقيق', 'مراجعة مخاطر العقد قبل التوقيع.'],
      ['تمثيل قضائي تجاري', 50000, 'تقاضي', 'متابعة القضية حتى الحكم.'],
    ], 0),
    team: [
      { name: 'الأستاذة نبيلة حمداوي', role: 'محامية شريكة', specialty: 'القانون التجاري والعقود', experience: '15 سنة', photoUrl: photo('woman', 3, 700, 800) },
      { name: 'الأستاذ سفيان بوعلام', role: 'محامٍ تجاري', specialty: 'تأسيس الشركات والنزاعات', experience: '9 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'الأستاذ ياسين زروق', role: 'محامٍ قانون فرنسي', specialty: 'العقود الدولية', experience: '7 سنوات', photoUrl: photo('person', 1, 700, 800) },
    ],
  },
});

addDemoIdentities(DEMO.medical, {
  'mental-health': {
    name: 'عيادة الطمأنينة للصحة النفسية',
    tagline: 'نهتم بعقلك… كما نهتم بجسدك',
    category: 'عيادة نفسية وتأهيل',
    description:
      'عيادة متخصصة في الصحة النفسية تقدم استشارات فردية وزوجية، علاج القلق والاكتئاب، وتوجيهاً مهنياً، بسرية تامة وأطباء مختصين.',
    hours: 'السبت – الخميس: 09:00 – 18:00',
    services: services([
      ['استشارة نفسية', 'جلسة أولى للتقييم وتحديد الخطة العلاجية.'],
      ['علاج القلق والاكتئاب', 'جلسات علاج معرفي وسلوكي منتظمة.'],
      ['إرشاد أسري وزوجي', 'جلسات مشتركة لتحسين التواصل.'],
      ['توجيه مهني وتأهيل', 'دعم نفسي وتأهيل للعودة للعمل والدراسة.'],
    ]),
    products: products('medical', [
      ['جلسة استشارة نفسية', 3500, 'استشارات', 'تشخيص أولي وخطة علاجية مقترحة.'],
      ['جلسة علاج معرفي', 4000, 'علاج', 'جلسة CBT فردية مدتها ساعة.'],
      ['استشارة أسرية مشتركة', 5500, 'أسرة', 'جلسة للزوجين أو أفراد الأسرة.'],
      ['تقييم نفسي شامل', 8500, 'تقييم', 'اختبارات نفسية وتقرير مفصل.'],
      ['جلسة توجيه مهني', 3000, 'توجيه', 'تحديد المسار الدراسي أو المهني.'],
      ['باقة 4 جلسات متابعة', 14000, 'باقات', 'أربع جلسات بخصم خاص.'],
    ], 2),
    team: [
      { name: 'د. حنان بلقاسم', role: 'طبيبة نفسية', specialty: 'القلق والاكتئاب', experience: '12 سنة', photoUrl: photo('woman', 0, 700, 800) },
      { name: 'د. طارق بوزيد', role: 'أخصائي علاج معرفي', specialty: 'العلاج السلوكي CBT', experience: '9 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'سلمى بوقرة', role: 'أخصائية نفسية عيادية', specialty: 'الإرشاد الأسري', experience: '7 سنوات', photoUrl: photo('woman', 2, 700, 800) },
      { name: 'د. كريم حمدان', role: 'طبيب أعصاب', specialty: 'التشخيص العصبي والنفسي', experience: '11 سنة', photoUrl: photo('person', 1, 700, 800) },
    ],
  },
});

addDemoIdentities(DEMO.saas, {
  neumorphic: {
    name: 'تطبيق نبض لإدارة المهام',
    tagline: 'نظّم يومك بلمسة واحدة',
    category: 'تطبيق إدارة مهام وفريق',
    description:
      'تطبيق حديث لإدارة المهام والمشاريع الصغيرة: قوائم ذكية، تذكيرات، مزامنة بين الأجهزة وتقارير بسيطة للفريق.',
    hours: 'دعم: 24/7',
    services: services([
      ['قوائم مهام ذكية', 'رتّب مهامك حسب الأولوية والتاريخ.'],
      ['مشاريع وتعاون', 'شارك المشروع مع فريقك ووزّع المهام.'],
      ['تذكيرات ومواعيد', 'إشعارات في الوقت المناسب.'],
      ['مزامنة الأجهزة', 'بياناتك متوفرة على الهاتف والحاسوب.'],
      ['تقارير بسيطة', 'ملخص أسبوعي لإنجازاتك وإنجازات فريقك.'],
      ['قوالب جاهزة', 'ابدأ من قوالب مشاريع شائعة.'],
    ]),
    products: products('tech', [
      ['خطة شخصية — شهرياً', 900, 'شهرياً', 'مشاريع ومهام غير محدودة لشخص واحد.'],
      ['خطة فريق — شهرياً', 2900, 'شهرياً', 'حتى 10 أعضاء مع تقارير الفريق.'],
      ['خطة سنوية', 8900, 'سنوياً', 'توفير شهرين مع كل المزايا.'],
    ], 0),
  },
  'tech-dashboard': {
    name: 'منصة رؤية للتحليلات',
    tagline: 'أرقامك أمامك… وقراراتك أدق',
    category: 'لوحة تحكم ومنصة تحليلات',
    description:
      'منصة تحليلات ولوحات تحكم تجمع بيانات المبيعات والعملاء في مكان واحد، برسوم بيانية فورية وتنبيهات وتقارير قابلة للمشاركة.',
    hours: 'دعم: 24/7',
    services: services([
      ['لوحات تحكم مخصصة', 'ابنِ لوحتك بالسحب والإفلات.'],
      ['تحليل المبيعات', 'مؤشرات الإيرادات والعملاء والمنتجات.'],
      ['ربط مصادر البيانات', 'اربط متجرك أو قواعد بياناتك.'],
      ['تنبيهات ذكية', 'إشعار فوري عند تجاوز مؤشر محدد.'],
      ['تقارير قابلة للمشاركة', 'تصدير PDF أو رابط مباشر للإدارة.'],
      ['صلاحيات وأمان', 'أدوار للمستخدمين وسجل نشاط كامل.'],
    ]),
    products: products('tech', [
      ['خطة أولية — شهرياً', 1990, 'شهرياً', '3 لوحات تحكم ومصدرا بيانات.'],
      ['خطة احترافية — شهرياً', 4990, 'شهرياً', 'لوحات غير محدودة وتنبيهات متقدمة.'],
      ['خطة مؤسسات — سنوياً', 49000, 'سنوياً', 'مستخدمون غير محدودين ودعم مخصص.'],
    ], 1),
  },
});

addDemoIdentities(DEMO.photography, {
  'photography-studio': {
    name: 'استوديو العدسة الذهبية',
    tagline: 'بورتريه وزفاف بجودة الإعلان',
    category: 'استوديو تصوير احترافي',
    description:
      'استوديو تصوير احترافي متخصص في البورتريه والزفاف وتصوير المنتجات: إضاءة مجهزة وديكورات متنوعة وتسليم صور عالية الدقة.',
    hours: 'السبت – الخميس: 10:00 – 19:00',
    services: services([
      ['تصوير بورتريه', 'جلسات فردية وعائلية بإضاءة استوديو.'],
      ['تغطية زفاف', 'تصوير وفيديو لكل تفاصيل اليوم الكبير.'],
      ['تصوير منتجات', 'صور إعلانية جاهزة للمتاجر والسوشيال.'],
      ['مختبر طباعة', 'طباعة ألبومات ولوحات بجودة عالية.'],
    ]),
    products: mixProducts(['photo', 'design', 'events', 'wedding'], [
      ['جلسة بورتريه استوديو', 7000, 'بورتريه', 'جلسة ساعة مع 10 صور معدلة.'],
      ['باقة عروسة', 35000, 'زفاف', 'تغطية كاملة للعروسين مع ألبوم.'],
      ['تصوير منتجات — 10 صور', 11000, 'منتجات', 'خلفية بيضاء وإضاءة احترافية.'],
      ['تغطية عقد قران', 18000, 'مناسبات', 'تغطية ساعتين مع 60 صورة.'],
      ['طباعة ألبوم فاخر', 15000, 'طباعة', 'ألبوم 30 صفحة بغلاف جلدي.'],
    ]),
  },
});

addDemoIdentities(DEMO.restaurant, {
  'restaurant-mediterranean': {
    name: 'مطعم ضفاف المتوسط',
    tagline: 'نكهات الضفتين على مائدة واحدة',
    category: 'مطعم متوسطي',
    description:
      'مطعم متوسطي يقدم المشاوي والمقبلات والمعجنات الطازجة والأطباق اليونانية والإيطالية في جو عائلي دافئ، مع حجز الطاولات.',
    hours: 'يومياً: 12:00 – 23:30',
    services: services([
      ['مشاوي ومقبلات', 'مشاوي على الفحم ومقبلات طازجة.'],
      ['أطباق إيطالية ويونانية', 'باستا وبيتزا وسلطات على الطريقة المتوسطية.'],
      ['حجز طاولات ومناسبات', 'احجز طاولتك أو مناسبتك عبر واتساب.'],
    ]),
    products: products('food', [
      ['طاجين لحم بالبرقوق', 2400, 'أطباق رئيسية', 'لحم طري بالبرقوق واللوز.'],
      ['مشاوي مشكلة للشخصين', 4200, 'مشاوي', 'لحوم ودجاج مع خضر مشوية.'],
      ['باستا بولونيز', 1600, 'إيطالي', 'صلصة طماطم ولحم مفروم وبارميزان.'],
      ['سلطة يونانية', 900, 'مقبلات', 'جبن فيتا وزيتون وخضار طازجة.'],
      ['بيتزا مارغريتا', 1400, 'إيطالي', 'عجينة رقيقة وموزاريلا وريحان.'],
      ['بقلاوة مع قهوة', 600, 'حلويات', 'بقلاوة طازجة مع فنجان قهوة.'],
    ], 2),
  },
});

addDemoIdentities(DEMO.travel, {
  'travel-tourism': {
    name: 'وكالة الرحالة للسياحة',
    tagline: 'برامج سياحية… بذوقك وميزانيتك',
    category: 'سياحة وجولات منظمة',
    description:
      'وكالة سياحة تنظم جولات داخلية ودولية: رحلات صحراوية وبحرية وحزم عطلات مع تذاكر وفنادق ومرافقة طوال الرحلة.',
    hours: 'السبت – الخميس: 09:00 – 18:00',
    services: services([
      ['جولات داخلية', 'رحلات صحراوية وبحرية وجبلية في الجزائر.'],
      ['حزم دولية', 'عطلات تونس وتركيا وأوروبا بأسعار واضحة.'],
      ['طيران وفنادق', 'حجز تذاكر وفنادق بتأكيد سريع.'],
      ['رحلات جماعية', 'مجموعات عائلية وشبابية بمرافقة.'],
    ]),
    products: products('travel', [
      ['جولة تاسيلي والهقار — 5 أيام', 62000, 'جنوب', 'برنامج صحراوي بإقامة وتنقلات ومرشد.'],
      ['حزمة تونس — 4 أيام', 55000, 'دولي', 'فندق ونقل وجولات في المدن القديمة.'],
      ['رحلة جيجل والساحل', 18000, 'داخلي', 'إقامة ساحلة وأنشطة بحرية.'],
      ['تذكرة طيران + فندق', 78000, 'طيران', 'باقة مرنة للوجهات الدولية.'],
      ['جولة أوروبية — 7 أيام', 195000, 'دولي', 'تأشيرة وطيران وفنادق وجولات.'],
    ], 1),
  },
});

addDemoIdentities(DEMO.saas, {
  'ascend': {
    name: 'Ascend — منصة إيرأوب (RevenueOps)',
    tagline: 'تحويل الإيرادات إلى واقع',
    category: 'منصة إيرأوب',
    description:
      'منصة SaaS متكاملة لإدارة وتحسين إيرادات أي عمل تجاري: تحليل أداء المبيعات، توقعات الدخل، تكامل مع أدوات العمل اليومية، ونظام تقارير فوري.',
    hours: 'السبت – الخميس: 09:00 – 18:00',
    services: services([
      ['تحليل الإيرادات', 'تتبع مصادر الدخل وأداء كل عملية بيع.'],
      ['التنبؤ بالدخل', 'نماذج تنبؤية تعتمد على التاريخ لتحسين التخطيط المالي.'],
      ['تكاملات سلسة', 'يربط منصة الإيرادات مع البريد، المهام، الاجتماعات والمزيد.'],
      ['تقارير فورية', 'لوحة تحكم توضح الوضع المالي والحركة اليومية.'],
      ['إدارة العملاء', 'ملفات شاملة لكل عميل وتاريخ التفاعلات.'],
      ['سلاسل التواصل', 'خطط اتصالات آلية مع كل عميل ومرحلة السعي.'],
    ]),
    products: mixProducts(['design', 'office'], [
      ['قاعدة اشتراك الأساسي — شهرياً', 2500, 'أساسي', 'تحليل الإيرادات والتبسيط والإدارة الأساسية.'],
      ['قاعدة اشتراك النمو — شهرياً', 6800, 'نمو', 'التنبؤ والتحليل المتقدمين والمزيد من التكاملات.'],
      ['قاعدة اشتراك المؤسسة — شهرياً', 14000, 'مؤسسة', 'تحليل متقدم، إشراف فرعي، دعم خاص وتقارير مخصصة.'],
    ]),
  },
});

const ACCENTS: Record<string, [string, string]> = {
  store: ['#0b5ed7', '#1e3a8a'],
  company: ['#0f766e', '#134e4a'],
  portfolio: ['#7c3aed', '#4c1d95'],
  card: ['#db2777', '#9d174d'],
  restaurant: ['#b45309', '#78350f'],
  landing: ['#ea580c', '#9a3412'],
  medical: ['#0369a1', '#075985'],
  pharmacy: ['#16a34a', '#14532d'],
  lawyer: ['#334155', '#0f172a'],
  salon: ['#e8c167', '#1a1a2e'],
  realestate: ['#0f766e', '#134e4a'],
  education: ['#2563eb', '#1e40af'],
  fitness: ['#dc2626', '#7f1d1d'],
  beauty: ['#db2777', '#9d174d'],
  photography: ['#7c3aed', '#4c1d95'],
  wedding: ['#c026d3', '#86198f'],
  travel: ['#0891b2', '#155e75'],
  construction: ['#b45309', '#78350f'],
  agriculture: ['#4d7c0f', '#365314'],
  electronics: ['#1d4ed8', '#1e3a8a'],
  fashion: ['#be123c', '#881337'],
  bakery: ['#d97706', '#92400e'],
  carrental: ['#475569', '#1e293b'],
  nonprofit: ['#059669', '#065f46'],
  events: ['#9333ea', '#6b21a8'],
  digital: ['#6d28d9', '#1e1b4b'],
  gym: ['#a16207', '#111827'],
  boutique: ['#a87b3f', '#111010'],
  saas: ['#2563eb', '#0f172a'],
  ascend: ['#2563eb', '#0f172a'],
  portale: ['#99b6d2', '#5b7f9e'],
  slhtte: ['#e5e5e5', '#8a8a8a'],
  'oat-ember': ['#8B5E3C', '#F2ECE4'],
  'volta-haus': ['#1463FF', '#0E1014'],
  landed: ['#e44c65', '#1c1d26'],
  callie: ['#4f7cff', '#1e2a5a'],
  gymlife: ['#f97316', '#7c2d12'],
  'html5up-dimension': ['#0ea5e9', '#0c4a6e'],
  'html5up-editorial': ['#8b5cf6', '#312e81'],
  'html5up-eventually': ['#ec4899', '#831843'],
  'html5up-phantom': ['#14b8a6', '#134e4a'],
  'html5up-spectral': ['#eab308', '#713f12'],
  photolook: ['#64748b', '#1e293b'],
  shionhouse: ['#ef4444', '#7f1d1d'],
  'startbootstrap-agency': ['#0f172a', '#1e293b'],
  'startbootstrap-grayscale': ['#6b7280', '#111827'],
  'templatemo-572': ['#2563eb', '#1e3a8a'],
  'templatemo-631': ['#db2777', '#9d174d'],
  timezone: ['#059669', '#065f46'],
  'templatemo-588-ebook-landing': ['#E76F51', '#264653'],
  'templatemo-611-maison-doree': ['#b89b5e', '#1a1a1a'],
  'templatemo-559-zay-shop': ['#59ab6e', '#212934'],
  'templatemo-571-hexashop': ['#2a2a2a', '#1e1e1e'],
  'templatemo-574-mexant': ['#ff511a', '#212741'],
  'templatemo-575-leadership-event': ['#0dcaf0', '#273053'],
  'templatemo-577-liberty-market': ['#7453fc', '#1f1f2d'],
  'templatemo-428-kool-store': ['#f78e21', '#2d2d2d'],
  'templatemo-599-noir-fashion': ['#c9a96e', '#111111'],
  'templatemo-582-tale-seo-agency': ['#5b03e4', '#2a2a2a'],
  'templatemo-587-tiya-golf-club': ['#3D405B', '#81B29A'],
  'templatemo-593-personal-shape': ['#7c6ee6', '#2d2b55'],
  'templatemo-591-villa-agency': ['#f35525', '#1e1e1e'],
  'mohbuild-orbit': ['#ab81ff', '#050309'],
  'sabq-running': ['#ff601e', '#071732'],
  'finlo-ar-glass': ['#9b8079', '#f7e9d0'],
  nabd: ['#7147eb', '#0c0921'],
  fivefold: ['#ffb300', '#070203'],
  vestra: ['#18222D', '#56616A'],
  'harlow-barbershop': ['#B8893A', '#141821'],
  'copperline-gym': ['#C06B35', '#150B04'],
  'krung-travel': ['#D98B6A', '#F39419'],
  'jack-3d-portfolio': ['#8A97A3', '#BBCCD7'],
  'aero-drift-sneaker': ['#EC8961', '#FBCDAA'],
  'lumen-wick-candle': ['#E3A04A', '#F3E7D5'],
  'maison-verrel-rail': ['#C2A877', '#FAF7F2'],
  'perle-dress-rail': ['#B88068', '#F2BDB6'],
  'virtualfit-tryon': ['#7FA6D6', '#A9C3E6'],
  'velia-creative-ai': ['#3B2116', '#D4612F'],
  'rovin-chrome-footer': ['#3A5EA8', '#D4D4D4'],
  'harborlux-summit': ['#F2B8C0', '#0D0A22'],
  'cave-ostara-cheese': ['#C2A670', '#1B170A'],
  'maison-levain-bakery': ['#F1D58A', '#5A3418'],
  'halden-peaks-alpine': ['#B9ACD8', '#24396B'],
  'ember-bun-burger': ['#E3B23C', '#110E09'],
  'seoul-street-menu': ['#B9803A', '#0C0B0B'],
  'ember-wick-scents': ['#D8C28A', '#3B3122'],
  'haven-smart-home': ['#7EE8D0', '#3CC4B4'],
  'kerbside-streetwear': ['#4F7FAE', '#151919'],
  'aperture-row-camera': ['#3D7BFF', '#0B0C0E'],
  'orvel-fragrance-store': ['#6C533D', '#E6D0C8'],
  'bloom-ai-hero': ['#c7c7c7', '#f5f5f5'],
  'nexova-404-planet': ['#06b6d4', '#020617'],
  'atelia-spatial-closet': ['#70655e', '#1a120c'],
  'n07-parka-3d-dashboard': ['#36607f', '#1b4361'],
  'lens-grid': ['#0b5ed7', '#12171C'],
  'loamy-garden-workwear': ['#b3121d', '#ece8e6'],
  'iris-perfume-turn': ['#5e0b26', '#efe9dc'],
  'vell-lookbook': ['#16191f', '#e9f0f7'],
  'book-archive': ['#ffd21f', '#000000'],
  'savanna-coach-booking': ['#4d3528', '#efdccb'],
  'freight-services-hero': ['#2f63ff', '#111111'],
  'cross-border': ['#ffda00', '#0a1f2b'],
  'workwear-store': ['#874839', '#cac2b6'],
  'amouage': ['#9c27b0', '#1a1a2e'],
  'jamra': ['#b45309', '#1c1917'],
  'lumea-rose': ['#e75480', '#1c1917'],
  'sakba': ['#0e7490', '#082f3a'],
  'gissah-kuwait': ['#0369a1', '#082f49'],
  'madar-gt': ['#475569', '#1a1a2e'],
  bistro: ['#9f1239', '#1c1917'],
  agency: ['#f43f5e', '#111827'],
  cleaning: ['#0ea5e9', '#0f172a'],
  'car-showroom-dz': ['#c81622', '#111827'],
};

const cache = new Map<string, RenderedSite>();

const CUSTOM_DEMO_SLUGS = new Set(['mohbuild-orbit','sabq-running','finlo-ar-glass','nabd','ascend','nova','mercury','voltrix','aeris','prism','portale','slhtte','oat-ember','volta-haus','landed','callie','gymlife','html5up-dimension','html5up-editorial','html5up-eventually','html5up-phantom','html5up-spectral','photolook','shionhouse','startbootstrap-agency','startbootstrap-grayscale','templatemo-572','templatemo-588-ebook-landing','templatemo-611-maison-doree','templatemo-559-zay-shop','templatemo-571-hexashop','templatemo-574-mexant','templatemo-575-leadership-event','templatemo-577-liberty-market','templatemo-428-kool-store','templatemo-599-noir-fashion','templatemo-582-tale-seo-agency','templatemo-587-tiya-golf-club','templatemo-593-personal-shape','templatemo-591-villa-agency','templatemo-631','timezone','fivefold','vestra','harlow-barbershop','copperline-gym','krung-travel','jack-3d-portfolio','aero-drift-sneaker','lumen-wick-candle','maison-verrel-rail','perle-dress-rail','virtualfit-tryon','velia-creative-ai','rovin-chrome-footer','harborlux-summit','cave-ostara-cheese','maison-levain-bakery','halden-peaks-alpine','ember-bun-burger','seoul-street-menu','ember-wick-scents','haven-smart-home','kerbside-streetwear','aperture-row-camera','orvel-fragrance-store','bloom-ai-hero','nexova-404-planet','n07-parka-3d-dashboard','atelia-spatial-closet','aos-devices-orbit','aos-circuit-city','aos-delivery-globe','aos-neural','aos-paper-to-pixels','aos-workshop-diorama','lens-grid','loamy-garden-workwear','iris-perfume-turn','vell-lookbook','book-archive','savanna-coach-booking','freight-services-hero','cross-border','workwear-store','amouage','jamra','lumea-rose','sakba','gissah-kuwait','madar-gt',...CUI_TEMPLATES.map((template) => template.slug)]);

export const DEMO_SLUGS = Array.from(
  new Set([
    ...Object.keys(DEMO),
    ...TEMPLATES.filter(
      (template) =>
        !Object.prototype.hasOwnProperty.call(DEMO, template.slug) &&
        Object.prototype.hasOwnProperty.call(DEMO, resolveLayout(template.slug)),
    ).map((template) => template.slug),
    ...CUSTOM_DEMO_SLUGS,
  ]),
);

export function isDemoTemplate(slug: string): boolean {
  return (
    CUSTOM_DEMO_SLUGS.has(slug) ||
    Object.prototype.hasOwnProperty.call(DEMO, slug) ||
    Object.prototype.hasOwnProperty.call(DEMO, resolveLayout(slug))
  );
}

export function buildDemoConfig(slug: string, lang: Lang): RenderConfig {
  const layout = resolveLayout(slug);
  const seed = Object.prototype.hasOwnProperty.call(DEMO, slug)
    ? DEMO[slug]
    : DEMO[layout] || DEMO.landing;
  const template = TEMPLATES.find((item) => item.slug === slug);
  const accent: [string, string] =
    ACCENTS[slug] ||
    (template
      ? [template.accent, ACCENTS[layout]?.[1] || '#0f172a']
      : ACCENTS.landing);
  const [primary, secondary] = accent;
  const photoOverrides = overrideInterior(seed, slug);
  return {
    siteId: `demo-${slug}`,
    templateSlug: isDemoTemplate(slug) ? slug : 'landing',
    siteName: seed.name,
    tagline: seed.tagline,
    description: seed.description,
    category: seed.category,
    phone: OWNER.phone,
    whatsapp: OWNER.whatsapp,
    email: OWNER.email,
    address: OWNER.address,
    city: OWNER.city,
    language: lang,
    primaryColor: primary,
    secondaryColor: secondary,
    logoUrl: null,
    coverUrl: demoAssetUrl(photoOverrides.cover),
    gallery: photoOverrides.gallery.map(demoAssetUrl),
    socials: { facebook: '', instagram: '', tiktok: '' },
    hours: seed.hours,
    services: seed.services,
    products: (photoOverrides.products || seed.products || []).map((product) => ({
      ...product,
      imageUrl: product.imageUrl ? demoAssetUrl(product.imageUrl) : product.imageUrl,
    })),
    team: photoOverrides.team || seed.team,
    subdomain: `demo-${slug}`,
    customDomain: null,
    preview: true,
    apiBase: '',
  };
}

export function renderTemplateDemo(slug: string, lang: Lang): RenderedSite {
  const key = `${slug}:${lang}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const rendered = hasStaticDemo(slug) ? renderStaticDemo(slug, lang) : renderSite(buildDemoConfig(slug, lang));
  if (cache.size > 72) cache.clear();
  cache.set(key, rendered);
  return rendered;
}
