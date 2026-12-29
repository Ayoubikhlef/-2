import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import type { AiStudioLanguage, VideoScenario, VideoScenarioScene } from './api';

/**
 * Product-video studio.
 *
 * The seller uploads one product photo; everything else is optional. The
 * renderer composes a short, silent, platform-ready ad on a canvas. Export
 * uses WebCodecs + mp4-muxer when available (fast, exact 30 fps, real MP4)
 * and falls back to MediaRecorder (WebM) on older browsers.
 *
 * No network request, no AI provider and no image upload: the photo never
 * leaves the browser.
 */

export type ProductVideoFormatId = 'reel' | 'square' | 'wide';
export type ProductVideoStyleId = 'atelier' | 'noir' | 'paper' | 'azure' | 'terra';
export type ProductVideoStyleChoice = ProductVideoStyleId | 'auto';

const VIDEO_STYLE_IDS: ProductVideoStyleId[] = ['atelier', 'noir', 'paper', 'azure', 'terra'];

export function resolveProductVideoStyle(choice: string | undefined, seed: string): ProductVideoStyleId {
  if (choice && (VIDEO_STYLE_IDS as string[]).includes(choice)) return choice as ProductVideoStyleId;
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return VIDEO_STYLE_IDS[(hash >>> 0) % VIDEO_STYLE_IDS.length];
}

type LangText = { ar: string; fr: string; en: string };

export type ProductVideoFormat = {
  id: ProductVideoFormatId;
  width: number;
  height: number;
  ratio: string;
  name: LangText;
  hint: LangText;
};

export const PRODUCT_VIDEO_FORMATS: ProductVideoFormat[] = [
  {
    id: 'reel',
    width: 1080,
    height: 1920,
    ratio: '9:16',
    name: { ar: 'ريلز / ستوري', fr: 'Reels / Story', en: 'Reels / Story' },
    hint: { ar: 'للهاتف والمنصات القصيرة', fr: 'Pour mobile et formats courts', en: 'For mobile and short feeds' },
  },
  {
    id: 'square',
    width: 1080,
    height: 1080,
    ratio: '1:1',
    name: { ar: 'مربع', fr: 'Carré', en: 'Square' },
    hint: { ar: 'للمنشورات والكتالوج', fr: 'Pour posts et catalogue', en: 'For posts and catalogues' },
  },
  {
    id: 'wide',
    width: 1920,
    height: 1080,
    ratio: '16:9',
    name: { ar: 'أفقي', fr: 'Paysage', en: 'Landscape' },
    hint: { ar: 'ليوتيوب والمواقع', fr: 'Pour YouTube et sites', en: 'For YouTube and websites' },
  },
];

export type ProductVideoStyle = {
  id: ProductVideoStyleId;
  name: LangText;
  hint: LangText;
  /** Three swatches used by the picker. */
  swatches: [string, string, string];
};

export const PRODUCT_VIDEO_STYLES: ProductVideoStyle[] = [
  {
    id: 'atelier',
    name: { ar: 'أتيليه', fr: 'Atelier', en: 'Atelier' },
    hint: { ar: 'أخضر داكن وذهبي — فخم وهادئ', fr: 'Vert profond et or — calme et haut de gamme', en: 'Deep green and gold — calm and premium' },
    swatches: ['#0b2a24', '#d7ad5f', '#f6f1e4'],
  },
  {
    id: 'noir',
    name: { ar: 'نوار', fr: 'Noir', en: 'Noir' },
    hint: { ar: 'أسود وشامبانيا — إضاءة معرض', fr: 'Noir et champagne — éclairage galerie', en: 'Black and champagne — gallery light' },
    swatches: ['#0a0a09', '#c9a45c', '#f4ecdc'],
  },
  {
    id: 'paper',
    name: { ar: 'ورق', fr: 'Papier', en: 'Paper' },
    hint: { ar: 'عاجي وطيني — تحريري ونظيف', fr: 'Ivoire et terre cuite — éditorial', en: 'Ivory and terracotta — editorial' },
    swatches: ['#f3eee3', '#b23a1b', '#161411'],
  },
  {
    id: 'azure',
    name: { ar: 'أزور', fr: 'Azur', en: 'Azure' },
    hint: { ar: 'أزرق ليلي وسماوي — تقني', fr: 'Bleu nuit et cyan — technologique', en: 'Night blue and cyan — technical' },
    swatches: ['#061a33', '#7dd3fc', '#edf7ff'],
  },
  {
    id: 'terra',
    name: { ar: 'تيرّا', fr: 'Terra', en: 'Terra' },
    hint: { ar: 'طيني دافئ — طبيعي وإنساني', fr: 'Terre chaude — naturel et humain', en: 'Warm clay — natural and human' },
    swatches: ['#2a1612', '#e8a06a', '#fbeee0'],
  },
];

export type ProductVideoContent = {
  productName: string;
  price: string;
  contact: string;
  hook: string;
  cta: string;
  language: AiStudioLanguage;
};

export type ProductVideoRendererOptions = {
  format: ProductVideoFormatId;
  style: ProductVideoStyleId;
  duration: number;
  content: ProductVideoContent;
  image: HTMLImageElement;
  /** Render below the final resolution for the live preview (0.25–1). */
  scale?: number;
};

export type ProductVideoExport = {
  blob: Blob;
  mime: string;
  extension: 'mp4' | 'webm';
  poster: string;
  width: number;
  height: number;
  duration: number;
};

type Copy = {
  product: string;
  hook: string;
  cta: string;
  contact: string;
  newTag: string;
};

const COPY: Record<AiStudioLanguage, Copy> = {
  ar: {
    product: 'منتج جديد',
    hook: 'اختيار يستحق الاكتشاف',
    cta: 'اطلبه الآن',
    contact: 'تواصل معنا للطلب',
    newTag: 'جديد',
  },
  fr: {
    product: 'Nouveau produit',
    hook: 'Un choix qui mérite le détour',
    cta: 'Commander',
    contact: 'Écrivez-nous pour commander',
    newTag: 'Nouveau',
  },
  en: {
    product: 'New product',
    hook: 'A choice worth discovering',
    cta: 'Order now',
    contact: 'Message us to order',
    newTag: 'New',
  },
};

type VideoTheme = {
  bgTop: string;
  bgBottom: string;
  ink: string;
  muted: string;
  soft: string;
  accent: string;
  accentInk: string;
  panel: string;
  panelStroke: string;
  frameStroke: string;
  mat: string;
  glow: string;
  grid: string;
  grain: number;
  chrome: string;
};

const THEMES: Record<ProductVideoStyleId, VideoTheme> = {
  atelier: {
    bgTop: '#0d2f28',
    bgBottom: '#061813',
    ink: '#f6f1e4',
    muted: 'rgba(246,241,228,.66)',
    soft: 'rgba(246,241,228,.09)',
    accent: '#d7ad5f',
    accentInk: '#14231e',
    panel: '#123029',
    panelStroke: 'rgba(215,173,95,.44)',
    frameStroke: 'rgba(246,241,228,.2)',
    mat: '#0a211c',
    glow: 'rgba(215,173,95,.19)',
    grid: 'rgba(246,241,228,.045)',
    grain: 0.09,
    chrome: 'light',
  },
  noir: {
    bgTop: '#0b0a09',
    bgBottom: '#181410',
    ink: '#f4ecdc',
    muted: 'rgba(244,236,220,.62)',
    soft: 'rgba(244,236,220,.08)',
    accent: '#c9a45c',
    accentInk: '#15110c',
    panel: '#141210',
    panelStroke: 'rgba(201,164,92,.45)',
    frameStroke: 'rgba(244,236,220,.16)',
    mat: '#0d0c0b',
    glow: 'rgba(201,164,92,.18)',
    grid: 'rgba(244,236,220,.032)',
    grain: 0.12,
    chrome: 'light',
  },
  paper: {
    bgTop: '#f4efe4',
    bgBottom: '#e5dccb',
    ink: '#17140f',
    muted: 'rgba(23,20,15,.62)',
    soft: 'rgba(23,20,15,.07)',
    accent: '#b23a1b',
    accentInk: '#fff8ef',
    panel: '#fffdf8',
    panelStroke: 'rgba(23,20,15,.16)',
    frameStroke: 'rgba(23,20,15,.18)',
    mat: '#f3eee3',
    glow: 'rgba(178,58,27,.12)',
    grid: 'rgba(23,20,15,.055)',
    grain: 0.07,
    chrome: 'dark',
  },
  azure: {
    bgTop: '#061a33',
    bgBottom: '#08233f',
    ink: '#edf7ff',
    muted: 'rgba(237,247,255,.64)',
    soft: 'rgba(237,247,255,.08)',
    accent: '#7dd3fc',
    accentInk: '#04121f',
    panel: '#0b2542',
    panelStroke: 'rgba(125,211,252,.4)',
    frameStroke: 'rgba(237,247,255,.18)',
    mat: '#071c36',
    glow: 'rgba(56,189,248,.17)',
    grid: 'rgba(125,211,252,.075)',
    grain: 0.1,
    chrome: 'light',
  },
  terra: {
    bgTop: '#2a1612',
    bgBottom: '#3b2118',
    ink: '#fbeee0',
    muted: 'rgba(251,238,224,.64)',
    soft: 'rgba(251,238,224,.09)',
    accent: '#e8a06a',
    accentInk: '#2a1612',
    panel: '#3a2119',
    panelStroke: 'rgba(232,160,106,.4)',
    frameStroke: 'rgba(251,238,224,.18)',
    mat: '#2d1813',
    glow: 'rgba(232,160,106,.17)',
    grid: 'rgba(251,238,224,.045)',
    grain: 0.1,
    chrome: 'light',
  },
};

const FPS = 30;

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp(t), 3);
}

function easeOutExpo(t: number): number {
  const p = clamp(t);
  return p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
}

function easeInOutCubic(t: number): number {
  const p = clamp(t);
  return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
}

function rgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const value = Number.parseInt(full, 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function displayFont(language: AiStudioLanguage): string {
  return language === 'ar'
    ? '"IBM Plex Sans Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif'
    : '"Bricolage Grotesque","IBM Plex Sans Arabic",system-ui,sans-serif';
}

function bodyFont(language: AiStudioLanguage): string {
  return '"IBM Plex Sans Arabic","Bricolage Grotesque",system-ui,sans-serif';
}

function clean(value: string | undefined, max: number): string {
  return (value || '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function resolveCopy(content: ProductVideoContent): Copy & { product: string; hook: string; cta: string; contact: string } {
  const fallback = COPY[content.language];
  const product = clean(content.productName, 90) || fallback.product;
  const hook = clean(content.hook, 120) || fallback.hook;
  const cta = clean(content.cta, 40) || fallback.cta;
  const contact = clean(content.contact, 60) || fallback.contact;
  return {
    ...fallback,
    product,
    hook: hook.toLowerCase() === product.toLowerCase() ? '' : hook,
    cta,
    contact,
  };
}

function getFormat(id: ProductVideoFormatId): ProductVideoFormat {
  return PRODUCT_VIDEO_FORMATS.find((format) => format.id === id) || PRODUCT_VIDEO_FORMATS[0];
}

function getTheme(id: ProductVideoStyleId): VideoTheme {
  return THEMES[id] || THEMES.atelier;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, Math.min(width, height) / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function containRect(
  imageWidth: number,
  imageHeight: number,
  x: number,
  y: number,
  width: number,
  height: number,
  zoom = 1,
): { x: number; y: number; width: number; height: number } {
  const scale = Math.min(width / imageWidth, height / imageHeight) * zoom;
  const drawWidth = imageWidth * scale;
  const drawHeight = imageHeight * scale;
  return {
    x: x + (width - drawWidth) / 2,
    y: y + (height - drawHeight) / 2,
    width: drawWidth,
    height: drawHeight,
  };
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  if (!text) return [];
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (!line || ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
      continue;
    }
    lines.push(line);
    line = word;
    if (lines.length === maxLines) break;
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length === maxLines && words.length > 0) {
    const joined = lines.join(' ').split(/\s+/).length;
    if (joined < words.length) {
      let last = lines[maxLines - 1];
      while (last.length > 2 && ctx.measureText(`${last}…`).width > maxWidth) {
        last = last.slice(0, -1).trimEnd();
      }
      lines[maxLines - 1] = `${last}…`;
    }
  }
  return lines.slice(0, maxLines);
}

function wrapAllLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (!line || ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
      continue;
    }
    lines.push(line);
    line = word;
  }
  if (line) lines.push(line);
  return lines;
}

type FittedLines = { lines: string[]; size: number; lineHeight: number };

/**
 * Wraps copy at the preferred size, then steps the size down until the whole
 * text fits the allowed line count. Only at the minimum size is it truncated,
 * with an ellipsis, so long product names stay readable instead of being cut
 * off mid-sentence at full size.
 */
function fitLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  preferredSize: number,
  minSize: number,
  lineHeightRatio: number,
  fontFor: (size: number) => string,
): FittedLines {
  const floor = Math.max(14, Math.round(minSize));
  let size = Math.max(floor, Math.round(preferredSize));
  let lines: string[] = [];
  for (;;) {
    ctx.font = fontFor(size);
    lines = wrapAllLines(ctx, text, maxWidth);
    if (lines.length <= maxLines) {
      return { lines, size, lineHeight: size * lineHeightRatio };
    }
    if (size <= floor) break;
    const next = Math.max(floor, Math.round(size * 0.94));
    if (next === size) break;
    size = next;
  }
  ctx.font = fontFor(size);
  const kept = lines.slice(0, Math.max(1, maxLines));
  let last = kept[kept.length - 1] || '';
  while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, -1).trimEnd();
  }
  kept[kept.length - 1] = `${last}…`;
  return { lines: kept, size, lineHeight: size * lineHeightRatio };
}

function makeGrain(size = 180): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const image = ctx.createImageData(size, size);
  let seed = 2166136261;
  for (let index = 0; index < image.data.length; index += 4) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const value = (seed >>> 0) % 255;
    image.data[index] = value;
    image.data[index + 1] = value;
    image.data[index + 2] = value;
    image.data[index + 3] = 16 + ((seed >>> 8) % 30);
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

export function ensureVideoFonts(): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return Promise.resolve();
  const loads = [
    document.fonts.load('600 72px "IBM Plex Sans Arabic"', 'منتج جديد'),
    document.fonts.load('400 40px "IBM Plex Sans Arabic"', 'نص توضيحي'),
    document.fonts.load('700 72px "Bricolage Grotesque"', 'New product'),
    document.fonts.load('500 40px "Bricolage Grotesque"', 'A short line'),
  ].map((promise) => promise.catch(() => undefined));
  return Promise.all(loads).then(() => document.fonts.ready.catch(() => undefined)).then(() => undefined);
}

type Layout = {
  width: number;
  height: number;
  portrait: boolean;
  wide: boolean;
  rtl: boolean;
  margin: number;
  frame: { x: number; y: number; width: number; height: number };
  textX: number;
  align: CanvasTextAlign;
  chip: { x: number; y: number };
  name: { y: number; size: number; lineHeight: number; maxWidth: number };
  hook: { size: number; lineHeight: number; maxWidth: number; gap: number };
  cta: { y: number; size: number; maxWidth: number };
  contact: { y: number; size: number; maxWidth: number };
};

function buildLayout(format: ProductVideoFormat, rtl: boolean): Layout {
  const { width: W, height: H } = format;
  const portrait = H > W * 1.2;
  const wide = W > H * 1.2;
  const margin = portrait ? Math.round(W * 0.078) : wide ? Math.round(W * 0.05) : Math.round(W * 0.067);
  const textX = rtl ? W - margin : margin;
  const align: CanvasTextAlign = rtl ? 'right' : 'left';

  if (portrait) {
    const frame = {
      x: margin,
      y: Math.round(H * 0.13),
      width: W - margin * 2,
      height: Math.round(H * 0.43),
    };
    return {
      width: W,
      height: H,
      portrait,
      wide,
      rtl,
      margin,
      frame,
      textX,
      align,
      chip: { x: rtl ? W - margin : margin, y: Math.round(H * 0.052) },
      name: { y: Math.round(H * 0.635), size: Math.round(W * 0.072), lineHeight: 1.12, maxWidth: W - margin * 2 },
      hook: { size: Math.round(W * 0.032), lineHeight: 1.45, maxWidth: W - margin * 2, gap: Math.round(H * 0.017) },
      cta: { y: Math.round(H * 0.795), size: Math.round(W * 0.043), maxWidth: W - margin * 2 },
      contact: { y: Math.round(H * 0.88), size: Math.round(W * 0.026), maxWidth: W - margin * 2 },
    };
  }

  if (wide) {
    const frameWidth = Math.round(W * 0.3);
    const frame = {
      x: rtl ? margin : W - margin - frameWidth,
      y: Math.round(H * 0.19),
      width: frameWidth,
      height: Math.round(H * 0.64),
    };
    const textWidth = W - margin * 2 - frameWidth - Math.round(W * 0.045);
    return {
      width: W,
      height: H,
      portrait,
      wide,
      rtl,
      margin,
      frame,
      textX,
      align,
      chip: { x: rtl ? W - margin : margin, y: Math.round(H * 0.1) },
      name: { y: Math.round(H * 0.32), size: Math.round(W * 0.043), lineHeight: 1.08, maxWidth: textWidth },
      hook: { size: Math.round(W * 0.019), lineHeight: 1.45, maxWidth: textWidth * 0.92, gap: Math.round(H * 0.022) },
      cta: { y: Math.round(H * 0.66), size: Math.round(W * 0.021), maxWidth: textWidth },
      contact: { y: Math.round(H * 0.79), size: Math.round(W * 0.013), maxWidth: textWidth },
    };
  }

  const frameWidth = Math.round(W * 0.39);
  const frame = {
    x: rtl ? margin : W - margin - frameWidth,
    y: Math.round(H * 0.19),
    width: frameWidth,
    height: Math.round(H * 0.5),
  };
  const textWidth = W - margin * 2 - frameWidth - Math.round(W * 0.055);
  return {
    width: W,
    height: H,
    portrait,
    wide,
    rtl,
    margin,
    frame,
    textX,
    align,
    chip: { x: rtl ? W - margin : margin, y: Math.round(H * 0.085) },
    name: { y: Math.round(H * 0.31), size: Math.round(W * 0.051), lineHeight: 1.08, maxWidth: textWidth },
    hook: { size: Math.round(W * 0.023), lineHeight: 1.45, maxWidth: textWidth * 0.94, gap: Math.round(H * 0.024) },
    cta: { y: Math.round(H * 0.67), size: Math.round(W * 0.024), maxWidth: textWidth },
    contact: { y: Math.round(H * 0.79), size: Math.round(W * 0.015), maxWidth: textWidth },
  };
}

function drawTag(
  ctx: CanvasRenderingContext2D,
  text: string,
  layout: Layout,
  theme: VideoTheme,
  language: AiStudioLanguage,
  alpha: number,
): void {
  if (!text || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.direction = layout.rtl ? 'rtl' : 'ltr';
  ctx.textAlign = layout.align;
  ctx.textBaseline = 'middle';
  ctx.font = `500 ${Math.round(layout.width * 0.0145)}px ${bodyFont(language)}`;
  const paddingX = layout.width * 0.017;
  const height = layout.width * 0.036;
  const width = ctx.measureText(text).width + paddingX * 2 + height * 0.46;
  const x = layout.rtl ? layout.chip.x - width : layout.chip.x;
  const y = layout.chip.y - height / 2;

  roundedRect(ctx, x, y, width, height, height / 2);
  ctx.fillStyle = theme.soft;
  ctx.fill();
  ctx.strokeStyle = theme.panelStroke;
  ctx.lineWidth = Math.max(1, layout.width * 0.0012);
  ctx.stroke();

  const dotX = layout.rtl ? x + width - paddingX * 0.15 - height * 0.14 : x + paddingX * 0.15 + height * 0.14;
  ctx.beginPath();
  ctx.arc(dotX, layout.chip.y, height * 0.11, 0, Math.PI * 2);
  ctx.fillStyle = theme.accent;
  ctx.fill();

  const textX = layout.rtl ? x + width - paddingX - height * 0.36 : x + paddingX + height * 0.36;
  ctx.fillStyle = theme.ink;
  ctx.fillText(text, textX, layout.chip.y + height * 0.02);
  ctx.restore();
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  layout: Layout,
  theme: VideoTheme,
  time: number,
  duration: number,
  grain: HTMLCanvasElement,
): void {
  const { width: W, height: H } = layout;
  const intro = easeOutCubic(time / Math.min(1.1, duration * 0.16));

  const gradient = ctx.createLinearGradient(0, 0, W * 0.4, H);
  gradient.addColorStop(0, theme.bgTop);
  gradient.addColorStop(1, theme.bgBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // A soft pool of light behind the product, never a decorative rainbow.
  const glowX = layout.rtl ? W * 0.36 : W * 0.64;
  const glowY = layout.portrait ? H * 0.35 : H * 0.5;
  const glowRadius = Math.max(W, H) * 0.48;
  const glow = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, glowRadius);
  glow.addColorStop(0, theme.glow);
  glow.addColorStop(0.55, rgba(theme.glow.startsWith('rgba') ? '#ffffff' : theme.glow, 0.03));
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = 0.55 + intro * 0.45;
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Hairline grid: a measured backdrop for the editorial themes.
  if (layout.portrait || layout.wide) {
    const step = Math.round(Math.min(W, H) * 0.075);
    ctx.save();
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    for (let x = step; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = step; y < H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // A single drawn rule, top and bottom, gives the frame a printed feel.
  ctx.save();
  ctx.strokeStyle = rgba(theme.chrome === 'light' ? '#ffffff' : '#000000', 0.14);
  ctx.lineWidth = Math.max(1, W * 0.0009);
  ctx.beginPath();
  ctx.moveTo(layout.margin, layout.margin * 0.62);
  ctx.lineTo(W - layout.margin, layout.margin * 0.62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(layout.margin, H - layout.margin * 0.54);
  ctx.lineTo(W - layout.margin, H - layout.margin * 0.54);
  ctx.stroke();
  ctx.restore();

  // Vignette: keeps the eye on the product.
  const vignette = ctx.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.18, W / 2, H * 0.46, Math.max(W, H) * 0.75);
  vignette.addColorStop(0, 'rgba(0,0,0,0)');
  vignette.addColorStop(1, rgba('#000000', 0.35));
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  // Film grain, tiled and shifted slowly so it reads as texture, not noise.
  const pattern = ctx.createPattern(grain, 'repeat');
  if (pattern) {
    ctx.save();
    ctx.globalAlpha = theme.grain;
    ctx.translate((time * 7) % grain.width, (time * 11) % grain.height);
    ctx.fillStyle = pattern;
    ctx.fillRect(-grain.width, -grain.height, W + grain.width * 2, H + grain.height * 2);
    ctx.restore();
  }
}

function drawProductFrame(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  layout: Layout,
  theme: VideoTheme,
  time: number,
  duration: number,
  progress: number,
): void {
  const { frame } = layout;
  const enter = easeOutExpo(clamp((time - duration * 0.03) / (duration * 0.12)));
  const float = Math.sin(time * 1.35) * layout.width * 0.0035;
  const y = frame.y + (1 - enter) * layout.height * 0.07 + float;
  const scale = 0.94 + enter * 0.06;
  const frameWidth = frame.width * scale;
  const frameHeight = frame.height * scale;
  const frameX = frame.x + (frame.width - frameWidth) / 2;
  const radius = Math.min(layout.width, layout.height) * (layout.portrait ? 0.035 : 0.028);

  ctx.save();
  ctx.globalAlpha = enter;
  ctx.shadowColor = 'rgba(0,0,0,.42)';
  ctx.shadowBlur = layout.width * 0.04;
  ctx.shadowOffsetY = layout.width * 0.018;
  roundedRect(ctx, frameX, y, frameWidth, frameHeight, radius);
  ctx.fillStyle = theme.panel;
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundedRect(ctx, frameX, y, frameWidth, frameHeight, radius);
  ctx.clip();

  const inset = Math.max(8, layout.width * 0.012);
  ctx.fillStyle = theme.mat;
  ctx.fillRect(frameX, y, frameWidth, frameHeight);

  // Slow zoom inside the frame: the photo breathes without cropping the product.
  const zoom = 1.015 + progress * 0.055;
  const rect = containRect(image.width, image.height, frameX + inset, y + inset, frameWidth - inset * 2, frameHeight - inset * 2, zoom);
  ctx.drawImage(image, rect.x, rect.y, rect.width, rect.height);

  // A single light sweep, twice, at the moments the copy changes.
  const sweeps = [
    clamp((time - duration * 0.24) / (duration * 0.13)),
    clamp((time - duration * 0.58) / (duration * 0.12)),
  ];
  for (const sweep of sweeps) {
    if (sweep <= 0 || sweep >= 1) continue;
    const sweepX = lerp(-frameWidth * 0.5, frameWidth * 1.4, easeInOutCubic(sweep));
    const band = ctx.createLinearGradient(sweepX - frameWidth * 0.22, 0, sweepX + frameWidth * 0.22, frameHeight * 0.2);
    band.addColorStop(0, 'rgba(255,255,255,0)');
    band.addColorStop(0.5, theme.chrome === 'light' ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.28)');
    band.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = band;
    ctx.fillRect(frameX, y, frameWidth, frameHeight);
    ctx.restore();
  }
  ctx.restore();

  // Border and technical corner ticks.
  ctx.save();
  ctx.globalAlpha = enter;
  ctx.strokeStyle = theme.frameStroke;
  ctx.lineWidth = Math.max(1, layout.width * 0.0013);
  roundedRect(ctx, frameX, y, frameWidth, frameHeight, radius);
  ctx.stroke();
  const tick = Math.min(frameWidth, frameHeight) * 0.055;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = Math.max(1.4, layout.width * 0.0018);
  const corners = [
    [frameX + radius * 0.7, y + radius * 0.7, 1, 1],
    [frameX + frameWidth - radius * 0.7, y + radius * 0.7, -1, 1],
    [frameX + radius * 0.7, y + frameHeight - radius * 0.7, 1, -1],
    [frameX + frameWidth - radius * 0.7, y + frameHeight - radius * 0.7, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * tick, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * tick);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * A typographic price line rather than a floating ticket. The old ticket sat
 * on top of the product photo and could cover logos, labels or the product
 * itself; this stays in the text column where it can never collide.
 */
function drawPriceLine(
  ctx: CanvasRenderingContext2D,
  price: string,
  label: string,
  layout: Layout,
  theme: VideoTheme,
  language: AiStudioLanguage,
  alpha: number,
  centerY: number,
  size: number,
): void {
  if (!price || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.direction = layout.rtl ? 'rtl' : 'ltr';
  ctx.textAlign = layout.align;
  ctx.textBaseline = 'middle';

  let priceSize = Math.max(18, Math.round(size));
  let labelSize = Math.max(11, Math.round(priceSize * 0.44));
  let labelWidth = 0;
  let priceWidth = 0;
  const gap = () => priceSize * 0.45;
  const measure = () => {
    ctx.font = `500 ${labelSize}px ${bodyFont(language)}`;
    labelWidth = ctx.measureText(label).width;
    ctx.font = `600 ${priceSize}px ${displayFont(language)}`;
    priceWidth = ctx.measureText(price).width;
  };
  measure();
  while (labelWidth + gap() + priceWidth > layout.name.maxWidth && priceSize > 18) {
    priceSize -= 2;
    labelSize = Math.max(11, Math.round(priceSize * 0.44));
    measure();
  }

  ctx.font = `500 ${labelSize}px ${bodyFont(language)}`;
  ctx.fillStyle = theme.muted;
  ctx.fillText(label, layout.textX, centerY + priceSize * 0.13);

  ctx.font = `600 ${priceSize}px ${displayFont(language)}`;
  ctx.fillStyle = theme.accent;
  const priceX = layout.rtl
    ? layout.textX - labelWidth - gap()
    : layout.textX + labelWidth + gap();
  ctx.fillText(price, priceX, centerY);
  ctx.restore();
}

function drawRevealLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
  progress: number,
  alpha: number,
  align: CanvasTextAlign,
  rtl: boolean,
): void {
  if (lines.length === 0 || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.direction = rtl ? 'rtl' : 'ltr';
  for (let index = 0; index < lines.length; index += 1) {
    const start = index * 0.16;
    const lineProgress = easeOutCubic(clamp((progress - start) / (1 - start)));
    if (lineProgress <= 0) continue;
    const baseline = y + index * lineHeight + (1 - lineProgress) * lineHeight * 0.42;
    const width = Math.max(1, ctx.measureText(lines[index]).width);
    const left = rtl ? x - width - 20 : x - 20;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, baseline - lineHeight * 0.98, width + 40, lineHeight * 1.28);
    ctx.clip();
    ctx.globalAlpha *= lineProgress;
    ctx.fillText(lines[index], x, baseline);
    ctx.restore();
  }
  ctx.restore();
}

function drawButton(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  layout: Layout,
  theme: VideoTheme,
  language: AiStudioLanguage,
  alpha: number,
  pulse: number,
): void {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.direction = layout.rtl ? 'rtl' : 'ltr';
  ctx.textAlign = layout.align;
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.round(layout.cta.size)}px ${displayFont(language)}`;
  const textWidth = ctx.measureText(text).width;
  const height = layout.cta.size * 2.15;
  const paddingX = layout.cta.size * 0.8;
  const arrowSpace = layout.cta.size * 1.15;
  const width = Math.min(maxWidth, textWidth + paddingX * 2 + arrowSpace);
  const bx = layout.rtl ? x - width : x;
  const scale = 1 + pulse * 0.012;
  const by = y + height * (1 - scale) / 2;

  ctx.translate(bx + width / 2, by + height / 2);
  ctx.scale(scale, scale);
  ctx.translate(-(bx + width / 2), -(by + height / 2));

  roundedRect(ctx, bx, by, width, height, height / 2);
  ctx.fillStyle = theme.accent;
  ctx.fill();

  const labelX = layout.rtl ? bx + width - paddingX : bx + paddingX;
  ctx.fillStyle = theme.accentInk;
  ctx.fillText(text, labelX, by + height / 2 + layout.cta.size * 0.03);

  // A small chevron inside a ring, mirrored with the reading direction. Keep
  // the ring inside the rounded cap so it never pokes out of the button.
  const ringCenterX = layout.rtl ? bx + height * 0.5 : bx + width - height * 0.5;
  const ringRadius = height * 0.22;
  ctx.beginPath();
  ctx.arc(ringCenterX, by + height / 2, ringRadius, 0, Math.PI * 2);
  ctx.fillStyle = rgba(theme.accentInk, 0.1);
  ctx.fill();
  ctx.strokeStyle = rgba(theme.accentInk, 0.6);
  ctx.lineWidth = Math.max(1.4, layout.width * 0.0018);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const direction = layout.rtl ? -1 : 1;
  ctx.beginPath();
  ctx.moveTo(ringCenterX - direction * ringRadius * 0.22, by + height / 2 - ringRadius * 0.34);
  ctx.lineTo(ringCenterX + direction * ringRadius * 0.2, by + height / 2);
  ctx.lineTo(ringCenterX - direction * ringRadius * 0.22, by + height / 2 + ringRadius * 0.34);
  ctx.stroke();
  ctx.restore();
}

/**
 * Creates a renderer that draws one frame at any time in seconds.
 * The caller owns the canvas; nothing is recorded until exportProductVideo().
 */
export function createProductVideoRenderer(
  canvas: HTMLCanvasElement,
  options: ProductVideoRendererOptions,
): (time: number) => void {
  const format = getFormat(options.format);
  const scale = Math.min(1, Math.max(0.25, options.scale || 1));
  canvas.width = Math.max(1, Math.round(format.width * scale));
  canvas.height = Math.max(1, Math.round(format.height * scale));
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('canvas');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const theme = getTheme(options.style);
  const layout = buildLayout(format, options.content.language === 'ar');
  const copy = resolveCopy(options.content);
  const duration = clamp(options.duration, 6, 20);
  const grain = makeGrain();
  const language = options.content.language;
  const image = options.image;

  // Text is measured once so the layout does not jump between frames.
  ctx.direction = layout.rtl ? 'rtl' : 'ltr';
  ctx.textAlign = layout.align;
  const nameFit = fitLines(
    ctx,
    copy.product,
    layout.name.maxWidth,
    layout.portrait ? 2 : 3,
    layout.name.size,
    layout.name.size * 0.72,
    layout.name.lineHeight,
    (size) => `600 ${Math.round(size)}px ${displayFont(language)}`,
  );
  const nameLines = nameFit.lines;
  const nameSize = nameFit.size;
  const nameLineHeight = nameFit.lineHeight;
  const nameBlock = nameLines.length * nameLineHeight;

  const hookFit = copy.hook
    ? fitLines(
        ctx,
        copy.hook,
        layout.hook.maxWidth,
        layout.portrait ? 2 : 3,
        layout.hook.size,
        layout.hook.size * 0.8,
        layout.hook.lineHeight,
        (size) => `400 ${Math.round(size)}px ${bodyFont(language)}`,
      )
    : { lines: [] as string[], size: layout.hook.size, lineHeight: layout.hook.size * layout.hook.lineHeight };
  const hookLines = hookFit.lines;
  const hookSize = hookFit.size;
  const hookLineHeight = hookFit.lineHeight;
  const hookY = layout.name.y + nameBlock + layout.hook.gap;
  const hookLastBaseline = hookY + Math.max(0, hookLines.length - 1) * hookLineHeight;

  // The copy stack is measured, not hard-coded: a long product name or hook
  // pushes the price, CTA and contact down instead of overlapping them.
  const priceSize = Math.max(20, Math.round(layout.name.size * 0.48));
  const priceCenterY = Math.max(
    hookLastBaseline + hookLineHeight * 0.85 + layout.height * 0.018,
    layout.cta.y - layout.height * 0.043,
  );
  const ctaHeight = layout.cta.size * 2.15;
  const ctaY = Math.max(
    layout.cta.y,
    priceCenterY + priceSize * 0.62 + layout.height * 0.018,
  );
  const contactY = Math.max(
    layout.contact.y,
    ctaY + ctaHeight + layout.height * 0.024,
  );

  return (time: number) => {
    const t = clamp(time, 0, duration);
    const progress = t / duration;
    const nameProgress = clamp((t - duration * 0.08) / (duration * 0.16));
    const hookProgress = clamp((t - duration * 0.3) / (duration * 0.16));
    const priceProgress = clamp((t - duration * 0.44) / (duration * 0.14));
    const ctaProgress = clamp((t - duration * 0.15) / (duration * 0.13));
    const tagProgress = clamp((t - duration * 0.02) / (duration * 0.1));
    const pulse = Math.sin(Math.max(0, t - duration * 0.55) * 2.4) * 0.5 + 0.5;

    ctx.save();
    drawBackground(ctx, layout, theme, t, duration, grain);
    drawProductFrame(ctx, image, layout, theme, t, duration, progress);

    drawTag(ctx, copy.newTag, layout, theme, language, tagProgress);

    ctx.save();
    ctx.fillStyle = theme.ink;
    ctx.font = `600 ${nameSize}px ${displayFont(language)}`;
    drawRevealLines(ctx, nameLines, layout.textX, layout.name.y, nameLineHeight, nameProgress, 1, layout.align, layout.rtl);
    ctx.restore();

    if (hookLines.length > 0) {
      ctx.save();
      ctx.fillStyle = theme.muted;
      ctx.font = `400 ${hookSize}px ${bodyFont(language)}`;
      drawRevealLines(ctx, hookLines, layout.textX, hookY, hookLineHeight, hookProgress, 1, layout.align, layout.rtl);
      ctx.restore();
    }

    drawPriceLine(
      ctx,
      clean(options.content.price, 32),
      language === 'ar' ? 'السعر' : language === 'fr' ? 'Prix' : 'Price',
      layout,
      theme,
      language,
      priceProgress,
      priceCenterY,
      priceSize,
    );

    drawButton(ctx, copy.cta, layout.textX, ctaY, layout.cta.maxWidth, layout, theme, language, ctaProgress, pulse);

    if (copy.contact) {
      ctx.save();
      ctx.globalAlpha = ctaProgress * 0.9;
      ctx.direction = layout.rtl ? 'rtl' : 'ltr';
      ctx.textAlign = layout.align;
      ctx.textBaseline = 'middle';
      ctx.font = `400 ${layout.contact.size}px ${bodyFont(language)}`;
      ctx.fillStyle = theme.muted;
      const contact = layout.rtl ? `‏${copy.contact}` : copy.contact;
      ctx.fillText(contact, layout.textX, contactY);
      ctx.restore();
    }

    // A tiny closing rule above the CTA keeps the composition grounded. It is
    // skipped when a long hook pushes the price too close to the button.
    const lineY = ctaY - layout.height * 0.012;
    const priceBottom = priceCenterY + priceSize * 0.55;
    if (lineY > priceBottom + 2) {
      ctx.save();
      ctx.globalAlpha = hookProgress * 0.55;
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = Math.max(2, layout.width * 0.0016);
      const lineWidth = layout.width * (layout.portrait ? 0.17 : 0.09);
      ctx.beginPath();
      if (layout.rtl) {
        ctx.moveTo(layout.textX, lineY);
        ctx.lineTo(layout.textX - lineWidth, lineY);
      } else {
        ctx.moveTo(layout.textX, lineY);
        ctx.lineTo(layout.textX + lineWidth, lineY);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  };
}

export function drawProductVideoPreview(
  canvas: HTMLCanvasElement,
  options: ProductVideoRendererOptions,
  time?: number,
): void {
  const renderer = createProductVideoRenderer(canvas, options);
  renderer(time ?? options.duration * 0.56);
}

type EncoderResult = { blob: Blob; mime: string; extension: 'mp4' | 'webm' };

async function encodeMp4(
  canvas: HTMLCanvasElement,
  renderer: (time: number) => void,
  duration: number,
  width: number,
  height: number,
  onProgress?: (value: number) => void,
): Promise<EncoderResult> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    throw new Error('encoder_unsupported');
  }

  const bitrate = Math.round(width * height * 4.6);
  const candidates = ['avc1.640028', 'avc1.4D4028', 'avc1.420028', 'avc1.42001f'];
  let codec = '';
  for (const candidate of candidates) {
    try {
      const support = await VideoEncoder.isConfigSupported({
        codec: candidate,
        width,
        height,
        bitrate,
        framerate: FPS,
      });
      if (support.supported) {
        codec = candidate;
        break;
      }
    } catch {
      // Try the next profile.
    }
  }
  if (!codec) throw new Error('encoder_unsupported');

  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: { codec: 'avc', width, height },
    fastStart: 'in-memory',
  });
  let encoderError: unknown = null;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (error) => {
      encoderError = error;
    },
  });
  encoder.configure({ codec, width, height, bitrate, framerate: FPS, latencyMode: 'quality' });

  const total = Math.max(1, Math.round(duration * FPS));
  try {
    for (let index = 0; index < total; index += 1) {
      if (encoderError) throw encoderError;
      renderer(index / FPS);
      const frame = new VideoFrame(canvas, {
        timestamp: Math.round((index * 1_000_000) / FPS),
        duration: Math.round(1_000_000 / FPS),
      });
      encoder.encode(frame, { keyFrame: index % (FPS * 2) === 0 });
      frame.close();
      if (encoder.encodeQueueSize > 10) {
        await new Promise((resolve) => window.setTimeout(resolve, 2));
      }
      if (index % 5 === 0) onProgress?.(0.04 + (index / total) * 0.9);
      if (index % 20 === 0) {
        await new Promise((resolve) => window.requestAnimationFrame(() => resolve(undefined)));
      }
    }
    await encoder.flush();
    if (encoderError) throw encoderError;
    muxer.finalize();
    onProgress?.(0.98);
    return {
      blob: new Blob([target.buffer], { type: 'video/mp4' }),
      mime: 'video/mp4',
      extension: 'mp4',
    };
  } finally {
    try {
      encoder.close();
    } catch {
      // Already closed.
    }
  }
}

function pickRecorderMime(): string {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = [
    'video/mp4;codecs=avc1.42E01E',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ];
  return candidates.find((mime) => MediaRecorder.isTypeSupported(mime)) || '';
}

async function encodeWithRecorder(
  canvas: HTMLCanvasElement,
  renderer: (time: number) => void,
  duration: number,
  onProgress?: (value: number) => void,
): Promise<EncoderResult> {
  if (!canvas.captureStream) throw new Error('recorder_unsupported');
  const mime = pickRecorderMime();
  if (!mime) throw new Error('recorder_unsupported');
  const stream = canvas.captureStream(FPS);
  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: Math.round(canvas.width * canvas.height * 5.2),
  });
  const stopped = new Promise<void>((resolve, reject) => {
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) chunks.push(event.data);
    };
    recorder.onstop = () => resolve();
    recorder.onerror = () => reject(new Error('recorder_failed'));
  });
  recorder.start(200);
  const startedAt = performance.now();
  await new Promise<void>((resolve) => {
    const tick = () => {
      const elapsed = (performance.now() - startedAt) / 1000;
      renderer(Math.min(elapsed, duration));
      onProgress?.(0.04 + Math.min(1, elapsed / duration) * 0.9);
      if (elapsed >= duration) {
        resolve();
        return;
      }
      window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  });
  recorder.stop();
  await stopped;
  stream.getTracks().forEach((track) => track.stop());
  const blob = new Blob(chunks, { type: mime.split(';')[0] });
  return {
    blob,
    mime: mime.split(';')[0],
    extension: mime.includes('mp4') ? 'mp4' : 'webm',
  };
}

/**
 * Renders the whole clip. The returned poster is a JPEG data URL of a
 * representative frame, ready to be used as a cover image.
 */
export async function exportProductVideo(
  options: ProductVideoRendererOptions,
  onProgress?: (value: number) => void,
): Promise<ProductVideoExport> {
  await ensureVideoFonts();
  const format = getFormat(options.format);
  const canvas = document.createElement('canvas');
  const renderer = createProductVideoRenderer(canvas, options);
  const duration = clamp(options.duration, 6, 20);

  renderer(duration * 0.56);
  const poster = canvas.toDataURL('image/jpeg', 0.9);

  let encoded: EncoderResult;
  try {
    encoded = await encodeMp4(canvas, renderer, duration, format.width, format.height, onProgress);
  } catch (error) {
    if (!(error instanceof Error) || (error.message !== 'encoder_unsupported' && error.message !== 'encoder_failed')) {
      throw error;
    }
    encoded = await encodeWithRecorder(canvas, renderer, duration, onProgress);
  }

  return {
    ...encoded,
    poster,
    width: format.width,
    height: format.height,
    duration,
  };
}

export function videoFileName(content: ProductVideoContent, format: ProductVideoFormatId, extension: string): string {
  const base = clean(content.productName, 60)
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'product-video';
  return `${base}-${format}.${extension}`;
}

/* -------------------------------------------------------------------------
 * AI copy
 * ---------------------------------------------------------------------- */

export type ProductVideoCopy = {
  hook: string;
  title: string;
  cta: string;
  caption: string;
  hashtags: string;
  raw: string;
};

const COPY_HEADINGS: Record<string, keyof Omit<ProductVideoCopy, 'raw'>> = {
  HOOK: 'hook',
  ACCROCHE: 'hook',
  خطاف: 'hook',
  TITLE: 'title',
  TITRE: 'title',
  عنوان: 'title',
  'ON SCREEN TITLE': 'title',
  CTA: 'cta',
  'CALL TO ACTION': 'cta',
  'APPEL A L ACTION': 'cta',
  'دعوة الشراء': 'cta',
  'زر الشراء': 'cta',
  CAPTION: 'caption',
  LEGENDE: 'caption',
  'POST CAPTION': 'caption',
  وصف: 'caption',
  'نص المنشور': 'caption',
  HASHTAGS: 'hashtags',
  HASHTAG: 'hashtags',
  هاشتاغ: 'hashtags',
  'هاشتاقات': 'hashtags',
};

function normalizeHeading(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[^A-Z0-9\u0600-\u06FF ]+/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toUpperCase();
}

function cleanCopyLine(value: string): string {
  return value
    .replace(/^\s*(?:[-–—•*]+|\d+[.)])\s*/, '')
    .replace(/^\s*>\s*/, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/^["'“”«»]+|["'“”«»]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * The provider is asked for HOOK / TITLE / CTA / CAPTION / HASHTAGS. This
 * tolerant parser also accepts the French and Arabic labels and ignores any
 * decoration the model adds around them.
 */
export function parseProductVideoCopy(text: string, _language: AiStudioLanguage): ProductVideoCopy {
  const out: ProductVideoCopy = { hook: '', title: '', cta: '', caption: '', hashtags: '', raw: text };
  if (!text) return out;
  let current: keyof Omit<ProductVideoCopy, 'raw'> | null = null;
  const buckets: Record<string, string[]> = { hook: [], title: [], cta: [], caption: [], hashtags: [] };

  for (const rawLine of text.replace(/\r\n?/g, '\n').split('\n')) {
    const trimmed = rawLine.trim().replace(/^[*#_`]+|[*#_`]+$/g, '').trim();
    if (!trimmed) {
      if (current === 'caption') buckets[current].push('');
      continue;
    }
    const colon = trimmed.indexOf(':');
    const label = normalizeHeading(colon >= 0 ? trimmed.slice(0, colon) : trimmed);
    const key = COPY_HEADINGS[label];
    if (key) {
      current = key;
      const rest = colon >= 0 ? cleanCopyLine(trimmed.slice(colon + 1)) : '';
      if (rest) buckets[key].push(rest);
      continue;
    }
    if (current) buckets[current].push(trimmed);
  }

  out.hook = cleanCopyLine(buckets.hook.join(' ')).slice(0, 120);
  out.title = cleanCopyLine(buckets.title.join(' ')).slice(0, 90);
  out.cta = cleanCopyLine(buckets.cta.join(' ')).slice(0, 48);
  out.caption = cleanCopyLine(buckets.caption.join(' ')).slice(0, 320);
  out.hashtags = cleanCopyLine(buckets.hashtags.join(' ')).slice(0, 140);
  return out;
}

/* -------------------------------------------------------------------------
 * Generative AI ad scenario + speech composition
 * ---------------------------------------------------------------------- */

export type AiAdCompositionInput = {
  videoBlob: Blob;
  /** Arabic (or FR/EN) narration as a base64 MP3 from the server TTS. */
  audioBase64?: string;
  duration?: number;
  /** Target export format (reel / square / wide). */
  format?: ProductVideoFormatId;
  language?: AiStudioLanguage;
  style?: ProductVideoStyleId;
  /** When provided, the AI ad scenario overlays captions + CTA on the video. */
  scenario?: VideoScenario | null;
  content?: ProductVideoContent;
  onProgress?: (value: number) => void;
};

export type AiAdComposition = {
  blob: Blob;
  mime: string;
  extension: 'mp4' | 'webm';
  duration: number;
  width: number;
  height: number;
  poster: string;
};

const AI_VIDEO_FPS = 30;
const AI_AUDIO_SAMPLE_RATE = 48000;

const COMPOSE_COPY: Record<AiStudioLanguage, { cta: string; product: string }> = {
  ar: { cta: 'اطلبه الآن', product: 'منتج مميز' },
  fr: { cta: 'Commander', product: 'Produit' },
  en: { cta: 'Order now', product: 'Product' },
};

function audioBytesFromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function fallbackComposition(input: AiAdCompositionInput, duration = 0): AiAdComposition {
  const mime = input.videoBlob.type || 'video/mp4';
  return {
    blob: input.videoBlob,
    mime,
    extension: mime.includes('webm') ? 'webm' : 'mp4',
    duration: duration || input.duration || 0,
    width: 0,
    height: 0,
    poster: '',
  };
}

function waitForMediaReady(video: HTMLVideoElement, timeoutMs = 15000): Promise<void> {
  return new Promise((resolve, reject) => {
    if (video.readyState >= 2) {
      resolve();
      return;
    }
    let settled = false;
    const cleanup = () => {
      window.clearTimeout(timer);
      video.removeEventListener('loadeddata', onReady);
      video.removeEventListener('canplay', onReady);
      video.removeEventListener('error', onError);
    };
    const onReady = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };
    const onError = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('ai_video_load'));
    };
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('ai_video_load_timeout'));
    }, timeoutMs);
    video.addEventListener('loadeddata', onReady, { once: true });
    video.addEventListener('canplay', onReady, { once: true });
    video.addEventListener('error', onError, { once: true });
  });
}

function seekVideoTo(video: HTMLVideoElement, time: number): Promise<void> {
  if (video.readyState >= 2 && Math.abs(video.currentTime - time) < 0.0008) return Promise.resolve();
  return new Promise((resolve, reject) => {
    let settled = false;
    const cleanup = () => {
      window.clearTimeout(timer);
      video.removeEventListener('seeked', onSeeked);
      video.removeEventListener('error', onError);
    };
    const onSeeked = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };
    const onError = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('ai_video_seek'));
    };
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      // Some browsers occasionally swallow the final seeked event; the frame
      // at the current position is still usable.
      resolve();
    }, 2500);
    video.addEventListener('seeked', onSeeked, { once: true });
    video.addEventListener('error', onError, { once: true });
    try {
      video.currentTime = Math.max(0, time);
    } catch (error) {
      if (!settled) {
        settled = true;
        cleanup();
        reject(error);
      }
    }
  });
}

function drawCoverFrame(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  width: number,
  height: number,
  zoom: number,
): void {
  const sourceWidth = video.videoWidth || width;
  const sourceHeight = video.videoHeight || height;
  const scale = Math.max(width / sourceWidth, height / sourceHeight) * zoom;
  const drawWidth = sourceWidth * scale;
  const drawHeight = sourceHeight * scale;
  const x = (width - drawWidth) / 2;
  const y = (height - drawHeight) / 2;
  ctx.drawImage(video, x, y, drawWidth, drawHeight);
}

function truncateCanvasLine(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let value = text;
  while (value.length > 1 && ctx.measureText(`${value}…`).width > maxWidth) {
    value = value.slice(0, -1).trimEnd();
  }
  return `${value}…`;
}

function drawAdOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  duration: number,
  options: {
    language: AiStudioLanguage;
    theme: VideoTheme;
    scenario: VideoScenario;
    content?: ProductVideoContent;
  },
): void {
  const { language, theme, scenario, content } = options;
  const rtl = language === 'ar';
  const copy = COMPOSE_COPY[language] || COMPOSE_COPY.ar;
  const marginX = Math.round(width * 0.06);
  const edgeFade = Math.min(1, time / 0.3, Math.max(0, (duration - time) / 0.3));

  // Readability scrims: a soft top bar for the title and a deeper bottom one
  // for the captions and CTA. Kept inside the frame so every platform crop is safe.
  const bottomScrim = ctx.createLinearGradient(0, height * 0.42, 0, height);
  bottomScrim.addColorStop(0, 'rgba(0,0,0,0)');
  bottomScrim.addColorStop(0.55, 'rgba(0,0,0,.46)');
  bottomScrim.addColorStop(1, 'rgba(0,0,0,.88)');
  ctx.fillStyle = bottomScrim;
  ctx.fillRect(0, height * 0.42, width, height * 0.58);

  const topScrim = ctx.createLinearGradient(0, 0, 0, height * 0.2);
  topScrim.addColorStop(0, 'rgba(0,0,0,.58)');
  topScrim.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, width, height * 0.2);

  const scenes = Array.isArray(scenario.scenes) ? scenario.scenes : [];
  const firstStart = scenes.length ? Math.max(0.5, scenes[0].start || 0) : 3;
  const lastEnd = scenes.length ? Math.min(duration, scenes[scenes.length - 1].end || duration) : duration - 2.5;

  // Title + price chrome.
  const title = clean(content?.productName || scenario.title, 60) || copy.product;
  const price = clean(content?.price, 28);
  const titleSize = Math.max(24, Math.round(Math.min(width, height) * 0.038));
  const priceSize = Math.max(22, Math.round(Math.min(width, height) * 0.034));
  ctx.save();
  ctx.globalAlpha = Math.min(1, edgeFade + 0.25);
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,.65)';
  ctx.shadowBlur = titleSize * 0.35;
  ctx.shadowOffsetY = Math.max(1, titleSize * 0.04);

  ctx.font = `600 ${priceSize}px ${displayFont(language)}`;
  const priceWidth = price ? Math.min(ctx.measureText(price).width, width * 0.34) : 0;
  const titleMaxWidth = Math.max(width * 0.3, width - marginX * 2 - priceWidth - titleSize * 2.2);
  ctx.font = `600 ${titleSize}px ${displayFont(language)}`;
  const fittedTitle = truncateCanvasLine(ctx, title, titleMaxWidth);
  ctx.textAlign = rtl ? 'right' : 'left';
  ctx.fillStyle = '#ffffff';
  const titleX = rtl ? width - marginX - titleSize * 0.6 : marginX + titleSize * 0.6;
  const topY = Math.round(height * 0.055);
  ctx.fillText(fittedTitle, titleX, topY);

  // Accent bar next to the title.
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = theme.accent;
  const barX = rtl ? width - marginX - titleSize * 0.16 : marginX;
  ctx.fillRect(barX, topY - titleSize * 0.5, Math.max(3, width * 0.004), titleSize);

  if (price) {
    ctx.font = `600 ${priceSize}px ${displayFont(language)}`;
    ctx.textAlign = rtl ? 'left' : 'right';
    ctx.fillStyle = theme.accent;
    ctx.fillText(truncateCanvasLine(ctx, price, width * 0.34), rtl ? marginX : width - marginX, topY);
  }
  ctx.restore();

  // Active caption: hook for the opening beat, then the scene's on-screen text
  // (falling back to its voiceover) and the CTA pill for the closing beat.
  let caption = '';
  let captionStart = 0;
  let captionEnd = firstStart;
  if (time < firstStart) {
    caption = clean(scenario.hook || content?.hook, 110);
    captionStart = 0;
    captionEnd = firstStart;
  } else {
    const currentScene = scenes.find((scene) => time >= scene.start && time < scene.end);
    if (currentScene) {
      caption = clean(currentScene.onScreenText || currentScene.voiceover, 110);
      captionStart = currentScene.start;
      captionEnd = currentScene.end;
    } else if (time < lastEnd && scenes.length === 0) {
      caption = clean(scenario.hook || content?.hook, 110);
      captionStart = 0;
      captionEnd = lastEnd;
    }
  }
  const ctaStart = Math.max(firstStart, duration - 2.6);
  const ctaVisible = time >= ctaStart;
  const ctaText = clean(content?.cta || scenario.cta, 36) || copy.cta;
  const ctaSize = Math.max(26, Math.round(Math.min(width, height) * 0.04));
  const ctaHeight = ctaSize * 2.25;
  const ctaY = Math.round(height * (width > height * 1.2 ? 0.85 : 0.835));

  if (caption) {
    const sceneAlpha =
      captionStart <= 0
        ? Math.min(1, time / 0.25 + 0.35)
        : clamp((time - captionStart) / 0.22) * clamp((captionEnd - time) / 0.22);
    const alpha = Math.min(edgeFade, sceneAlpha) * (ctaVisible ? clamp((ctaStart + 0.1 - time) / 0.1 + 0.8) : 1);
    if (alpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = clamp(alpha);
      ctx.direction = rtl ? 'rtl' : 'ltr';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const preferred = Math.round(Math.min(width, height) * 0.058);
      const fitted = fitLines(
        ctx,
        caption,
        width - marginX * 2,
        3,
        preferred,
        28,
        1.22,
        (size) => `600 ${size}px ${displayFont(language)}`,
      );
      const blockHeight = fitted.lines.length * fitted.lineHeight;
      const ctaTop = ctaY - ctaHeight / 2;
      const bottomLimit = ctaVisible ? ctaTop - height * 0.025 : ctaY;
      let centerY = bottomLimit - blockHeight / 2;
      centerY = Math.max(height * 0.28, centerY);
      ctx.font = `600 ${fitted.size}px ${displayFont(language)}`;
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0,0,0,.82)';
      ctx.shadowBlur = Math.max(10, width * 0.012);
      ctx.shadowOffsetY = Math.max(2, width * 0.002);
      const firstCenter = centerY - blockHeight / 2 + fitted.lineHeight / 2;
      fitted.lines.forEach((line, index) => {
        ctx.fillText(line, width / 2, firstCenter + index * fitted.lineHeight);
      });
      ctx.restore();
    }
  }

  if (ctaVisible) {
    const ctaAlpha = clamp((time - ctaStart) / 0.3) * edgeFade;
    if (ctaAlpha > 0.01) {
      const pulse = 1 + Math.sin((time - ctaStart) * 4.2) * 0.012;
      ctx.save();
      ctx.globalAlpha = clamp(ctaAlpha);
      ctx.direction = rtl ? 'rtl' : 'ltr';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${ctaSize}px ${displayFont(language)}`;
      const label = truncateCanvasLine(ctx, ctaText, width * 0.66);
      const padX = ctaSize * 1.05;
      const pillWidth = Math.min(width * 0.86, ctx.measureText(label).width + padX * 2);
      const pillHeight = ctaHeight * pulse;
      const x = (width - pillWidth) / 2;
      const y = ctaY - pillHeight / 2;
      ctx.shadowColor = 'rgba(0,0,0,.45)';
      ctx.shadowBlur = ctaSize * 0.65;
      ctx.shadowOffsetY = ctaSize * 0.16;
      roundedRect(ctx, x, y, pillWidth, pillHeight, pillHeight / 2);
      ctx.fillStyle = theme.accent;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = theme.accentInk;
      ctx.fillText(label, width / 2, ctaY + ctaSize * 0.03);
      ctx.restore();
    }
  }

  // Tiny closing rule above the CTA keeps the overlay grounded.
  if (ctaVisible) {
    ctx.save();
    ctx.globalAlpha = clamp((time - ctaStart) / 0.4) * edgeFade * 0.7;
    ctx.fillStyle = theme.accent;
    const ruleWidth = width * 0.12;
    ctx.fillRect((width - ruleWidth) / 2, ctaY - ctaHeight * 0.68, ruleWidth, Math.max(2, height * 0.002));
    ctx.restore();
  }
}

/**
 * Composes an AI video into a polished ad: deterministic frame capture (seek
 * based, so it never stalls waiting for playback), cover-cropped to the chosen
 * format, optional scenario captions/CTA overlay, optional voiceover mixed and
 * fitted to the clip, and an AAC audio track when available.
 *
 * When encoding is unsupported or the source cannot be decoded, the original
 * video blob is returned so the ad is never lost.
 */
export async function composeAiAdVideo(input: AiAdCompositionInput): Promise<AiAdComposition> {
  if (
    typeof document === 'undefined' ||
    typeof VideoEncoder === 'undefined' ||
    typeof VideoFrame === 'undefined'
  ) {
    return fallbackComposition(input);
  }

  const hasOverlay = Boolean(
    input.scenario &&
      ((input.scenario.scenes?.length ?? 0) > 0 || input.scenario.hook || input.scenario.cta),
  );
  const videoUrl = URL.createObjectURL(input.videoBlob);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = videoUrl;
  video.style.position = 'fixed';
  video.style.left = '-9999px';
  video.style.top = '0';
  video.style.width = '2px';
  video.style.height = '2px';
  video.style.opacity = '0';
  document.body.appendChild(video);
  let audioContext: AudioContext | null = null;

  try {
    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(new Error('ai_video_load'));
      }, 15000);
      video.addEventListener(
        'loadedmetadata',
        () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          resolve();
        },
        { once: true },
      );
      video.addEventListener(
        'error',
        () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          reject(new Error('ai_video_load'));
        },
        { once: true },
      );
    });
    try {
      await waitForMediaReady(video);
    } catch {
      // Metadata arrived but no frame yet; seeking below will still try.
    }

    const sourceWidth = video.videoWidth || 1080;
    const sourceHeight = video.videoHeight || 1920;
    const targetFormat = input.format ? getFormat(input.format) : null;
    const width = targetFormat ? targetFormat.width : sourceWidth - (sourceWidth % 2);
    const height = targetFormat ? targetFormat.height : sourceHeight - (sourceHeight % 2);
    if (!width || !height) return fallbackComposition(input);

    let sourceDuration = Number.isFinite(video.duration) && video.duration > 0.2 ? video.duration : 0;
    if (!sourceDuration && video.seekable && video.seekable.length > 0) {
      const seekableEnd = video.seekable.end(video.seekable.length - 1);
      if (Number.isFinite(seekableEnd) && seekableEnd > 0.2) sourceDuration = seekableEnd;
    }
    const wantedDuration = input.duration && input.duration > 0 ? input.duration : sourceDuration || 8;
    const duration = Math.max(0.5, sourceDuration > 0 ? Math.min(wantedDuration, sourceDuration) : wantedDuration);

    // Decode + fit the voiceover before creating the muxer so a bad audio track
    // never prevents the video (and its overlays) from being exported.
    let renderedAudio: AudioBuffer | null = null;
    let audioEnabled = false;
    if (input.audioBase64 && typeof AudioContext !== 'undefined' && typeof OfflineAudioContext !== 'undefined' && typeof AudioEncoder !== 'undefined') {
      try {
        const bytes = audioBytesFromBase64(input.audioBase64);
        if (bytes.length > 0) {
          audioContext = new AudioContext();
          const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
          const decoded = await audioContext.decodeAudioData(arrayBuffer);
          const offline = new OfflineAudioContext(2, Math.max(1, Math.ceil(duration * AI_AUDIO_SAMPLE_RATE)), AI_AUDIO_SAMPLE_RATE);
          const source = offline.createBufferSource();
          source.buffer = decoded;
          const usableWindow = Math.max(0.5, duration - 0.35);
          const playbackRate = decoded.duration > usableWindow ? Math.min(1.22, decoded.duration / usableWindow) : 1;
          source.playbackRate.value = playbackRate;
          source.connect(offline.destination);
          const startAt = duration > 4 ? 0.15 : 0.04;
          source.start(Math.min(startAt, Math.max(0, duration - 0.2)));
          renderedAudio = await offline.startRendering();
          const support = await AudioEncoder.isConfigSupported({
            codec: 'mp4a.40.2',
            sampleRate: AI_AUDIO_SAMPLE_RATE,
            numberOfChannels: 2,
            bitrate: 128000,
          });
          audioEnabled = Boolean(support.supported);
        }
      } catch {
        renderedAudio = null;
        audioEnabled = false;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return fallbackComposition(input, duration);

    const candidates = ['avc1.640028', 'avc1.4D4028', 'avc1.420028', 'avc1.42001f'];
    let codec = '';
    for (const candidate of candidates) {
      try {
        const support = await VideoEncoder.isConfigSupported({
          codec: candidate,
          width,
          height,
          bitrate: Math.round(width * height * 4.6),
          framerate: AI_VIDEO_FPS,
        });
        if (support.supported) {
          codec = candidate;
          break;
        }
      } catch {
        // Try the next codec candidate.
      }
    }
    if (!codec) return fallbackComposition(input, duration);

    if (hasOverlay) {
      await ensureVideoFonts().catch(() => undefined);
    }

    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: { codec: 'avc', width, height },
      ...(audioEnabled
        ? { audio: { codec: 'aac', numberOfChannels: 2, sampleRate: AI_AUDIO_SAMPLE_RATE } }
        : {}),
      fastStart: 'in-memory',
      firstTimestampBehavior: 'offset',
    });
    let encoderError: unknown = null;
    const encoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (error) => {
        encoderError = error;
      },
    });
    encoder.configure({
      codec,
      width,
      height,
      bitrate: Math.round(width * height * 4.6),
      framerate: AI_VIDEO_FPS,
      latencyMode: 'quality',
    });

    const language: AiStudioLanguage = input.language || input.scenario?.language || input.content?.language || 'ar';
    const theme = getTheme(input.style || 'atelier');
    const totalFrames = Math.max(1, Math.round(duration * AI_VIDEO_FPS));
    let poster = '';
    const posterFrame = Math.round(totalFrames * 0.55);
    try {
      for (let index = 0; index < totalFrames; index += 1) {
        if (encoderError) throw encoderError;
        const time = Math.min(Math.max(0, duration - 0.001), index / AI_VIDEO_FPS);
        await seekVideoTo(video, time);
        context.save();
        context.fillStyle = '#000000';
        context.fillRect(0, 0, width, height);
        const zoom = hasOverlay ? 1 + 0.035 * (time / Math.max(1, duration)) : 1;
        drawCoverFrame(context, video, width, height, zoom);
        if (hasOverlay && input.scenario) {
          drawAdOverlay(context, width, height, time, duration, {
            language,
            theme,
            scenario: input.scenario,
            content: input.content,
          });
          // Gentle fade in/out over the finished look.
          const fade = Math.min(1, time / 0.3, Math.max(0, (duration - time) / 0.3));
          if (fade < 1) {
            context.fillStyle = `rgba(0,0,0,${(1 - fade).toFixed(3)})`;
            context.fillRect(0, 0, width, height);
          }
        }
        context.restore();
        if (index === posterFrame) {
          try {
            poster = canvas.toDataURL('image/jpeg', 0.9);
          } catch {
            poster = '';
          }
        }
        const frame = new VideoFrame(canvas, {
          timestamp: Math.round((index * 1_000_000) / AI_VIDEO_FPS),
          duration: Math.round(1_000_000 / AI_VIDEO_FPS),
        });
        encoder.encode(frame, { keyFrame: index % (AI_VIDEO_FPS * 2) === 0 });
        frame.close();
        if (encoder.encodeQueueSize > 12) {
          await new Promise((resolve) => window.setTimeout(resolve, 2));
        }
        if (index % 5 === 0) input.onProgress?.(0.05 + (index / totalFrames) * 0.8);
      }
      await encoder.flush();
      if (encoderError) throw encoderError;

      if (audioEnabled && renderedAudio) {
        const audioEncoder = new AudioEncoder({
          output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
          error: (error) => {
            encoderError = error;
          },
        });
        audioEncoder.configure({
          codec: 'mp4a.40.2',
          sampleRate: AI_AUDIO_SAMPLE_RATE,
          numberOfChannels: 2,
          bitrate: 128000,
        });
        const block = 1024;
        const left = renderedAudio.getChannelData(0);
        const right = renderedAudio.numberOfChannels > 1 ? renderedAudio.getChannelData(1) : left;
        for (let offset = 0; offset < renderedAudio.length; offset += block) {
          const count = Math.min(block, renderedAudio.length - offset);
          const data = new Float32Array(count * 2);
          data.set(left.subarray(offset, offset + count), 0);
          data.set(right.subarray(offset, offset + count), count);
          const audioData = new AudioData({
            format: 'f32-planar',
            sampleRate: AI_AUDIO_SAMPLE_RATE,
            numberOfFrames: count,
            numberOfChannels: 2,
            timestamp: Math.round((offset * 1e6) / AI_AUDIO_SAMPLE_RATE),
            data,
          });
          audioEncoder.encode(audioData);
          audioData.close();
          if (audioEncoder.encodeQueueSize > 20) {
            await new Promise((resolve) => window.setTimeout(resolve, 1));
          }
        }
        await audioEncoder.flush();
        if (encoderError) throw encoderError;
      }
      muxer.finalize();
      input.onProgress?.(1);
      return {
        blob: new Blob([target.buffer], { type: 'video/mp4' }),
        mime: 'video/mp4',
        extension: 'mp4',
        duration,
        width,
        height,
        poster,
      };
    } catch {
      try {
        encoder.close();
      } catch {
        // Already closed.
      }
      return fallbackComposition(input, duration);
    }
  } catch {
    return fallbackComposition(input);
  } finally {
    try {
      await audioContext?.close();
    } catch {
      // Ignore audio context close errors.
    }
    try {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.remove();
    } catch {
      // Already removed.
    }
    URL.revokeObjectURL(videoUrl);
  }
}

/**
 * Client-side tolerant parser for the AI ad scenario. Mirrors the server
 * parser: accepts English, French and Arabic labels, supports TITLE, HOOK,
 * SCENE n (with or without time windows), CTA, CAPTION and HASHTAGS, and uses
 * localized fallbacks instead of leaking Arabic copy into FR/EN videos.
 */
const SCENARIO_FALLBACKS: Record<
  AiStudioLanguage,
  { title: string; hook: string; cta: string; caption: string; hashtags: string }
> = {
  ar: {
    title: 'منتج مميز',
    hook: 'تفاصيل صغيرة تغير كل شيء',
    cta: 'اطلبه الآن',
    caption: 'اختيار عملي يستحق مكاناً في يومك. راسلنا لتأكيد الطلب والتوصيل.',
    hashtags: '#الجزائر #تسوق_اونلاين #منتجات #توصيل',
  },
  fr: {
    title: 'Produit exceptionnel',
    hook: 'Un petit détail qui change tout',
    cta: 'Commandez maintenant',
    caption: 'Un choix pratique qui mérite sa place dans votre quotidien. Écrivez-nous pour confirmer.',
    hashtags: '#Algérie #AchatEnLigne #Produits #Livraison',
  },
  en: {
    title: 'Featured product',
    hook: 'Small details make the biggest difference',
    cta: 'Order now',
    caption: 'A practical choice worth your time. Message us to confirm your order and delivery.',
    hashtags: '#Algeria #OnlineShopping #Products #Delivery',
  },
};

function scenarioClean(value: string | undefined, maxLength: number): string {
  return (value || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^["'“”«»]+|["'“”«»]+$/g, '')
    .replace(/^\*\*|\*\*$/g, '')
    .trim()
    .slice(0, maxLength);
}

function scenarioLabelKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[’'`]/g, ' ')
    .replace(/[^A-Za-z0-9\u0600-\u06FF]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

type ClientScenarioSection = 'title' | 'hook' | 'scene' | 'cta' | 'caption' | 'hashtags' | 'script' | 'other';
type ClientScenarioFieldKey = 'visual' | 'voiceover' | 'onscreen' | 'other';

function scenarioSceneWindow(line: string): { start?: number; end?: number } {
  const match =
    /(\d{1,2})\s*(?:s|sec|secs|secondes?|ث|ثانية)?\s*[-–—]\s*(\d{1,2})\s*(?:s|sec|secs|secondes?|ث|ثانية)?/i.exec(line) ||
    /(?:\d{1,2}:)?(\d{1,2})\s*[-–—]\s*(?:\d{1,2}:)?(\d{1,2})/.exec(line);
  if (!match) return {};
  const start = Number(match[1]);
  const end = Number(match[2]);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return {};
  return { start, end };
}

function detectClientScenarioHeading(
  line: string,
): { section: ClientScenarioSection; rest: string; sceneNumber?: number } | null {
  const trimmed = line
    .trim()
    .replace(/^[\s>*#_`\-–—•]+/, '')
    .replace(/[*_`#]+$/g, '')
    .trim();
  if (!trimmed) return null;
  const colon = trimmed.search(/[:：]/);
  const labelPart = colon >= 0 ? trimmed.slice(0, colon) : trimmed;
  const rest = colon >= 0 ? trimmed.slice(colon + 1).trim() : '';
  const labelSource = labelPart
    .replace(/[\(（][^\)）]*[\)）]/g, ' ')
    .replace(/\s+(?:last\s+)?\d{1,2}\s*[-–—]\s*\d{1,2}\s*(?:s|sec|secs|secondes?|ث|ثانية|ثواني)?/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const key = scenarioLabelKey(labelSource);
  if (!key) return null;

  if (/^(?:title|titre|video title|titre video|عنوان|عنوان الفيديو|اسم المنتج)$/.test(key)) {
    return { section: 'title', rest };
  }
  if (/^(?:hook|accroche|opening|خطاف|الخطاف|الجملة الافتتاحية|افتتاحية)$/.test(key)) {
    return { section: 'hook', rest };
  }
  if (/^(?:cta|call to action|appel a l action|دعوة الشراء|دعوة لاتخاذ اجراء|النداء الاخير|دعوة الطلب)$/.test(key)) {
    return { section: 'cta', rest };
  }
  if (/^(?:caption|legende|post caption|description|وصف|نص المنشور|التعليق|الكابشن)$/.test(key)) {
    return { section: 'caption', rest };
  }
  if (/^(?:hashtags?|tags|هاشتاغ|هاشتاقات|وسوم)$/.test(key)) {
    return { section: 'hashtags', rest };
  }
  if (/^(?:script|screenplay|سيناريو|النص|نص الفيديو)$/.test(key)) {
    return { section: 'script', rest };
  }
  if (/^(?:scene|scenes|scène|مشهد|المشهد|لقطة)(?:\s+\d+)?$/.test(key)) {
    const numberMatch = /(?:scene|scenes|scène|مشهد|المشهد|لقطة)\s*(\d+)/i.exec(trimmed);
    return {
      section: 'scene',
      rest,
      sceneNumber: numberMatch ? Number(numberMatch[1]) : undefined,
    };
  }
  return null;
}

function detectClientScenarioField(line: string): { key: ClientScenarioFieldKey; value: string } | null {
  const trimmed = line
    .trim()
    .replace(/^[\s>*#_`\-–—•]+/, '')
    .replace(/\*\*|__|`/g, '')
    .trim();
  if (!trimmed) return null;
  let rawLabel = '';
  let value = '';
  const colon = trimmed.search(/[:：]/);
  if (colon > 0 && colon <= 42) {
    rawLabel = trimmed.slice(0, colon);
    value = trimmed.slice(colon + 1).trim();
  } else {
    const dash = /^([A-Za-z\u0600-\u06FF][^–—]{1,38}?)\s*[-–—]\s+(.+)$/.exec(trimmed);
    if (dash) {
      rawLabel = dash[1];
      value = dash[2].trim();
    }
  }
  if (!rawLabel) return null;
  const key = scenarioLabelKey(rawLabel);
  if (!key) return null;
  if (
    /^(?:voice\s*over|voiceover|vo|narration|voix\s*off|voix\s*hors\s*champ|commentaire|التعليق الصوتي|تعليق صوتي|السرد|الصوت|صوت)$/.test(
      key,
    )
  ) {
    return { key: 'voiceover', value };
  }
  if (
    /^(?:visual|visuel|scene|shot|plan|camera|caméra|mise\s*en\s*scene|action|image|لقطة|مشهد|المشهد البصري|اللقطة|اللقطة البصرية|الصورة|الحركة|الحركة البصرية)$/.test(
      key,
    )
  ) {
    return { key: 'visual', value };
  }
  if (
    /^(?:on\s*screen\s*text|onscreen\s*text|screen\s*text|text|texte|texte\s*a\s*l\s*ecran|texte\s*ecran|sous\s*titre|نص\s*على\s*الشاشة|النص\s*على\s*الشاشة|نص\s*الشاشة|الكتابة\s*على\s*الشاشة|نص|العبارة|عنوان\s*على\s*الشاشة|cta|hook|call\s*to\s*action|دعوة\s*الشراء)$/.test(
      key,
    )
  ) {
    return { key: 'onscreen', value };
  }
  return null;
}

export function parseProductVideoScenario(text: string, language: AiStudioLanguage): VideoScenario {
  const fallback = SCENARIO_FALLBACKS[language] || SCENARIO_FALLBACKS.ar;
  const rawText = text || '';
  type RawScene = VideoScenarioScene & { hasWindow: boolean };
  const rawScenes: RawScene[] = [];
  let current: RawScene | null = null;
  let section: ClientScenarioSection = 'other';
  const titleLines: string[] = [];
  const hookLines: string[] = [];
  const ctaLines: string[] = [];
  const captionLines: string[] = [];
  const hashtagLines: string[] = [];
  let hookOnScreen = '';
  let ctaOnScreen = '';
  let hookVisual = '';
  let ctaVisual = '';

  const append = (currentValue: string, nextValue: string, maxLength: number) =>
    scenarioClean(currentValue ? `${currentValue} ${nextValue}` : nextValue, maxLength);

  const pushBlock = (key: ClientScenarioFieldKey, value: string) => {
    if (!value) return;
    if (section === 'title') titleLines.push(value);
    else if (section === 'caption') captionLines.push(value);
    else if (section === 'hashtags') hashtagLines.push(value);
    else if (section === 'script') return;
    else if (section === 'hook') {
      if (key === 'visual') hookVisual = append(hookVisual, value, 500);
      else if (key === 'onscreen') hookOnScreen = append(hookOnScreen, value, 180);
      else hookLines.push(value);
    } else if (section === 'cta') {
      if (key === 'visual') ctaVisual = append(ctaVisual, value, 500);
      else if (key === 'onscreen') ctaOnScreen = append(ctaOnScreen, value, 120);
      else ctaLines.push(value);
    }
  };

  for (const rawLine of rawText.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line || /^[-–—_=]{3,}$/.test(line)) continue;
    const fieldCandidate = detectClientScenarioField(line);
    const heading = detectClientScenarioHeading(line);
    const prefersField =
      Boolean(fieldCandidate) &&
      Boolean(heading) &&
      heading?.section === 'scene' &&
      !heading.sceneNumber &&
      !scenarioSceneWindow(line).start &&
      !scenarioSceneWindow(line).end &&
      /[:：]/.test(line);
    if (heading && !prefersField) {
      section = heading.section;
      current = null;
      if (heading.section === 'scene') {
        const win = scenarioSceneWindow(line);
        const start = win.start;
        const end = win.end;
        current = {
          index: heading.sceneNumber || rawScenes.length + 1,
          start: start ?? 0,
          end: end ?? 0,
          visual: '',
          voiceover: '',
          onScreenText: '',
          hasWindow: Number.isFinite(start) && Number.isFinite(end) && (end || 0) > (start || 0),
        };
        rawScenes.push(current);
      }
      if (heading.rest) {
        const field = detectClientScenarioField(heading.rest);
        if (field) pushBlock(field.key, field.value);
        else if (['title', 'caption', 'hashtags', 'hook', 'cta'].includes(heading.section)) {
          pushBlock('other', heading.rest);
        }
      }
      continue;
    }

    const field = fieldCandidate;
    const key: ClientScenarioFieldKey = field ? field.key : 'other';
    const value = scenarioClean(field ? field.value : line, 600);
    if (!value) continue;
    if (current && section === 'scene') {
      if (key === 'voiceover') current.voiceover = append(current.voiceover, value, 600);
      else if (key === 'visual') current.visual = append(current.visual, value, 600);
      else if (key === 'onscreen') current.onScreenText = append(current.onScreenText, value, 220);
      else if (!current.visual) current.visual = value;
      else if (!current.voiceover) current.voiceover = value;
      else if (!current.onScreenText) current.onScreenText = value;
      continue;
    }
    if (!current) pushBlock(key, value);
  }

  const explicitMaxEnd = rawScenes.reduce((max, scene) => Math.max(max, scene.hasWindow ? scene.end : 0), 0);
  const duration = explicitMaxEnd > 0
    ? Math.min(15, Math.max(6, Math.round(explicitMaxEnd + 2)))
    : rawScenes.length >= 2
      ? 13
      : 10;
  const sceneEndLimit = Math.max(4, duration - 2);
  const scenes: VideoScenarioScene[] = [];
  let previousEnd = 0;
  rawScenes.forEach((scene, position) => {
    let start = scene.start;
    let end = scene.end;
    if (!scene.hasWindow) {
      const span = (sceneEndLimit - 3) / Math.max(1, rawScenes.length);
      start = 3 + position * span;
      end = 3 + (position + 1) * span;
    }
    const floor = position === 0 ? 0 : Math.max(3, previousEnd);
    start = Math.min(sceneEndLimit - 1, Math.max(floor, Number.isFinite(start) ? start : 3));
    end = Math.min(sceneEndLimit, Math.max(start + 1, Number.isFinite(end) ? end : start + 3));
    previousEnd = end;
    scenes.push({
      index: scene.index || position + 1,
      start: Math.round(start * 10) / 10,
      end: Math.round(end * 10) / 10,
      visual: scenarioClean(scene.visual, 600),
      voiceover: scenarioClean(scene.voiceover, 600),
      onScreenText: scenarioClean(scene.onScreenText, 220),
    });
  });

  const hook = scenarioClean(hookLines.join(' ') || hookOnScreen, 180) || fallback.hook;
  const cta = scenarioClean(ctaLines.join(' ') || ctaOnScreen, 80) || fallback.cta;
  const title = scenarioClean(titleLines.join(' '), 100) || fallback.title;

  if (scenes.length === 0) {
    const span = (sceneEndLimit - 3) / 2;
    return {
      duration,
      language,
      scenes: [
        {
          index: 1,
          start: 3,
          end: Math.round((3 + span) * 10) / 10,
          visual: hookVisual || hook,
          voiceover: '',
          onScreenText: '',
        },
        {
          index: 2,
          start: Math.round((3 + span) * 10) / 10,
          end: Math.round(sceneEndLimit * 10) / 10,
          visual: ctaVisual || hook,
          voiceover: '',
          onScreenText: '',
        },
      ],
      hook,
      cta,
      caption: scenarioClean(captionLines.join(' '), 360) || fallback.caption,
      hashtags: scenarioClean(hashtagLines.join(' '), 180) || fallback.hashtags,
      script: rawText,
      title,
      hookVisual: hookVisual || undefined,
      ctaVisual: ctaVisual || undefined,
    };
  }

  for (const scene of scenes) {
    if (!scene.visual) scene.visual = hookVisual || hook;
  }

  return {
    duration,
    language,
    scenes,
    hook,
    cta,
    caption: scenarioClean(captionLines.join(' '), 360) || fallback.caption,
    hashtags: scenarioClean(hashtagLines.join(' '), 180) || fallback.hashtags,
    script: rawText,
    title,
    hookVisual: hookVisual || undefined,
    ctaVisual: ctaVisual || undefined,
  };
}
