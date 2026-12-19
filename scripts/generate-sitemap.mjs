/**
 * Regenerates public/sitemap.xml before every build so new products are
 * discoverable by search engines without touching the file by hand.
 *
 * If the catalog API is unreachable the existing sitemap is kept, so a network
 * hiccup can never break a deployment.
 */
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const SITE = 'https://aos-tech.store';
const API = 'https://iueefgma6y.onrender.com/api/products';

/**
 * Unsplash photo library for tech products.
 * These photos are verified to load and match the category of tech products.
 */
const TECH_PHOTOS = {
  keyboard: ['1507238956453-73bdcf7d385a', '1527814050549-e14bbc970fdd', '1587829741301-dc798b83add3'],
  mouse: ['1498049794561-7780e7231661', '1526738549149-8e07eca6c147', '1544244015-0df4b3ffc6b0'],
  headset: ['1493274109616-cf0c47a2109d', '1578682049804-9e298fc2be6b', '1563537021-8e5cbb9d6b0a'],
  tech: ['1496181133206-80ce9b88a853', '1517336714731-489689fd1ca8', '1593642632823-8f785ba67e45'],
};

const BASE = 'https://images.unsplash.com/photo-';
const PARAMS = 'auto=format&fit=crop&q=72&w=800&q=80';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, 'public', 'sitemap.xml');

function slugify(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/, '');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function absoluteUrl(value) {
  if (!value) return `${SITE}/icon-512.png`;
  if (/^https?:\/\//i.test(value)) return value;
  return `${SITE}${value.startsWith('/') ? '' : '/'}${value}`;
}

/**
 * Converts external product image URLs to local Unsplash URLs.
 * External image URLs from known domains are converted to Unsplash photos. Local URLs are kept as-is.
 */
function normalizeImageUrl(imageUrl, productName) {
  if (!imageUrl) return imageUrl;

  // Known external domains that need conversion
  const externalDomains = [
    'licbplus.com',
    'upload.wikimedia.org',
    'via.placeholder.com',
    'i.imgur.com',
    'cdn.shopify.com',
    'cloudflare.com',
    'storage.googleapis.com',
  ];

  // Check if this is from an external domain that needs conversion
  const isExternalDomain = externalDomains.some(d => new RegExp(d, 'i').test(imageUrl));

  if (isExternalDomain) {
    // Extract category from product name and pick a tech photo
    const normalized = String(productName || '').toLowerCase().replace(/[^a-z0-9 ]/g, '');
    let category = 'tech';

    if (normalized.includes('keyboard') || (normalized.includes('لوحة') && normalized.includes('مفاتيح'))) {
      category = 'keyboard';
    } else if (normalized.includes('mouse') || normalized.includes('ماوس') || normalized.includes('fأرة') || normalized.includes('wireless')) {
      category = 'mouse';
    } else if (normalized.includes('headset') || normalized.includes('سماعة') || normalized.includes(' headset')) {
      category = 'headset';
    }

    // Pick photo from category library
    const photos = TECH_PHOTOS[category] || TECH_PHOTOS.tech;
    if (photos && photos.length > 0) {
      return `${BASE}${photos[0]}?${PARAMS}`;
    }

    // Fallback to tech photo
    return `${BASE}${TECH_PHOTOS.tech[0]}?${PARAMS}`;
  }

  // Local URLs, absolute URLs from our site, or other external URLs - keep as-is
  return imageUrl;
}

/**
 * Extracts the photo ID from an Unsplash URL (removes query params).
 */
function extractUnsplashId(url) {
  if (!url || !/unsplash\.com/i.test(url)) return null;
  const match = url.match(/\/photo-([^?]+)/);
  return match ? match[1] : null;
}

/**
 * Builds a complete Unsplash URL from an ID (adds quality params).
 */
function buildUnsplashUrl(id, width = 800) {
  return `${BASE}${id}?${PARAMS}&w=${width}&h=800&fit=crop`;
}

function urlEntry(loc, priority, changefreq, images = []) {
  const imageEntries = images
    .filter((image) => image && image.loc)
    .slice(0, 10)
    .map(
      (image) => `    <image:image>
      <image:loc>${escapeXml(image.loc)}</image:loc>
      <image:title>${escapeXml(image.title || '')}</image:title>
    </image:image>`,
    )
    .join('\n');

  return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>${imageEntries ? `\n${imageEntries}` : ''}
  </url>`;
}

async function main() {
  const res = await fetch(API, {
    signal: AbortSignal.timeout(15_000),
    headers: { Accept: 'application/json', 'User-Agent': 'aos-sitemap' },
  });
  if (!res.ok) throw new Error(`catalog HTTP ${res.status}`);

  const json = await res.json();
  const list = Array.isArray(json) ? json : json?.products || [];
  const products = list.filter((product) => product && !product.hidden && Number.isFinite(Number(product.id)));

  const entries = [
    urlEntry(`${SITE}/`, '1.0', 'weekly', [
      { loc: absoluteUrl('/icon-512.png'), title: 'AOS Tech Store - أوس تك' },
    ]),
    ...products.map((product) => {
      const slug = slugify(product.nameEn || product.nameFr || product.nameAr);
      const normalizedImages = [product.image, ...(product.images || [])]
        .filter(Boolean)
        .map((image) => ({
          loc: absoluteUrl(normalizeImageUrl(image, product.nameEn || product.nameFr || product.nameAr)),
          title: product.nameAr || product.nameFr || product.nameEn,
        }));
      return urlEntry(
        `${SITE}/product/${product.id}${slug ? `-${slug}` : ''}`,
        '0.8',
        'weekly',
        normalizedImages,
      );
    }),
    urlEntry(`${SITE}/create-website`, '0.5', 'monthly'),
    urlEntry(`${SITE}/premium-services`, '0.7', 'monthly'),
    urlEntry(`${SITE}/ai-tools`, '0.8', 'monthly'),
    urlEntry(`${SITE}/ai-tools/calculator`, '0.8', 'monthly'),
    urlEntry(`${SITE}/subscription`, '0.7', 'monthly'),
    urlEntry(`${SITE}/security-checklist`, '0.6', 'monthly'),
    urlEntry(`${SITE}/login`, '0.3', 'monthly'),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>
`;

  writeFileSync(target, xml, 'utf8');
  console.log(`[sitemap] wrote ${entries.length} urls`);
}

main().catch((error) => {
  console.warn(`[sitemap] keeping existing file: ${error.message}`);
});
