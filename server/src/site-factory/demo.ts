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
import { photo, photoId, photos, PHOTOS, type PhotoGroup } from './images';
import { renderSite, resolveLayout } from './render';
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
  'cleaning-service': ['estate', 'office'],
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
  'digital-products': ['design', 'tech'],
  'video-production': ['photo', 'events'],
  'photography-studio': ['photo', 'design'],
  'digital-marketing': ['design', 'office'],
  'seo-services': ['design', 'office'],
  'graphic-design': ['design', 'photo'],
  handcrafts: ['design'],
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

const PEOPLE_GROUPS = new Set<PhotoGroup>(['person', 'doctor', 'pharmacist']);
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
  'cleaning-service': '1600585154340-be6161a56a0c', // bright modern home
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
    'cleaning', 'cleaning-service', 'clinic', 'construction', 'dental-center',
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
      { name: 'ندى الحارثي', role: 'مديرة الصالون', specialty: 'التجميل والتصفيف', experience: '12 سنة', photoUrl: photo('person', 0, 700, 800) },
      { name: 'ريما سالم', role: 'خبيرة الألوان', specialty: 'صبغات وهيلز', experience: '9 سنوات', photoUrl: photo('person', 1, 700, 800) },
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
      { name: 'فاطمة الزهراء', role: 'محامية شريكة', specialty: 'الأحوال الشخصية والمواريث', experience: '9 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'يوسف مولاي', role: 'محامي', specialty: 'القانون التجاري والعقود', experience: '7 سنوات', photoUrl: photo('law', 1, 700, 800) },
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
      { name: 'ليلى بن علي', role: 'وكيلة عقارية رئيسية', specialty: 'شقق وفيلات', experience: '8 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'رامي بن ثابت', role: 'وكيل عقاري', specialty: 'محلات وتجاري', experience: '5 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'نادية خليف', role: 'وكيلة عقارية', specialty: 'أراضٍ وبناء', experience: '4 سنوات', photoUrl: photo('person', 2, 700, 800) },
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
      { name: 'سارة بن علي', role: 'مدربة برامجية', specialty: 'الإعلام الآلي والمكتبي', experience: '6 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'محمد تيركي', role: 'مدرب لغات', specialty: 'الفرنسية والإنجليزية', experience: '5 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'نادية خليف', role: 'مدربة محاسبة', specialty: 'التسيير والمحاسبة', experience: '4 سنوات', photoUrl: photo('person', 2, 700, 800) },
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
      { name: 'خالد تميمي', role: 'مهندس site', specialty: 'التنفيذ والمتابعة', experience: '8 سنوات', photoUrl: photo('construction', 0, 700, 800) },
      { name: 'فاطمة زكري', role: 'مهندسة الديكور', specialty: 'التشطيب والديكور', experience: '6 سنوات', photoUrl: photo('person', 1, 700, 800) },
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
      { name: 'ليلى بن علي', role: 'مديرة الفندق', specialty: 'إدارة الضيافة', experience: '10 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'أحمد تميمي', role: 'مدير الاستقبال', specialty: 'خدمات النزلاء', experience: '8 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'فاطمة زكري', role: 'مسؤولة الحجوزات', specialty: 'الحجوزات والضيافة', experience: '6 سنوات', photoUrl: photo('person', 2, 700, 800) },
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
      { name: 'نسرين زكري', role: 'مسؤولة العملاء', specialty: 'التقسيط والتمويل', experience: '5 سنوات', photoUrl: photo('person', 2, 700, 800) },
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
      { name: 'د. سامية بلقاسم', role: 'طبيب أسنان رئيس', specialty: 'جراحة الأسنان والتجميل', experience: '12 سنة', photoUrl: photo('person', 0, 700, 800) },
      { name: 'د. عمر حداد', role: 'طبيب عام', specialty: 'طب عام', experience: '9 سنوات', photoUrl: photo('person', 1, 700, 800) },
      { name: 'د. نادية مرابط', role: 'أخصائية مختبر', specialty: 'التحليلات الطبية', experience: '7 سنوات', photoUrl: photo('person', 2, 700, 800) },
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
      { name: 'ليلى حداد', role: 'مدربة يوغا', specialty: 'المرونة والاستشفاء', experience: '7 سنوات', photoUrl: photo('person', 1, 700, 800) },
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
      { name: 'سلمى بوزيد', role: 'شيف الحلويات', specialty: 'الحلويات الفرنسية', experience: '9 سنوات', photoUrl: photo('person', 1, 700, 800) },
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
      { name: 'ياسمين بلقاسم', role: 'مديرة الاستراتيجية', specialty: 'التخطيط التسويقي', experience: '10 سنوات', photoUrl: photo('person', 0, 700, 800) },
      { name: 'وليد سعدي', role: 'مدير الإعلانات', specialty: 'Meta & Google Ads', experience: '8 سنوات', photoUrl: photo('person', 3, 700, 800) },
      { name: 'هدى رحماني', role: 'مديرة الإبداع', specialty: 'المحتوى والهوية البصرية', experience: '7 سنوات', photoUrl: photo('person', 1, 700, 800) },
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
      { name: 'أمينة قاسمي', role: 'مستشارة مبيعات', specialty: 'التقسيط والتمويل', experience: '6 سنوات', photoUrl: photo('person', 1, 700, 800) },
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
  services?: RenderService[];
  products?: RenderProduct[];
}

function addDemoIdentities(base: DemoSeed, identities: Record<string, DemoIdentity>): void {
  for (const [slug, identity] of Object.entries(identities)) {
    DEMO[slug] = {
      ...base,
      name: identity.name,
      tagline: identity.tagline,
      category: identity.category,
      description: identity.description || base.description,
      services: identity.services || base.services,
      products: identity.products || base.products,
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
  bistro: ['#9f1239', '#1c1917'],
  agency: ['#f43f5e', '#111827'],
  cleaning: ['#0ea5e9', '#0f172a'],
  'car-showroom-dz': ['#c81622', '#111827'],
};

const cache = new Map<string, RenderedSite>();

export const DEMO_SLUGS = Array.from(
  new Set([
    ...Object.keys(DEMO),
    ...TEMPLATES.filter(
      (template) =>
        !Object.prototype.hasOwnProperty.call(DEMO, template.slug) &&
        Object.prototype.hasOwnProperty.call(DEMO, resolveLayout(template.slug)),
    ).map((template) => template.slug),
  ]),
);

export function isDemoTemplate(slug: string): boolean {
  return (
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
  const rendered = renderSite(buildDemoConfig(slug, lang));
  if (cache.size > 72) cache.clear();
  cache.set(key, rendered);
  return rendered;
}
