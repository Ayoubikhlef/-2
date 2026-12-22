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
};

export type VideoJobRecord = {
  jobId: string;
  ownerKey: string;
  status: string;
  model?: string;
  error?: string;
  video?: Buffer;
  pollingUrl?: string;
};

const jobs = new Map<string, VideoJobRecord>();
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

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
  const cleaned = value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
  return cleaned;
}

export function parseScenarioText(text: string, language: AiLanguage): VideoScenario {
  const script = text || '';
  const scenes: VideoScenarioScene[] = [];
  let current: VideoScenarioScene | null = null;
  let section: string | null = null;
  const hookLines: string[] = [];
  const ctaLines: string[] = [];
  const captionLines: string[] = [];
  const hashtagLines: string[] = [];

  const headingMatch = /^\s*(HOOK|SCENE|CTA|CAPTION|HASHTAGS|TITLE|SCRIPT)\b/i;
  const fieldMatch = /^\s*(visual|scene|shot|plan|camera|voiceover|vo|narration|on[-\s]?screen\s*text|on-screen text|screen text|text|cta|hook)\s*[:\-]?\s*(.*)$/i;

  for (const rawLine of script.replace(/\r\n?/g, '\n').split('\n')) {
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
        const number = Number(/SCENE\s+(\d+)/i.exec(line)?.[1] || scenes.length + 1);
        const windowMatch = /(\d{1,2})\s*[-–]\s*(\d{1,2})\s*s/i.exec(line);
        current = {
          index: number,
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
    const value = cleanScenarioText(field ? field[2] || '' : line, 600);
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

  const fallback = SCENARIO_FALLBACKS[language] || SCENARIO_FALLBACKS.ar;
  const duration = scenes.length ? Math.min(15, Math.max(6, Math.round(scenes[scenes.length - 1].end || 8))) : 8;
  const fallbackScenes: VideoScenarioScene[] = [0, 1, 2].map((offset) => ({
    index: offset + 1,
    start: Math.round(duration * offset * 0.4) + 1,
    end: Math.round(duration * (offset + 1) * 0.4) + 1,
    visual: fallback.hook,
    voiceover: '',
    onScreenText: '',
  }));

  return {
    duration,
    language,
    scenes: scenes.length
      ? scenes.map((scene) => ({
          ...scene,
          voiceover: scene.voiceover || fallback.hook,
          onScreenText: scene.onScreenText || '',
          visual: scene.visual || fallback.hook,
        }))
      : fallbackScenes,
    hook: cleanScenarioText(hookLines.join(' '), 160) || fallback.hook,
    cta: cleanScenarioText(ctaLines.join(' '), 60) || fallback.cta,
    caption: cleanScenarioText(captionLines.join(' '), 320) || fallback.caption,
    hashtags: cleanScenarioText(hashtagLines.join(' '), 140) || fallback.hashtags,
    script: script.slice(0, 12000),
    title: fallback.title,
  };
}

export async function generateAdScenario(input: {
  language: AiLanguage;
  fields: Record<string, string>;
  image?: string;
}): Promise<{ scenario: VideoScenario; text: string; model?: string; mock: boolean }> {
  const result = await generateScenarioText({ language: input.language, fields: input.fields, image: input.image });
  const scenario = parseScenarioText(result.text, input.language);
  return { scenario, text: result.text, model: result.model, mock: result.mock };
}

/* ------------------------------------------------------------------ */
/* OpenRouter video jobs                                               */
/* ------------------------------------------------------------------ */

async function fetchOpenRouterContent(url: string): Promise<Buffer> {
  const apiKey = openrouterKey();
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Video download failed (${response.status}): ${detail.slice(0, 160)}`);
  }
  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function createVideoJob(input: { scenario: VideoScenario; imageUrl: string; prompt?: string }): Promise<{ jobId: string; status: string; model: string }> {
  const apiKey = openrouterKey();
  if (!apiKey) {
    throw new Error('Video generation is not configured on the server');
  }
  const model = env('VIDEO_MODEL') || 'google/gemini-omni-1.2-flash';
  const origin = openrouterOrigin();
  const response = await fetch(`${origin}/api/v1/videos`, {
    method: 'POST',
    redirect: 'error',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      prompt: input.prompt || `Cinematic product advertisement, camera moves toward the product: ${input.scenario.hook}`,
      duration: input.scenario.duration,
      resolution: env('VIDEO_RESOLUTION') || '720p',
      aspect_ratio: env('VIDEO_ASPECT_RATIO') || '9:16',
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
  jobs.set(jobId, { jobId, ownerKey: '', status: 'pending', model, pollingUrl: String(job?.polling_url || '') });
  // The job keeps running on the provider side; the client polls the status and
  // downloads the finished video through /api/video/jobs/:jobId/content.
  return { jobId, status: 'pending', model };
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
  let current: any = { status: record.status, polling_url: record.pollingUrl || `${origin}/api/v1/videos/${jobId}` };
  while (
    current?.status !== 'completed' &&
    current?.status !== 'failed' &&
    current?.status !== 'cancelled' &&
    current?.status !== 'expired'
  ) {
    if (Date.now() > deadline) {
      throw new Error('Video generation timed out');
    }
    await sleep(4000);
    const pollResponse = await fetch(current.polling_url, {
      headers: { Authorization: `Bearer ${apiKey}` },
      redirect: 'error',
    });
    if (!pollResponse.ok) {
      const detail = await pollResponse.text();
      throw new Error(`Video job status check failed (${pollResponse.status}): ${detail.slice(0, 160)}`);
    }
    current = await pollResponse.json();
    if (current?.status) {
      const stored = jobs.get(jobId);
      if (stored) stored.status = String(current.status);
    }
  }

  const stored = jobs.get(jobId);
  if (current?.status === 'failed') {
    throw new Error(String(current?.error || 'Video generation failed'));
  }
  if (current?.status !== 'completed') {
    throw new Error(`Video generation did not complete: ${current?.status}`);
  }
  const contentUrl = current?.unsigned_urls?.[0];
  if (!contentUrl) {
    throw new Error('Video job completed without a download URL');
  }
  const video = await fetchOpenRouterContent(contentUrl);
  if (stored) {
    stored.status = 'completed';
    stored.video = video;
  }
  return { status: 'completed', video, model: stored?.model };
}

export function getVideoJob(jobId: string): VideoJobRecord | null {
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

export async function synthesizeSpeech(input: { text: string; voice?: string }): Promise<{ audioBase64: string; contentType: string; durationSec: number }> {
  const enabled = !/^(0|false|no|off)$/i.test(env('VIDEO_TTS_ENABLED') || '1');
  if (!enabled) {
    return { audioBase64: '', contentType: 'audio/mpeg', durationSec: 0 };
  }
  const voice = input.voice || env('VIDEO_TTS_VOICE') || 'ar-DZ-AminaNeural';
  const tts = new MsEdgeTTS({});
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const dir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'aos-tts-'));
  try {
    const { audioFilePath } = await tts.toFile(dir, input.text);
    const audio = await fs.promises.readFile(audioFilePath);
    const audioBase64 = audio.toString('base64');
    let durationSec = 0;
    try {
      const header = audio.subarray(0, 4);
      // Rough MP3 duration estimate from the header when available.
      durationSec = 0;
    } catch {
      durationSec = 0;
    }
    return { audioBase64, contentType: 'audio/mpeg', durationSec };
  } finally {
    await fs.promises.rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}
