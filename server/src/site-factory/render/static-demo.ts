import fs from 'node:fs';
import path from 'node:path';
import type { RenderConfig, RenderedFile, RenderedSite } from './types';
import { attr, esc } from './types';
import type { Lang } from '../defaults';

const SLUG_TO_FILE: Record<string, string> = {
  portale: 'portale-demo.html',
  slhtte: 'slhtte-demo.html',
  'oat-ember': 'oat-ember-demo.html',
  'volta-haus': 'volta-haus-demo.html',
  vestra: 'vestra-demo.html',
  'harlow-barbershop': 'harlow-barbershop-demo.html',
  'copperline-gym': 'copperline-gym-demo.html',
  'krung-travel': 'krung-travel-demo.html',
  'jack-3d-portfolio': 'jack-3d-portfolio-demo.html',
  'aero-drift-sneaker': 'aero-drift-sneaker-demo.html',
  'lumen-wick-candle': 'lumen-wick-candle-demo.html',
  'maison-verrel-rail': 'maison-verrel-rail-demo.html',
  'perle-dress-rail': 'perle-dress-rail-demo.html',
  'virtualfit-tryon': 'virtualfit-tryon-demo.html',
  'velia-creative-ai': 'velia-creative-ai-demo.html',
  'rovin-chrome-footer': 'rovin-chrome-footer-demo.html',
  'harborlux-summit': 'harborlux-summit-demo.html',
  'cave-ostara-cheese': 'cave-ostara-cheese-demo.html',
  'maison-levain-bakery': 'maison-levain-bakery-demo.html',
  'halden-peaks-alpine': 'halden-peaks-alpine-demo.html',
  'ember-bun-burger': 'ember-bun-burger-demo.html',
  'seoul-street-menu': 'seoul-street-menu-demo.html',
  'ember-wick-scents': 'ember-wick-scents-demo.html',
  'haven-smart-home': 'haven-smart-home-demo.html',
  'kerbside-streetwear': 'kerbside-streetwear-demo.html',
  'aperture-row-camera': 'aperture-row-camera-demo.html',
  'orvel-fragrance-store': 'orvel-fragrance-store-demo.html',
  'bloom-ai-hero': 'bloom-ai-hero-demo.html',
  'nexova-404-planet': 'nexova-404-planet-demo.html',
  'atelia-spatial-closet': 'atelia-spatial-closet-demo.html',
  'n07-parka-3d-dashboard': 'n07-parka-3d-dashboard-demo.html',
  ascend: 'ascend-demo.html',
  nova: 'nova-demo.html',
  mercury: 'mercury-demo.html',
  voltrix: 'voltrix-demo.html',
  aeris: 'aeris-demo.html',
  prism: 'prism-demo.html',
  'aos-devices-orbit': 'aos-devices-orbit-demo.html',
  'aos-circuit-city': 'aos-circuit-city-demo.html',
  'aos-delivery-globe': 'aos-delivery-globe-demo.html',
  'aos-neural': 'aos-neural-demo.html',
  'aos-paper-to-pixels': 'aos-paper-to-pixels-demo.html',
  'aos-workshop-diorama': 'aos-workshop-diorama-demo.html',
};

function readHtml(slug: string): string {
  const fileName = SLUG_TO_FILE[slug];
  if (!fileName) throw new Error(`No static demo for ${slug}`);
  const candidates = [
    path.resolve(process.cwd(), 'src/site-factory/render/' + fileName),
    path.resolve(process.cwd(), 'server/src/site-factory/render/' + fileName),
  ];
  for (const file of candidates) {
    if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  }
  throw new Error(fileName + ' not found');
}

export function renderStaticDemo(slug: string, _lang: Lang): RenderedSite {
  const html = readHtml(slug);
  const files = {
    'index.html': { content: html, encoding: 'utf8' as const, type: 'text/html; charset=utf-8' },
  };
  const size = Buffer.byteLength(html, 'utf8');
  return {
    files,
    defaultPage: 'index.html',
    pages: { ar: 'index.html', fr: 'index.html', en: 'index.html' },
    siteUrl: `/templates/${slug}`,
    previewUrl: `/templates/${slug}`,
    size,
  };
}

export function hasStaticDemo(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(SLUG_TO_FILE, slug);
}

function stripLargeImages(value: string | null | undefined): string | null {
  if (!value) return null;
  return /^data:/i.test(value) ? null : value;
}

/**
 * Build the customer-facing files for a standalone 3D template.
 *
 * The 3D templates are single-file sites (inline CSS/JS, hand-authored
 * product data), so the customer preview and the admin ZIP must ship that
 * same HTML instead of the generic landing renderer. Customer metadata is
 * applied to the document head, and a README plus a JSON reference of the
 * customer's products are included so the owner can edit the product data
 * in index.html before publishing.
 */
export function renderStaticSite(config: RenderConfig): RenderedSite {
  const rawHtml = readHtml(config.templateSlug);
  const title = config.tagline ? `${config.siteName} - ${config.tagline}` : config.siteName;
  const description = (config.description || config.tagline || config.siteName || '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 158);

  let html = rawHtml.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`);
  const descriptionTag = `<meta name="description" content="${attr(description)}">`;
  if (/<meta\s+name=["']description["'][^>]*>/i.test(html)) {
    html = html.replace(/<meta\s+name=["']description["'][^>]*>/i, descriptionTag);
  } else {
    html = html.replace(/<\/head>/i, `${descriptionTag}\n</head>`);
  }
  if (config.preview && !/<meta\s+name=["']robots["']/i.test(html)) {
    html = html.replace(/<\/head>/i, '<meta name="robots" content="noindex,nofollow">\n</head>');
  }

  const injectedProducts = (config.products || []).map((product) => ({
    name: product.name,
    description: product.description || '',
    price: Number(product.price) || 0,
    category: product.category || '',
    imageUrl: stripLargeImages(product.imageUrl),
  }));
  const aosSite = {
    siteName: config.siteName,
    tagline: config.tagline || '',
    description: config.description || '',
    category: config.category || '',
    phone: config.phone || '',
    whatsapp: config.whatsapp || '',
    email: config.email || '',
    address: config.address || '',
    city: config.city || '',
    hours: config.hours || '',
    currency: 'DA ',
    language: config.language,
    products: injectedProducts,
    services: (config.services || []).map((service) => ({ title: service.title, description: service.description })),
  };
  const aosScript = `<script>window.__AOS_SITE__=${JSON.stringify(aosSite).replace(/</g, '\\u003c')};</script>`;
  if (html.includes('</head>')) html = html.replace('</head>', `${aosScript}\n</head>`);
  else html = aosScript + '\n' + html;

  // Best-effort branding for templates that expose a logo hook.
  const brandName = esc(config.siteName || '').toUpperCase();
  if (brandName) {
    html = html.replace(/(<[^>]*id=["']siteLogo["'][^>]*>)([\s\S]*?)(<\/[^>]+>)/i, `$1${brandName}$3`);
  }

  const domain = (config.customDomain || `${config.subdomain}.pages.dev`)
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');
  const siteUrl = `https://${domain}`;

  const products = (config.products || []).map((product) => ({
    name: product.name,
    description: product.description || '',
    price: Number(product.price) || 0,
    category: product.category || '',
    imageUrl: stripLargeImages(product.imageUrl),
  }));

  const reference = {
    template: config.templateSlug,
    siteName: config.siteName,
    tagline: config.tagline,
    description: config.description,
    category: config.category,
    language: config.language,
    siteUrl,
    phone: config.phone,
    whatsapp: config.whatsapp,
    email: config.email,
    address: config.address,
    city: config.city,
    hours: config.hours || '',
    socials: config.socials || {},
    services: (config.services || []).map((service) => ({
      title: service.title,
      description: service.description,
    })),
    products,
  };

  const lines: string[] = [
    'AOS Site Factory - 3D template package',
    '======================================',
    `Template: ${config.templateSlug}`,
    `Site: ${config.siteName}`,
    `URL: ${siteUrl}`,
    '',
    'هذا الموقع قالب 3D بملف واحد (index.html) يحتوي HTML و CSS و JavaScript مدمجة.',
    'This is a standalone single-file 3D website (index.html with inline CSS and JS).',
    '',
    'طريقة تعديل المنتجات / How to edit products:',
    '1. افتح index.html بمحرر أكواد (VS Code أو Notepad++). / Open index.html in a code editor.',
    '2. ابحث داخل وسم <script> عن مصفوفة المنتجات، وعادةً يكون اسمها P أو PRODUCTS أو CAMS أو MENU أو ITEMS.',
    '   Search inside <script> for the product array (often named P, PRODUCTS, CAMS, MENU or ITEMS).',
    '3. عدّل الاسم والسعر والوصف وروابط الصور لتطابق منتجات الزبون.',
    '   Replace the name, price, description and image URLs with the customer products.',
    '4. ملف site-data.json يحتوي بيانات الزبون والمنتجات المطلوبة كمرجع فقط، وليس جزءاً من تصميم الصفحة.',
    '   site-data.json is a reference copy of the customer details and requested products only.',
    '5. ارفع index.html (ومعه site-data.json اختيارياً) إلى Cloudflare Pages أو أي استضافة، ثم ضع الرابط في لوحة الإدارة.',
    '   Upload index.html (and optionally site-data.json) to Cloudflare Pages or any host, then paste the URL in the admin panel.',
    '',
    'ملاحظة: بعض الصور والوسائط في هذا القالب قد تكون مستضافة على روابط خارجية، لذا استبدلها بصور الزبون عند الحاجة.',
    'Note: some images or media in this template may be hosted on external URLs; replace them with the customer assets when needed.',
    '',
    'Customer details / بيانات الزبون:',
    `- Name: ${config.siteName}`,
    config.tagline ? `- Tagline: ${config.tagline}` : '',
    config.phone ? `- Phone: ${config.phone}` : '',
    config.whatsapp ? `- WhatsApp: ${config.whatsapp}` : '',
    config.email ? `- Email: ${config.email}` : '',
    config.address ? `- Address: ${config.address}${config.city ? `, ${config.city}` : ''}` : '',
    config.hours ? `- Hours: ${config.hours}` : '',
    '',
    `Requested products (${products.length}) / المنتجات المطلوبة:`,
    ...(products.length
      ? products.map(
          (product, index) =>
            `${index + 1}. ${product.name} - ${product.price} DZD${product.category ? ` [${product.category}]` : ''}${product.description ? ` - ${product.description}` : ''}`,
        )
      : ['- لا توجد منتجات مدخلة من الزبون. / No customer products were entered.']),
    '',
  ];
  const readme = lines.filter((line, index, array) => line !== '' || array[index - 1] !== '').join('\n');

  const files: Record<string, RenderedFile> = {
    'index.html': {
      content: html,
      encoding: 'utf8',
      type: 'text/html; charset=utf-8',
    },
    'README.txt': {
      content: readme,
      encoding: 'utf8',
      type: 'text/plain; charset=utf-8',
    },
    'site-data.json': {
      content: JSON.stringify(reference, null, 2),
      encoding: 'utf8',
      type: 'application/json; charset=utf-8',
    },
  };

  const size = Object.values(files).reduce(
    (total, file) => total + Buffer.byteLength(file.content, 'utf8'),
    0,
  );

  return {
    files,
    defaultPage: 'index.html',
    pages: { ar: 'index.html', fr: 'index.html', en: 'index.html' },
    siteUrl,
    previewUrl: undefined,
    size,
  };
}
