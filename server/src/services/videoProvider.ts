import fs from 'fs';
import os from 'os';
import path from 'path';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import { generateAdScenario as generateScenarioText } from './aiProvider';
import type { AiLanguage } from './aiProvider';

/**
 * Generative product ad pipeline (server side).
 *
 * 1. The AI writes the ad scenario (hook + scenes + voiceover + on-screen text)
 *    from the product photo.
 * 2. A real image-to-video job runs on OpenRouter with the product photo as the
 *    first frame.
 * 3. Arabic (or FR/EN) text-to-speech is generated for the narration.
 * 4. The browser downloads the generated video, mixes the speech track and
 *    exports the final MP4.
 */

export type VideoScenarioScene = {
  index: number;
  start: number;
  end: number;
  visual: string;
  voiceover: string;
  onScreenText: string;
};

export type VideoScenario = {
  duration: number;
  language: AiLanguage;
  scenes: VideoScenarioScene[];
  hook: string;
  cta: string;
  caption: string;
  hashtags: string;
  script: string;
  title: string;
  hookVisual?: string;
  ctaVisual?: string;
};

export type VideoJobRecord = {
  jobId: string;
  ownerKey: string;
  status: string;
  model?: string;
  error?: string;
  video?: Buffer;
  pollingUrl?: string;
  createdAt: number;
  updatedAt: number;
};

const jobs = new Map<string, VideoJobRecord>();
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
const JOB_TTL_MS = 45 * 60 * 1000;

function env(name: string): string {
  return (process.env[name] || '').trim();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function openrouterOrigin(): string {
  return (env('OPENROUTER_API_ORIGIN') || 'https://openrouter.ai').replace(/\/+$/, '');
}

function openrouterKey(): string {
  return env('OPENROUTER_API_KEY');
}

/* ------------------------------------------------------------------ */
/* Scenario parsing                                                    */
/* ------------------------------------------------------------------ */

const SCENARIO_FALLBACKS: Record<AiLanguage, { title: string; hook: string; cta: string; caption: string; hashtags: string }> = {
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

function cleanScenarioText(value: string, maxLength: number): string {
  const cleaned = (value || '')
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^["'“”«»]+|["'“”«»]+$/g, '')
    .replace(/^\*\*|\*\*$/g, '')
    .trim()
    .slice(0, maxLength);
  return cleaned;
}

/** Strip accents, Arabic diacritics and punctuation so labels match across languages. */
function labelKey(value: string): string {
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

type ScenarioSection = 'title' | 'hook' | 'scene' | 'cta' | 'caption' | 'hashtags' | 'script' | 'other';

function detectScenarioHeading(line: string): { section: ScenarioSection; rest: string; sceneNumber?: number; start?: number; end?: number } | null {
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
  const key = labelKey(labelSource);
  if (!key) return null;

  const windowMatch =
    /(?:^|\s)(\d{1,2})\s*[-–—]\s*(\d{1,2})\s*(?:s|sec|secs|secondes?|ث|ثانية|ثواني)?(?:\s|$)/i.exec(trimmed) ||
    /(\d{1,2})\s*[-–—]\s*(\d{1,2})/.exec(trimmed);
  const start = windowMatch ? Number(windowMatch[1]) : undefined;
  const end = windowMatch ? Number(windowMatch[2]) : undefined;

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
      start,
      end,
    };
  }
  return null;
}

type FieldKey = 'visual' | 'voiceover' | 'onscreen' | 'other';

function detectScenarioField(line: string): { key: FieldKey; value: string } | null {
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
    // "Voiceover - line" / "Visuel — plan" without a colon.
    const dash = /^([A-Za-z\u0600-\u06FF][^–—]{1,38}?)\s*[-–—]\s+(.+)$/.exec(trimmed);
    if (dash) {
      rawLabel = dash[1];
      value = dash[2].trim();
    }
  }
  if (!rawLabel) return null;
  const key = labelKey(rawLabel);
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

function parseSceneWindow(line: string): { start?: number; end?: number } {
  const match =
    /(\d{1,2})\s*(?:s|sec|secs|secondes?|ث|ثانية)?\s*[-–—]\s*(\d{1,2})\s*(?:s|sec|secs|secondes?|ث|ثانية)?/i.exec(line) ||
    /(?:\d{1,2}:)?(\d{1,2})\s*[-–—]\s*(?:\d{1,2}:)?(\d{1,2})/.exec(line);
  if (!match) return {};
  const start = Number(match[1]);
  const end = Number(match[2]);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return {};
  return { start, end };
}

function appendText(current: string, next: string, maxLength: number): string {
  if (!next) return current;
  return cleanScenarioText(current ? `${current} ${next}` : next, maxLength);
}

export function parseScenarioText(text: string, language: AiLanguage, fallbackTitle = ''): VideoScenario {
  const script = text || '';
  type RawScene = VideoScenarioScene & { hasWindow: boolean };
  const rawScenes: RawScene[] = [];
  let current: RawScene | null = null;
  let section: ScenarioSection = 'other';
  const titleLines: string[] = [];
  const hookLines: string[] = [];
  const ctaLines: string[] = [];
  let hookOnScreen = '';
  let ctaOnScreen = '';
  const captionLines: string[] = [];
  const hashtagLines: string[] = [];
  let hookVisual = '';
  let ctaVisual = '';
  let lastSceneNumber = 0;

  const pushBlockLine = (raw: string, key: FieldKey, value: string) => {
    if (!value) return;
    if (section === 'title') {
      titleLines.push(value);
      return;
    }
    if (section === 'caption') {
      captionLines.push(value);
      return;
    }
    if (section === 'hashtags') {
      hashtagLines.push(value);
      return;
    }
    if (section === 'script') return;
    if (section === 'hook') {
      if (key === 'visual') {
        hookVisual = appendText(hookVisual, value, 500);
      } else if (key === 'onscreen') {
        hookOnScreen = appendText(hookOnScreen, value, 180);
      } else {
        hookLines.push(value);
      }
      return;
    }
    if (section === 'cta') {
      if (key === 'visual') {
        ctaVisual = appendText(ctaVisual, value, 500);
      } else if (key === 'onscreen') {
        ctaOnScreen = appendText(ctaOnScreen, value, 120);
      } else {
        ctaLines.push(value);
      }
      return;
    }
    // Plain lines outside any labelled system block are ignored.
    if (section === 'other') return;
    void raw;
  };

  for (const rawLine of script.replace(/\r\n?/g, '\n').split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^[-–—_=]{3,}$/.test(line)) continue;

    const fieldCandidate = detectScenarioField(line);
    const heading = detectScenarioHeading(line);
    // A line like "لقطة: ..." or "Shot: ..." is a visual field, not a new
    // scene heading, unless it explicitly carries a scene number or window.
    const prefersField =
      Boolean(fieldCandidate) &&
      Boolean(heading) &&
      heading?.section === 'scene' &&
      !heading.sceneNumber &&
      !heading.start &&
      !heading.end &&
      /[:：]/.test(line);
    if (heading && !prefersField) {
      section = heading.section;
      current = null;
      lastSceneNumber = 0;
      if (heading.section === 'scene') {
        const number = heading.sceneNumber || rawScenes.length + 1;
        lastSceneNumber = number;
        const win = parseSceneWindow(line);
        const start = heading.start ?? win.start;
        const end = heading.end ?? win.end;
        current = {
          index: number,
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
        const field = detectScenarioField(heading.rest);
        if (field) pushBlockLine(heading.rest, field.key, field.value);
        else if (heading.section === 'title' || heading.section === 'caption' || heading.section === 'hashtags' || heading.section === 'hook' || heading.section === 'cta') {
          pushBlockLine(heading.rest, 'other', heading.rest);
        }
      }
      continue;
    }

    const field = fieldCandidate;
    const key: FieldKey = field ? field.key : 'other';
    const value = cleanScenarioText(field ? field.value : line, 600);
    if (!value) continue;

    if (current && section === 'scene') {
      if (key === 'voiceover') current.voiceover = appendText(current.voiceover, value, 600);
      else if (key === 'visual') current.visual = appendText(current.visual, value, 600);
      else if (key === 'onscreen') current.onScreenText = appendText(current.onScreenText, value, 220);
      else if (!current.visual) current.visual = value;
      else if (!current.voiceover) current.voiceover = value;
      else if (!current.onScreenText) current.onScreenText = value;
      continue;
    }
    if (!current) {
      // Visual / camera directions in HOOK or CTA are kept as storyboard notes
      // rather than being swallowed by the spoken-copy buckets.
      pushBlockLine(line, key, value);
    }
  }

  const fallback = SCENARIO_FALLBACKS[language] || SCENARIO_FALLBACKS.ar;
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
    // Keep windows ordered, inside the clip and at least one second long.
    const floor = position === 0 ? 0 : Math.max(3, previousEnd);
    start = Math.min(sceneEndLimit - 1, Math.max(floor, Number.isFinite(start) ? start : 3));
    end = Math.min(sceneEndLimit, Math.max(start + 1, Number.isFinite(end) ? end : start + 3));
    previousEnd = end;
    scenes.push({
      index: scene.index || position + 1,
      start: Math.round(start * 10) / 10,
      end: Math.round(end * 10) / 10,
      visual: cleanScenarioText(scene.visual, 600),
      voiceover: cleanScenarioText(scene.voiceover, 600),
      onScreenText: cleanScenarioText(scene.onScreenText, 220),
    });
  });

  const hook = cleanScenarioText(hookLines.join(' ') || hookOnScreen, 180) || fallback.hook;
  const cta = cleanScenarioText(ctaLines.join(' ') || ctaOnScreen, 80) || fallback.cta;
  const resolvedTitle = cleanScenarioText(fallbackTitle, 100) || cleanScenarioText(titleLines.join(' '), 100) || fallback.title;

  if (scenes.length === 0) {
    const span = (sceneEndLimit - 3) / 2;
    const firstVisual = hookVisual || hook;
    const secondVisual = ctaVisual || (scenes[0]?.visual || '') || hook;
    return {
      duration,
      language,
      scenes: [
        {
          index: 1,
          start: 3,
          end: Math.round((3 + span) * 10) / 10,
          visual: firstVisual,
          voiceover: '',
          onScreenText: '',
        },
        {
          index: 2,
          start: Math.round((3 + span) * 10) / 10,
          end: Math.round(sceneEndLimit * 10) / 10,
          visual: secondVisual,
          voiceover: '',
          onScreenText: '',
        },
      ],
      hook,
      cta,
      caption: cleanScenarioText(captionLines.join(' '), 360) || fallback.caption,
      hashtags: cleanScenarioText(hashtagLines.join(' '), 180) || fallback.hashtags,
      script: script.slice(0, 12000),
      title: resolvedTitle,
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
    caption: cleanScenarioText(captionLines.join(' '), 360) || fallback.caption,
    hashtags: cleanScenarioText(hashtagLines.join(' '), 180) || fallback.hashtags,
    script: script.slice(0, 12000),
    title: resolvedTitle,
    hookVisual: hookVisual || undefined,
    ctaVisual: ctaVisual || undefined,
  };
}

export async function generateAdScenario(input: {
  language: AiLanguage;
  fields: Record<string, string>;
  image?: string;
}): Promise<{ scenario: VideoScenario; text: string; model?: string; mock: boolean }> {
  const result = await generateScenarioText({ language: input.language, fields: input.fields, image: input.image });
  const scenario = parseScenarioText(result.text, input.language, input.fields.productName);
  return { scenario, text: result.text, model: result.model, mock: result.mock };
}

/* ------------------------------------------------------------------ */
/* OpenRouter video jobs                                               */
/* ------------------------------------------------------------------ */

function sweepJobs(maxAgeMs = JOB_TTL_MS): void {
  const cutoff = Date.now() - maxAgeMs;
  for (const [id, record] of jobs.entries()) {
    if (record.updatedAt < cutoff) jobs.delete(id);
  }
}

function isOwnMediaUrl(value: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
  const pathname = parsed.pathname;
  if (!/^\/api\/video\/media\/[a-zA-Z0-9._-]+$/.test(pathname)) return false;
  const filename = pathname.split('/').pop() || '';
  if (!/\.(png|jpe?g|webp)$/i.test(filename)) return false;
  const allowedBases = [
    env('PUBLIC_MEDIA_BASE') || 'https://iueefgma6y.onrender.com',
    'https://iueefgma6y.onrender.com',
    'http://localhost:5000',
    'http://127.0.0.1:5000',
  ]
    .map((base) => {
      try {
        return new URL(base).origin;
      } catch {
        return '';
      }
    })
    .filter(Boolean);
  return allowedBases.includes(parsed.origin);
}

async function fetchOpenRouterContent(url: string, origin: string): Promise<Buffer> {
  const ownOrigin = url.startsWith(`${origin}/`);
  const response = await fetch(url, {
    headers: ownOrigin ? { Authorization: `Bearer ${openrouterKey()}` } : {},
    redirect: 'error',
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Video download failed (${response.status}): ${detail.slice(0, 160)}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

function buildVideoPrompt(scenario: VideoScenario): string {
  const languageName = scenario.language === 'ar' ? 'Arabic' : scenario.language === 'fr' ? 'French' : 'English';
  const sceneLines = scenario.scenes.map((scene, index) => {
    const from = scene.start.toFixed(1);
    const to = scene.end.toFixed(1);
    const visual = scene.visual || scenario.hook;
    const text = scene.onScreenText ? ` On-screen copy later (not rendered by the model): "${scene.onScreenText}".` : '';
    return `Scene ${index + 1} (${from}s-${to}s): ${visual}.${text}`;
  });
  const hookVisual = scenario.hookVisual || scenario.scenes[0]?.visual || scenario.hook;
  const ctaVisual = scenario.ctaVisual || scenario.scenes[scenario.scenes.length - 1]?.visual || scenario.cta;
  const lines = [
    `Cinematic vertical product advertisement generated from the supplied product photo, which must be the exact first frame.`,
    `Keep the product in the photo identical in shape, colour, materials, proportions, label and details throughout; never redesign, warp, duplicate, replace or morph it.`,
    `Product title: ${scenario.title || scenario.hook}. Total duration: ${scenario.duration} seconds.`,
    `Opening 0-3s: ${hookVisual}. Slow, deliberate cinematic push-in with soft studio light; establish the product and a clean premium background.`,
    ...sceneLines,
    `Final seconds: ${ctaVisual}. Smooth camera settle, hero framing of the product, subtle light sweep, space for the call to action.`,
    `Visual language: photorealistic commercial film, shallow depth of field, natural reflections, controlled key light and soft rim light, steady invisible camera motion, seamless continuity between scenes, 24fps cinematic motion blur.`,
    `Do not generate any text, lettering, captions, subtitles, logos, watermarks, price tags, UI elements or floating graphics in the video; on-screen ${languageName} copy is overlaid in post-production.`,
    `No extra products, no invented people or hands unless present in the original photo, no background changes that contradict the product, no cartoon style and no distorted details.`,
  ];
  return lines.join('\n').slice(0, 3200);
}

export async function createVideoJob(input: {
  scenario: VideoScenario;
  imageUrl: string;
  prompt?: string;
  aspectRatio?: string;
}): Promise<{ jobId: string; status: string; model: string }> {
  const apiKey = openrouterKey();
  if (!apiKey) {
    throw new Error('Video generation is not configured on the server');
  }
  if (!input.imageUrl || !isOwnMediaUrl(input.imageUrl)) {
    throw new Error('Invalid image URL');
  }
  const model = env('VIDEO_MODEL') || 'google/gemini-omni-1.2-flash';
  const origin = openrouterOrigin();
  const duration = Math.min(15, Math.max(6, Math.round(Number(input.scenario?.duration) || 8)));
  const configuredAspect = env('VIDEO_ASPECT_RATIO') || '9:16';
  const requestedAspect = input.aspectRatio === '16:9' ? '16:9' : '9:16';
  const aspectRatio = ['9:16', '16:9'].includes(requestedAspect) ? requestedAspect : configuredAspect === '16:9' ? '16:9' : '9:16';
  const resolution = env('VIDEO_RESOLUTION') || '720p';
  const scenario = { ...input.scenario, duration };
  const response = await fetch(`${origin}/api/v1/videos`, {
    method: 'POST',
    redirect: 'error',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt: input.prompt || buildVideoPrompt(scenario),
      duration,
      resolution,
      aspect_ratio: aspectRatio,
      generate_audio: false,
      frame_images: [
        {
          type: 'image_url',
          image_url: { url: input.imageUrl },
          frame_type: 'first_frame',
        },
      ],
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Video generation rejected (${response.status}): ${detail.slice(0, 200)}`);
  }
  const job = (await response.json()) as any;
  const jobId = String(job?.id || '');
  if (!jobId) {
    throw new Error('Video generation did not return a job id');
  }
  sweepJobs();
  const now = Date.now();
  jobs.set(jobId, {
    jobId,
    ownerKey: '',
    status: 'pending',
    model,
    pollingUrl: String(job?.polling_url || ''),
    createdAt: now,
    updatedAt: now,
  });
  // The job keeps running on the provider side; the client polls the status and
  // downloads the finished video through /api/video/jobs/:jobId/content.
  return { jobId, status: 'pending', model };
}

function markJob(jobId: string, patch: Partial<VideoJobRecord>): void {
  const record = jobs.get(jobId);
  if (!record) return;
  Object.assign(record, patch, { updatedAt: Date.now() });
}

function safePollingUrl(raw: string | undefined, jobId: string, origin: string): string {
  const fallback = `${origin}/api/v1/videos/${encodeURIComponent(jobId)}`;
  if (!raw) return fallback;
  try {
    const parsed = new URL(raw);
    const allowed = new URL(origin);
    if (parsed.origin === allowed.origin) return parsed.toString();
  } catch {
    // Fall back to the documented OpenRouter URL.
  }
  return fallback;
}

export async function waitForJobVideo(
  jobId: string,
  ownerKey: string,
): Promise<{ status: string; video?: Buffer; error?: string; model?: string }> {
  const record = jobs.get(jobId);
  if (!record) {
    throw new Error('Video job not found');
  }
  if (record.ownerKey && record.ownerKey !== ownerKey) {
    throw new Error('Video job is not accessible');
  }
  record.ownerKey = ownerKey;

  const apiKey = openrouterKey();
  const origin = openrouterOrigin();
  const deadline = Date.now() + 15 * 60 * 1000;
  let current: any = {
    status: record.status,
    polling_url: safePollingUrl(record.pollingUrl, jobId, origin),
  };
  try {
    while (
      current?.status !== 'completed' &&
      current?.status !== 'failed' &&
      current?.status !== 'cancelled' &&
      current?.status !== 'expired' &&
      current?.status !== 'error'
    ) {
      if (Date.now() > deadline) {
        throw new Error('Video generation timed out');
      }
      await sleep(4000);
      const pollUrl = safePollingUrl(current?.polling_url || record.pollingUrl, jobId, origin);
      const pollResponse = await fetch(pollUrl, {
        headers: { Authorization: `Bearer ${apiKey}` },
        redirect: 'error',
      });
      if (!pollResponse.ok) {
        const detail = await pollResponse.text();
        throw new Error(`Video job status check failed (${pollResponse.status}): ${detail.slice(0, 160)}`);
      }
      current = await pollResponse.json();
      if (current?.status) {
        const status = String(current.status);
        markJob(jobId, { status, ...(current?.error ? { error: String(current.error).slice(0, 300) } : {}) });
      }
    }

    if (current?.status === 'failed' || current?.status === 'cancelled' || current?.status === 'expired' || current?.status === 'error') {
      const message = String(current?.error || `Video generation ${current?.status || 'failed'}`).slice(0, 300);
      markJob(jobId, { status: 'failed', error: message });
      throw new Error(message);
    }
    if (current?.status !== 'completed') {
      const message = `Video generation did not complete: ${current?.status || 'unknown'}`;
      markJob(jobId, { status: 'failed', error: message });
      throw new Error(message);
    }
    const contentUrl = current?.unsigned_urls?.[0] || current?.video_url;
    if (!contentUrl) {
      throw new Error('Video job completed without a download URL');
    }
    const video = await fetchOpenRouterContent(String(contentUrl), origin);
    markJob(jobId, { status: 'completed', video, error: undefined });
    return { status: 'completed', video, model: record.model };
  } catch (error: any) {
    const message = String(error?.message || error || 'Video generation failed').slice(0, 300);
    const stored = jobs.get(jobId);
    if (stored && stored.status !== 'completed') {
      markJob(jobId, { status: 'failed', error: message });
    }
    throw error;
  }
}

export function getVideoJob(jobId: string): VideoJobRecord | null {
  sweepJobs();
  return jobs.get(jobId) || null;
}

export async function getVideoJobBuffer(jobId: string): Promise<Buffer | null> {
  const record = jobs.get(jobId);
  if (!record) return null;
  if (!record.video) return null;
  return record.video;
}

/* ------------------------------------------------------------------ */
/* Uploaded product images (public URL for the video first frame)     */
/* ------------------------------------------------------------------ */

const IMAGE_DATA_URL_PATTERN = /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function sniffImageMime(buffer: Buffer): 'png' | 'jpg' | 'webp' | null {
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'png';
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
}

async function cleanupOldUploads(maxAgeMs = 2 * 60 * 60 * 1000): Promise<void> {
  try {
    const entries = await fs.promises.readdir(UPLOAD_DIR);
    const now = Date.now();
    await Promise.all(
      entries.map(async (name) => {
        const full = path.join(UPLOAD_DIR, name);
        try {
          const stat = await fs.promises.stat(full);
          if (now - stat.mtimeMs > maxAgeMs) {
            await fs.promises.unlink(full);
          }
        } catch {
          // Ignore per-file cleanup errors.
        }
      }),
    );
  } catch {
    // Ignore cleanup errors (directory may not exist yet).
  }
}

export async function saveUploadedImage(dataUrl: string): Promise<{ filename: string; url: string }> {
  const match = IMAGE_DATA_URL_PATTERN.exec(dataUrl || '');
  if (!match) {
    throw new Error('Unsupported image format');
  }
  const mime = match[1].toLowerCase();
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  const buffer = Buffer.from(base64, 'base64');
  if (!buffer.length) {
    throw new Error('Empty image');
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error('Image too large');
  }
  const sniffed = sniffImageMime(buffer);
  if (!sniffed) {
    throw new Error('Unsupported image format');
  }
  const normalizedMime = mime === 'jpeg' ? 'jpg' : mime;
  if (sniffed !== normalizedMime) {
    throw new Error('Unsupported image format');
  }
  await fs.promises.mkdir(UPLOAD_DIR, { recursive: true });
  await cleanupOldUploads().catch(() => undefined);
  const filename = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}.${mime === 'jpeg' ? 'jpg' : mime === 'png' ? 'png' : 'webp'}`;
  await fs.promises.writeFile(path.join(UPLOAD_DIR, filename), buffer);
  const publicBase = env('PUBLIC_MEDIA_BASE') || 'https://iueefgma6y.onrender.com';
  return { filename, url: `${publicBase}/api/video/media/${filename}` };
}

/* ------------------------------------------------------------------ */
/* Arabic / FR / EN text to speech                                    */
/* ------------------------------------------------------------------ */

function resolveTtsVoice(language: AiLanguage | undefined, requested?: string): string {
  const explicit = (requested || '').trim();
  if (explicit && /^[A-Za-z]{2,3}-[A-Za-z0-9-]{2,40}$/.test(explicit)) return explicit;
  if (language === 'fr') {
    return env('VIDEO_TTS_VOICE_FR') || env('VIDEO_TTS_VOICE') || 'fr-FR-DeniseNeural';
  }
  if (language === 'en') {
    return env('VIDEO_TTS_VOICE_EN') || env('VIDEO_TTS_VOICE') || 'en-US-AriaNeural';
  }
  return env('VIDEO_TTS_VOICE_AR') || env('VIDEO_TTS_VOICE') || 'ar-DZ-AminaNeural';
}

/** Estimate MP3 duration from the byte size at the 48 kbps Edge TTS bitrate. */
function estimateMp3Duration(audio: Buffer): number {
  if (audio.length < 16) return 0;
  let offset = 0;
  if (audio.toString('ascii', 0, 3) === 'ID3' && audio.length > 10) {
    const sizeBytes = (audio[6] & 0x7f) << 21 | (audio[7] & 0x7f) << 14 | (audio[8] & 0x7f) << 7 | (audio[9] & 0x7f);
    offset = Math.min(audio.length - 1, 10 + sizeBytes);
  }
  const audioBytes = Math.max(0, audio.length - offset);
  // 48 kbps mono = 6000 bytes per second.
  return Math.round((audioBytes / 6000) * 100) / 100;
}

export async function synthesizeSpeech(input: {
  text: string;
  voice?: string;
  language?: AiLanguage;
}): Promise<{ audioBase64: string; contentType: string; durationSec: number }> {
  const enabled = !/^(0|false|no|off)$/i.test(env('VIDEO_TTS_ENABLED') || '1');
  if (!enabled) {
    return { audioBase64: '', contentType: 'audio/mpeg', durationSec: 0 };
  }
  const text = cleanScenarioText(input.text || '', 1000);
  if (!text) {
    throw new Error('Empty speech text');
  }
  const voice = resolveTtsVoice(input.language, input.voice);
  const tts = new MsEdgeTTS({});
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'aos-tts-'));
  try {
    const { audioFilePath } = await tts.toFile(dir, text);
    const audio = await fs.promises.readFile(audioFilePath);
    const audioBase64 = audio.toString('base64');
    let durationSec = 0;
    try {
      durationSec = estimateMp3Duration(audio);
    } catch {
      durationSec = 0;
    }
    return { audioBase64, contentType: 'audio/mpeg', durationSec };
  } finally {
    await fs.promises.rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}
