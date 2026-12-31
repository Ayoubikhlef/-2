import fs from 'node:fs';
import path from 'node:path';
import type { RenderConfig, RenderedFile, RenderedSite } from './types';
import { attr, esc, mimeFor } from './types';
import type { Lang } from '../defaults';
import { CUI_TEMPLATES } from '../cuiTemplates';

const CUI_SLUGS = new Set(CUI_TEMPLATES.map((template) => template.slug));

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

// Multi-file static templates (folder with index.html + assets).
const SLUG_TO_DIR: Record<string, string> = {
  'mohbuild-orbit': 'mohbuild-orbit',
  'sabq-running': 'sabq-running',
  'finlo-ar-glass': 'finlo-ar-glass',
  nabd: 'nabd',
  'templatemo-588-ebook-landing': 'templatemo-588-ebook-landing',
  'templatemo-611-maison-doree': 'templatemo-611-maison-doree',
  'templatemo-559-zay-shop': 'templatemo-559-zay-shop',
  'templatemo-571-hexashop': 'templatemo-571-hexashop',
  'templatemo-574-mexant': 'templatemo-574-mexant',
  'templatemo-575-leadership-event': 'templatemo-575-leadership-event',
  'templatemo-577-liberty-market': 'templatemo-577-liberty-market',
  'templatemo-428-kool-store': 'templatemo-428-kool-store',
  'templatemo-599-noir-fashion': 'templatemo-599-noir-fashion',
  'templatemo-582-tale-seo-agency': 'templatemo-582-tale-seo-agency',
  'templatemo-587-tiya-golf-club': 'templatemo-587-tiya-golf-club',
  'templatemo-593-personal-shape': 'templatemo-593-personal-shape',
  'templatemo-591-villa-agency': 'templatemo-591-villa-agency',
  fivefold: 'fivefold',
  landed: 'landed',
  callie: 'callie',
  gymlife: 'gymlife',
  'html5up-dimension': 'html5up-dimension',
  'html5up-editorial': 'html5up-editorial',
  'html5up-eventually': 'html5up-eventually',
  'html5up-phantom': 'html5up-phantom',
  'html5up-spectral': 'html5up-spectral',
  photolook: 'photolook',
  shionhouse: 'shionhouse',
  'startbootstrap-agency': 'startbootstrap-agency',
  'startbootstrap-grayscale': 'startbootstrap-grayscale',
  'templatemo-572': 'templatemo-572',
  'templatemo-631': 'templatemo-631',
  timezone: 'timezone',
  'lens-grid': 'lens-grid',
  'loamy-garden-workwear': 'loamy-garden-workwear',
  'iris-perfume-turn': 'iris-perfume-turn',
  'vell-lookbook': 'vell-lookbook',
  'book-archive': 'book-archive',
  'savanna-coach-booking': 'savanna-coach-booking',
  'freight-services-hero': 'freight-services-hero',
  'cross-border': 'cross-border',
  'workwear-store': 'workwear-store',
  'amouage': 'amouage',
  'jamra': 'jamra',
  'lumea-rose': 'lumea-rose',
  'sakba': 'sakba',
  'gissah-kuwait': 'gissah-kuwait',
  'madar-gt': 'madar-gt',
  ...Object.fromEntries(CUI_TEMPLATES.map((template) => [template.slug, template.slug])),
};

function resolveCandidates(rel: string): string[] {
  return [
    path.resolve(process.cwd(), 'src/site-factory/render/' + rel),
    path.resolve(process.cwd(), 'server/src/site-factory/render/' + rel),
  ];
}

function readTextFile(rel: string): string {
  for (const file of resolveCandidates(rel)) {
    if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  }
  throw new Error(rel + ' not found');
}

function readHtml(slug: string): string {
  const fileName = SLUG_TO_FILE[slug];
  if (fileName) return readTextFile(fileName);
  const dirName = SLUG_TO_DIR[slug];
  if (dirName) return readTextFile(dirName + '/index.html');
  throw new Error(`No static demo for ${slug}`);
}

function isTextLike(file: string): boolean {
  return /\.(html?|css|js|mjs|json|svg|txt|xml|webmanifest|map)$/i.test(file);
}

function readDirFiles(slug: string): Record<string, RenderedFile> {
  const dirName = SLUG_TO_DIR[slug];
  if (!dirName) throw new Error(`No static dir for ${slug}`);
  let root = '';
  for (const candidate of resolveCandidates(dirName)) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) { root = candidate; break; }
  }
  if (!root) throw new Error(dirName + ' directory not found');
  const out: Record<string, RenderedFile> = {};
  const walk = (abs: string, rel: string) => {
    for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
      const childAbs = path.join(abs, entry.name);
      const childRel = rel ? rel + '/' + entry.name : entry.name;
      if (entry.isDirectory()) walk(childAbs, childRel);
      else if (entry.isFile()) {
        const buf = fs.readFileSync(childAbs);
        if (isTextLike(entry.name)) out[childRel] = { content: buf.toString('utf8'), encoding: 'utf8', type: mimeFor(childRel) };
        else out[childRel] = { content: buf.toString('base64'), encoding: 'base64', type: mimeFor(childRel) };
      }
    }
  };
  walk(root, '');
  return out;
}

const AOS_DEMO_SITE = {
  siteName: 'AOS Tech Store',
  tagline: 'Digital services, AI tools, and web solutions',
  description: 'AOS Tech Store helps businesses with websites, AI tools, digital services, and technical support.',
  category: 'business',
  phone: '0674113290',
  whatsapp: '213674113290',
  email: 'ayoub.office.services@gmail.com',
  address: 'Algeria',
  city: 'Algeria',
  hours: '',
  currency: 'DA ',
  language: 'en',
  products: [],
  services: [],
};

function readSharedVendor(): RenderedFile | null {
  for (const file of resolveCandidates('_shared/vendor/runtime.production.min.js')) {
    if (fs.existsSync(file)) {
      return { content: fs.readFileSync(file, 'utf8'), encoding: 'utf8', type: 'text/javascript; charset=utf-8' };
    }
  }
  return null;
}

/** Downloaded/published copies must run offline, so expose the shared runtime under vendor/. */
function makeCuiFilesStandalone(files: Record<string, RenderedFile>): Record<string, RenderedFile> {
  const vendor = readSharedVendor();
  if (vendor) files['vendor/runtime.production.min.js'] = vendor;
  return files;
}

function injectDemoBranding(html: string, slug: string): string {
  // The imported copy-any-ui templates already carry their own AOS title, metadata
  // and window.__AOS_SITE__ hook, so keep them intact.
  if (html.includes('window.__AOS_SITE__') && html.includes('window.__AOS_TEMPLATE_SLUG__')) return html;
  const aosScript = `<script>window.__AOS_SITE__=${JSON.stringify(AOS_DEMO_SITE).replace(/</g, '\\u003c')};window.__AOS_TEMPLATE_SLUG__=${JSON.stringify(slug)};</script>`;
  let out = html;
  const title = `AOS Tech Store - ${slug.replace(/[-_]+/g, ' ')}`;
  out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`);
  if (out.includes('</head>')) out = out.replace('</head>', `${aosScript}\n</head>`);
  else out = aosScript + '\n' + out;
  return out;
}

export function renderStaticDemo(slug: string, _lang: Lang): RenderedSite {
  if (SLUG_TO_DIR[slug]) {
    const files = readDirFiles(slug);
    for (const [name, file] of Object.entries(files)) {
      if (file.encoding === 'utf8' && /\.html?$/i.test(name)) {
        file.content = injectDemoBranding(file.content, slug);
      }
    }
    if (CUI_SLUGS.has(slug)) makeCuiFilesStandalone(files);
    const size = Object.values(files).reduce((n, f) => n + (f.encoding === 'base64' ? Math.ceil(f.content.length * 0.75) : Buffer.byteLength(f.content, 'utf8')), 0);
    return { files, defaultPage: 'index.html', pages: { ar: 'index.html', fr: 'index.html', en: 'index.html' }, siteUrl: `/templates/${slug}`, previewUrl: `/templates/${slug}`, size };
  }
  const html = injectDemoBranding(readHtml(slug), slug);
  const files = { 'index.html': { content: html, encoding: 'utf8' as const, type: 'text/html; charset=utf-8' } };
  const size = Buffer.byteLength(html, 'utf8');
  return { files, defaultPage: 'index.html', pages: { ar: 'index.html', fr: 'index.html', en: 'index.html' }, siteUrl: `/templates/${slug}`, previewUrl: `/templates/${slug}`, size };
}

export function hasStaticDemo(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(SLUG_TO_FILE, slug) || Object.prototype.hasOwnProperty.call(SLUG_TO_DIR, slug);
}
export function readStaticDemoFiles(slug: string): Record<string, RenderedFile> {
  if (SLUG_TO_DIR[slug]) {
    const files = readDirFiles(slug);
    return CUI_SLUGS.has(slug) ? makeCuiFilesStandalone(files) : files;
  }
  const html = readHtml(slug);
  return { 'index.html': { content: html, encoding: 'utf8' as const, type: 'text/html; charset=utf-8' } };
}

function stripLargeImages(value: string | null | undefined): string | null {
  if (!value) return null;
  return /^data:/i.test(value) ? null : value;
}

function injectBranding(html: string, config: RenderConfig): string {
  const title = config.tagline ? `${config.siteName} - ${config.tagline}` : config.siteName;
  const description = (config.description || config.tagline || config.siteName || '').replace(/\s+/g, ' ').trim().slice(0, 158);
  let out = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`);
  const descriptionTag = `<meta name="description" content="${attr(description)}">`;
  if (/<meta\s+name=["']description["'][^>]*>/i.test(out)) out = out.replace(/<meta\s+name=["']description["'][^>]*>/i, descriptionTag);
  else out = out.replace(/<\/head>/i, `${descriptionTag}\n</head>`);
  if (config.preview && !/<meta\s+name=["']robots["']/i.test(out)) out = out.replace(/<\/head>/i, '<meta name="robots" content="noindex,nofollow">\n</head>');
  const injectedProducts = (config.products || []).map((product) => ({ name: product.name, description: product.description || '', price: Number(product.price) || 0, category: product.category || '', imageUrl: stripLargeImages(product.imageUrl) }));
  const aosSite = { siteName: config.siteName, tagline: config.tagline || '', description: config.description || '', category: config.category || '', phone: config.phone || '', whatsapp: config.whatsapp || '', email: config.email || '', address: config.address || '', city: config.city || '', hours: config.hours || '', currency: 'DA ', language: config.language, products: injectedProducts, services: (config.services || []).map((service) => ({ title: service.title, description: service.description })) };
  const aosScript = `<script>window.__AOS_SITE__=${JSON.stringify(aosSite).replace(/</g, '\\u003c')};</script>`;
  if (out.includes('</head>')) out = out.replace('</head>', `${aosScript}\n</head>`); else out = aosScript + '\n' + out;
  const brandName = esc(config.siteName || '').toUpperCase();
  if (brandName) out = out.replace(/(<[^>]*id=["']siteLogo["'][^>]*>)([\s\S]*?)(<\/[^>]+>)/i, `$1${brandName}$3`);
  return out;
}

export function renderStaticSite(config: RenderConfig): RenderedSite {
  const isCui = CUI_SLUGS.has(config.templateSlug);
  const rawHtml = readHtml(config.templateSlug);
  const html = injectBranding(rawHtml, config);
  const domain = (config.customDomain || `${config.subdomain}.pages.dev`).replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  const siteUrl = `https://${domain}`;
  const products = (config.products || []).map((product) => ({ name: product.name, description: product.description || '', price: Number(product.price) || 0, category: product.category || '', imageUrl: stripLargeImages(product.imageUrl) }));
  const reference = { template: config.templateSlug, siteName: config.siteName, tagline: config.tagline, description: config.description, category: config.category, language: config.language, siteUrl, phone: config.phone, whatsapp: config.whatsapp, email: config.email, address: config.address, city: config.city, hours: config.hours || '', socials: config.socials || {}, services: (config.services || []).map((service) => ({ title: service.title, description: service.description })), products };
  const readme = [
    'AOS Site Factory - template package',
    '===================================',
    `Template: ${config.templateSlug}`,
    `Site: ${config.siteName}`,
    `URL: ${siteUrl}`,
    '',
    'This is a standalone static website package. Edit index.html (and assets) in a code editor, then upload the folder to Cloudflare Pages or any static host.',
    'site-data.json is a reference copy of the customer details and requested products.',
    '',
    `Requested products (${products.length}):`,
    ...(products.length ? products.map((product, index) => `${index + 1}. ${product.name} - ${product.price} DZD${product.category ? ` [${product.category}]` : ''}${product.description ? ` - ${product.description}` : ''}`) : ['- No customer products were entered.']),
    '',
  ].join('\n');

  const files: Record<string, RenderedFile> = SLUG_TO_DIR[config.templateSlug] ? readDirFiles(config.templateSlug) : {};
  if (isCui) makeCuiFilesStandalone(files);
  files['index.html'] = { content: html, encoding: 'utf8', type: 'text/html; charset=utf-8' };
  files['README.txt'] = { content: readme, encoding: 'utf8', type: 'text/plain; charset=utf-8' };
  files['site-data.json'] = { content: JSON.stringify(reference, null, 2), encoding: 'utf8', type: 'application/json; charset=utf-8' };
  const size = Object.values(files).reduce((total, file) => total + (file.encoding === 'base64' ? Math.ceil(file.content.length * 0.75) : Buffer.byteLength(file.content, 'utf8')), 0);
  return { files, defaultPage: 'index.html', pages: { ar: 'index.html', fr: 'index.html', en: 'index.html' }, siteUrl, previewUrl: undefined, size };
}


