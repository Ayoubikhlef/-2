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
};

export type AiAdComposition = {
  blob: Blob;
  mime: string;
  extension: 'mp4' | 'webm';
  duration: number;
};

const AI_VIDEO_FPS = 30;
const AI_AUDIO_SAMPLE_RATE = 48000;

function audioBytesFromBase64(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

/**
 * Mixes a generated AI video file (Blob) with the server speech track and
 * exports a final MP4 with an AAC audio track. Uses WebCodecs + mp4-muxer; when
 * the browser cannot encode (older Safari / insecure context) the generated video
 * is returned as-is so the ad is never lost.
 */
export async function composeAiAdVideo(input: AiAdCompositionInput): Promise<AiAdComposition> {
  const fallback: AiAdComposition = { blob: input.videoBlob, mime: 'video/mp4', extension: 'mp4', duration: input.duration || 0 };
  if (!input.audioBase64) return fallback;
  if (typeof AudioEncoder === 'undefined' || typeof AudioContext === 'undefined' || typeof VideoEncoder === 'undefined') {
    return fallback;
  }

  const bytes = audioBytesFromBase64(input.audioBase64);
  const videoUrl = URL.createObjectURL(input.videoBlob);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'auto';
  video.src = videoUrl;
  document.body.appendChild(video);
  try {
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error('ai_video_load'));
    });

    const width = video.videoWidth || 1080;
    const height = video.videoHeight || 1920;
    const duration = Math.max(1, input.duration || video.duration || 8);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return fallback;

    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: { codec: 'avc', width, height },
      audio: { codec: 'aac', numberOfChannels: 2, sampleRate: AI_AUDIO_SAMPLE_RATE },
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
    if (!codec) return fallback;
    encoder.configure({ codec, width, height, bitrate: Math.round(width * height * 4.6), framerate: AI_VIDEO_FPS, latencyMode: 'quality' });

    let frames = 0;
    await new Promise<void>((resolve) => {
      const callback = (_now: number, meta: VideoFrameCallbackMetadata) => {
        if (encoderError) return resolve();
        context.drawImage(video, 0, 0, width, height);
        const frame = new VideoFrame(canvas, { timestamp: Math.round(meta.mediaTime * 1e6), duration: Math.round(1e6 / AI_VIDEO_FPS) });
        encoder.encode(frame, { keyFrame: frames === 0 });
        frame.close();
        frames += 1;
        if (!video.ended) {
          video.requestVideoFrameCallback(callback);
        } else {
          resolve();
        }
      };
      video.requestVideoFrameCallback(callback);
      window.setTimeout(resolve, 120000);
    });
    await encoder.flush();
    if (encoderError) throw encoderError;

    const audioContext = new AudioContext();
    const audioBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const decoded = await audioContext.decodeAudioData(audioBuffer);
    const offline = new OfflineAudioContext(2, Math.max(1, Math.ceil(duration * AI_AUDIO_SAMPLE_RATE)), AI_AUDIO_SAMPLE_RATE);
    const source = offline.createBufferSource();
    source.buffer = decoded;
    source.connect(offline.destination);
    source.start(0);
    const rendered = await offline.startRendering();
    const audioEncoder = new AudioEncoder({
      output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
      error: (error) => {
        encoderError = error;
      },
    });
    const audioSupport = await AudioEncoder.isConfigSupported({
      codec: 'mp4a.40.2',
      sampleRate: AI_AUDIO_SAMPLE_RATE,
      numberOfChannels: 2,
      bitrate: 128000,
    });
    if (!audioSupport.supported) throw new Error('aac_unsupported');
    audioEncoder.configure({ codec: 'mp4a.40.2', sampleRate: AI_AUDIO_SAMPLE_RATE, numberOfChannels: 2, bitrate: 128000 });
    const block = 1024;
    const left = rendered.getChannelData(0);
    const right = rendered.getChannelData(1);
    for (let offset = 0; offset < rendered.length; offset += block) {
      const count = Math.min(block, rendered.length - offset);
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
    }
    await audioEncoder.flush();
    if (encoderError) throw encoderError;
    muxer.finalize();
    const composition = { blob: new Blob([target.buffer], { type: 'video/mp4' }), mime: 'video/mp4', extension: 'mp4' as const, duration };
    await audioContext.close();
    return composition;
  } finally {
    try {
      video.remove();
    } catch {
      // Already removed.
    }
    URL.revokeObjectURL(videoUrl);
  }
}

/**
 * Client-side tolerant parser for the AI ad scenario: HOOK / SCENE n / CTA
 * blocks with voiceover and on-screen text, plus CAPTION and HASHTAGS.
 */
export function parseProductVideoScenario(text: string, language: AiStudioLanguage): VideoScenario {
  const fallback = language === 'fr' ? 'Un détail qui change tout' : language === 'en' ? 'Small details make the biggest difference' : 'تفاصيل صغيرة تغير كل شيء';
  const scenes: VideoScenarioScene[] = [];
  let current: VideoScenarioScene | null = null;
  let section: string | null = null;
  const hookLines: string[] = [];
  const ctaLines: string[] = [];
  const captionLines: string[] = [];
  const hashtagLines: string[] = [];

  const headingMatch = /^\s*(HOOK|SCENE|CTA|CAPTION|HASHTAGS|TITLE|SCRIPT)\b/i;
  const fieldMatch = /^\s*(visual|scene|shot|plan|camera|voiceover|vo|narration|on[-\s]?screen\s*text|on-screen text|screen text|text|cta|hook)\s*[:\-]?\s*(.*)$/i;

  for (const rawLine of (text || '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    const heading = headingMatch.exec(line);
    if (heading) {
      const label = heading[1].toUpperCase();
      if (label === 'HOOK') {
        section = 'hook';
        current = null;
      } else if (label === 'CTA') {
        section = 'cta';
        current = null;
      } else if (label === 'CAPTION') {
        section = 'caption';
        current = null;
      } else if (label === 'HASHTAGS') {
        section = 'hashtags';
        current = null;
      } else if (label === 'SCENE') {
        const index = Number(/SCENE\s+(\d+)/i.exec(line)?.[1] || scenes.length + 1);
        const windowMatch = /(\d{1,2})\s*[-–]\s*(\d{1,2})\s*s/i.exec(line);
        current = {
          index,
          start: windowMatch ? Number(windowMatch[1]) : 3,
          end: windowMatch ? Number(windowMatch[2]) : 8,
          visual: '',
          voiceover: '',
          onScreenText: '',
        };
        scenes.push(current);
        section = 'scene';
      } else {
        section = null;
        current = null;
      }
      continue;
    }
    const field = fieldMatch.exec(line);
    const key = field ? field[1].toLowerCase().replace(/[^a-z]/g, '') : '';
    const value = (field ? field[2] || '' : line).trim();
    if (!value) continue;
    if (!current) {
      // Scene directions (Visual / shot / camera) only belong to a scene block;
      // they must not leak into the hook, CTA or caption buckets.
      const isDirection =
        key.includes('visual') || key.includes('scene') || key.includes('shot') || key.includes('plan') || key.includes('camera');
      if (isDirection) continue;
      if (section === 'hook') hookLines.push(value);
      else if (section === 'cta') ctaLines.push(value);
      else if (section === 'caption') captionLines.push(value);
      else if (section === 'hashtags') hashtagLines.push(value);
      continue;
    }
    if (key.includes('voice') || key === 'vo' || key === 'narration') current.voiceover = value;
    else if (key.includes('visual') || key.includes('scene') || key.includes('shot') || key.includes('plan') || key.includes('camera')) current.visual = value;
    else if (key.includes('screen') || key.includes('text') || key.includes('cta') || key.includes('hook')) current.onScreenText = value;
  }

  const fallbackScenes: VideoScenarioScene[] = [0, 1, 2].map((offset) => ({
    index: offset + 1,
    start: Math.round(3 + offset * 3.5),
    end: Math.round(6.5 + offset * 3.5),
    visual: fallback,
    voiceover: '',
    onScreenText: '',
  }));

  const scenesResolved: VideoScenarioScene[] = scenes.length
    ? scenes.map((scene) => ({ ...scene, voiceover: scene.voiceover || fallback, visual: scene.visual || fallback, onScreenText: scene.onScreenText || '' }))
    : fallbackScenes;

  return {
    duration: scenes.length ? Math.min(15, Math.max(6, Math.round(scenes[scenes.length - 1].end || 8))) : 8,
    language,
    scenes: scenesResolved,
    hook: hookLines.join(' ').trim() || fallback,
    cta: ctaLines.join(' ').trim() || 'اطلبه الآن',
    caption: captionLines.join(' ').trim(),
    hashtags: hashtagLines.join(' ').trim(),
    script: text || '',
    title: '',
  };
}
