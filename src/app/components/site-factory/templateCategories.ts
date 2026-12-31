/* Display-only taxonomy for the template gallery.
 *
 * The server catalog already stores a machine `category` key on every template
 * (defaults.ts). It is deliberately left untouched: this file only maps those
 * existing keys to the nine human-facing buckets used by the gallery filters.
 * No template name, description, slug or category value is changed here.
 */

import type { Localized } from './factoryUtils';

export const DISPLAY_CATEGORIES = [
  'trade',
  'food',
  'health',
  'business',
  'auto',
  'property',
  'education',
  'creative',
  '3d',
  'services',
] as const;

export type DisplayCategory = (typeof DISPLAY_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<DisplayCategory, Localized> = {
  trade: { ar: 'التجارة والأزياء', fr: 'Commerce et mode', en: 'Commerce & fashion' },
  food: { ar: 'المطاعم والحلويات', fr: 'Restaurants et pâtisseries', en: 'Food & sweets' },
  health: { ar: 'الصحة', fr: 'Santé', en: 'Health' },
  business: { ar: 'الأعمال', fr: 'Affaires et métiers', en: 'Business' },
  auto: { ar: 'السيارات', fr: 'Automobile', en: 'Automotive' },
  property: { ar: 'سياحة وعقارية', fr: 'Tourisme et immobilier', en: 'Travel & property' },
  education: { ar: 'التعليم والرياضة', fr: 'Éducation et sport', en: 'Education & sport' },
  creative: { ar: 'الإبداع والتسويق', fr: 'Création et marketing', en: 'Creative & marketing' },
  '3d': { ar: 'مواقع 3D', fr: 'Sites 3D', en: '3D websites' },
  services: { ar: 'الخدمات والعناية', fr: 'Services et entretien', en: 'Services & care' },
};

/* Soft category tint used only while a real thumbnail is loading or missing. */
export const CATEGORY_TINT: Record<DisplayCategory, string> = {
  trade: 'bg-[#e8f0ff] dark:bg-[#111c33]',
  food: 'bg-[#fff1df] dark:bg-[#2b2013]',
  health: 'bg-[#e4f5f0] dark:bg-[#102924]',
  business: 'bg-[#e9eef8] dark:bg-[#151d31]',
  auto: 'bg-[#fdeaef] dark:bg-[#2d1620]',
  property: 'bg-[#e6f3f8] dark:bg-[#10252d]',
  education: 'bg-[#f0eafd] dark:bg-[#1e1831]',
  creative: 'bg-[#f7ecf6] dark:bg-[#2a1b2a]',
  '3d': 'bg-[#e8ecff] dark:bg-[#141a33]',
  services: 'bg-[#e9f5ea] dark:bg-[#132718]',
};

const BY_CATEGORY: Record<string, DisplayCategory> = {
  store: 'trade',
  boutique: 'trade',
  fashion: 'trade',
  electronics: 'trade',
  digital: 'trade',
  agriculture: 'trade',
  restaurant: 'food',
  food: 'food',
  bakery: 'food',
  bistro: 'food',
  medical: 'health',
  pharmacy: 'health',
  clinic: 'health',
  company: 'business',
  card: 'business',
  lawyer: 'business',
  construction: 'business',
  saas: 'business',
  nonprofit: 'business',
  showroom: 'auto',
  automotive: 'auto',
  carrental: 'auto',
  realestate: 'property',
  travel: 'property',
  hotel: 'property',
  education: 'education',
  fitness: 'education',
  gym: 'education',
  portfolio: 'creative',
  landing: 'creative',
  visual: 'creative',
  agency: 'creative',
  photography: 'creative',
  beauty: 'services',
  wedding: 'services',
  cleaning: 'services',
  service: 'services',
  events: 'services',
  // copy-any-ui collections: pricing/dashboards/heroes/sections/games.
  pricing: 'business',
  dashboard: 'business',
  game: 'creative',
  hero: 'creative',
  section: 'creative',
};

export const THREE_D_SLUGS = new Set([
  'ascend',
  'nova',
  'mercury',
  'voltrix',
  'aeris',
  'prism',
  'portale',
  'slhtte',
  'oat-ember',
  'vestra',
  'harlow-barbershop',
  'copperline-gym',
  'krung-travel',
  'jack-3d-portfolio',
  'aero-drift-sneaker',
  'lumen-wick-candle',
  'maison-verrel-rail',
  'perle-dress-rail',
  'virtualfit-tryon',
  'velia-creative-ai',
  'rovin-chrome-footer',
  'harborlux-summit',
  'cave-ostara-cheese',
  'maison-levain-bakery',
  'halden-peaks-alpine',
  'ember-bun-burger',
  'seoul-street-menu',
  'ember-wick-scents',
  'haven-smart-home',
  'kerbside-streetwear',
  'aperture-row-camera',
  'orvel-fragrance-store',
  'bloom-ai-hero',
  'nexova-404-planet',
  'atelia-spatial-closet',
  'n07-parka-3d-dashboard',
  'volta-haus',
  'aos-devices-orbit',
  'aos-circuit-city',
  'aos-delivery-globe',
  'aos-neural',
  'aos-paper-to-pixels',
  'aos-workshop-diorama',
  'lens-grid',
  'iris-perfume-turn',
  'book-archive',
  'savanna-coach-booking',
  'lumea-rose',
]);

export function isThreeDTemplate(slug: string): boolean {
  return THREE_D_SLUGS.has(slug);
}

/* Imported copy-any-ui templates that have a live preview page under /templates/<slug>/. */
export function isCuiTemplate(slug: string): boolean {
  return slug.startsWith('cui-');
}

/* A few slugs need a more precise bucket than their coarse server category. */
const BY_SLUG: Record<string, DisplayCategory> = {
  'vibrant-commerce': 'trade',
  'premium-lifestyle': 'trade',
  'ecommerce-dz': 'trade',
  'fashion-boutique': 'trade',
  'jewelry-showroom': 'trade',
  handcrafts: 'trade',
  'digital-products': 'trade',
  'gradient-corporate': 'business',
  'translation-company': 'business',
  'lawyer-corporate': 'business',
  'accounting-office': 'business',
  'financial-advisor': 'business',
  'insurance-company': 'auto',
  'automotive-service': 'auto',
  'auto-tuning': 'auto',
  'car-wash': 'auto',
  'tire-service': 'auto',
  'online-courses': 'education',
  'language-school': 'education',
  'tutoring-service': 'education',
  'personal-trainer': 'education',
  'dance-studio': 'education',
  'yoga-studio': 'education',
  'hotel-resort': 'property',
  'travel-tourism': 'property',
  'airbnb-property': 'property',
  'bakery-patisserie': 'food',
  pizzeria: 'food',
  'coffee-cafe': 'food',
  'restaurant-mediterranean': 'food',
  'delivery-service': 'food',
  'private-clinic': 'health',
  'dental-center': 'health',
  'mental-health': 'health',
  hospital: 'health',
  'web-development': 'creative',
  'digital-marketing': 'creative',
  'seo-services': 'creative',
  'graphic-design': 'creative',
  'content-writer': 'creative',
  'video-production': 'creative',
  'photography-studio': 'creative',
  'dark-gallery': 'creative',
  'minimalist-portfolio': 'creative',
  'bold-branding': 'creative',
  neumorphic: 'creative',
  'elegant-portfolio': 'creative',
  'tech-dashboard': 'creative',
  storyteller: 'creative',
  'bold-portfolio': 'creative',
  'cleaning-service': 'services',
  'plumbing-service': 'services',
  'electrician-service': 'services',
  'pest-control': 'services',
  'moving-service': 'services',
  landscaping: 'services',
};

export function displayCategory(category: string, slug: string): DisplayCategory {
  if (THREE_D_SLUGS.has(slug)) return '3d';
  return BY_SLUG[slug] || BY_CATEGORY[category] || 'services';
}
