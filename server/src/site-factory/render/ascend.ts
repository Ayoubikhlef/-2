import fs from 'node:fs';
import path from 'node:path';
import type { RenderedSite } from './types';
import type { Lang } from '../defaults';

function readHtml(): string {
  const candidates = [
    path.resolve(process.cwd(), 'src/site-factory/render/ascend-demo.html'),
    path.resolve(process.cwd(), 'server/src/site-factory/render/ascend-demo.html'),
  ];
  for (const file of candidates) {
    if (fs.existsSync(file)) return fs.readFileSync(file, 'utf8');
  }
  throw new Error('ascend-demo.html not found');
}

export function renderAscendDemo(_lang: Lang): RenderedSite {
  const html = readHtml();
  const files = {
    'index.html': { content: html, encoding: 'utf8' as const, type: 'text/html; charset=utf-8' },
  };
  const size = Buffer.byteLength(html, 'utf8');
  return {
    files,
    defaultPage: 'index.html',
    pages: { ar: 'index.html', fr: 'index.html', en: 'index.html' },
    siteUrl: '/templates/ascend',
    previewUrl: '/templates/ascend',
    size,
  };
}
