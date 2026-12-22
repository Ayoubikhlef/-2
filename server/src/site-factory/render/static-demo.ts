import fs from 'node:fs';
import path from 'node:path';
import type { RenderedSite } from './types';
import type { Lang } from '../defaults';

const SLUG_TO_FILE: Record<string, string> = {
  portale: 'portale-demo.html',
  slhtte: 'slhtte-demo.html',
  'oat-ember': 'oat-ember-demo.html',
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
