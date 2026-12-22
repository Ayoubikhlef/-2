import { Router, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { optionalAuth, type AuthRequest } from '../middleware/auth';
import { generateAdScenario, isAiAvailable, isAiMock, isAiKeyless } from '../services/aiProvider';
import {
  createVideoJob,
  getVideoJob,
  parseScenarioText,
  saveUploadedImage,
  synthesizeSpeech,
  waitForJobVideo,
  type VideoScenario,
} from '../services/videoProvider';
import { recordAiUsage, resolveAiAccess } from '../services/subscription';
import { resolveClientIp } from '../utils/trustProxy';

export const videoRouter = Router();

const GUEST_COOKIE = 'aos_guest';
const GUEST_COOKIE_MAX_AGE = 365 * 24 * 60 * 60 * 1000;
const GUEST_ID_PATTERN = /^[a-f0-9-]{36}$/i;
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');

function readGuestId(req: AuthRequest): string {
  const value = req.cookies?.[GUEST_COOKIE];
  return typeof value === 'string' && GUEST_ID_PATTERN.test(value) ? value : '';
}

const scenarioSchema = z.object({
  language: z.enum(['ar', 'fr', 'en']).default('ar'),
  fields: z
    .record(z.string(), z.string().max(1200, 'Field is too long'))
    .refine((value) => Object.keys(value).length <= 12, 'Too many fields'),
  image: z.string().max(1_000_000).optional(),
});

const speechSchema = z.object({
  text: z.string().max(1200, 'Text is too long'),
  voice: z.string().max(120).optional(),
});

/**
 * Shared AI access gate for the generative video endpoints. The same trial,
 * subscription and daily caps as the text tools apply, so a visitor cannot burn
 * video provider credits through this route.
 */
async function resolveAccess(req: AuthRequest, tool: string) {
  const ip = resolveClientIp(req);
  const incomingGuestId = readGuestId(req);
  const guestId = req.userId || !incomingGuestId ? undefined : incomingGuestId;
  const access = await resolveAiAccess({
    userId: req.userId,
    ip,
    guestId,
    tool,
  });
  return { access, ip, guestId };
}

videoRouter.get('/status', (_req: Request, res: Response) => {
  res.json({
    available: isAiAvailable(),
    mock: isAiMock(),
    keyless: isAiKeyless(),
    videoModel: (process.env.VIDEO_MODEL || 'google/gemini-omni-1.2-flash').trim(),
  });
});

videoRouter.post('/scenario', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { language, fields, image } = scenarioSchema.parse(req.body);

    const { access, ip, guestId } = await resolveAccess(req, 'product-video');
    if (!access.allowed) {
      return res.status(access.status || 403).json({
        error: access.code === 'ai_daily_limit'
          ? 'The daily AI generation limit is reached. You can continue filling the details manually.'
          : access.code === 'subscription_required'
            ? 'Your free preview is used. Subscribe to keep using the tools.'
            : 'Sign in to get one extra free preview.',
        code: access.code,
      });
    }

    const result = await generateAdScenario({ language, fields, image });

    if (!result.mock) {
      await recordAiUsage({ userId: req.userId, ip, guestId, tool: 'product-video' });
    }

    // Parse the provider answer into the structured scenario the client uses
    // for the video job, the narration and the final composition.
    const scenario: VideoScenario = parseScenarioText(result.text, language);

    res.json({
      scenario,
      text: result.text,
      model: result.model,
      mock: result.mock,
      previewRemaining: access.previewRemaining,
      subscribed: access.subscribed,
    });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', code: 'ai_invalid_request', details: err.issues });
    }
    console.error('[Video] Scenario error:', err?.name || 'Error');
    res.status(500).json({ error: 'AI scenario generation failed', code: 'video_error' });
  }
});

videoRouter.post('/jobs', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body as { scenario?: unknown; imageUrl?: string };
    if (!body?.scenario || typeof body.scenario !== 'object') {
      return res.status(400).json({ error: 'A video scenario is required', code: 'video_invalid_request' });
    }
    const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl : '';

    const { access, ip, guestId } = await resolveAccess(req, 'product-video');
    if (!access.allowed) {
      return res.status(access.status || 403).json({
        error: access.code === 'subscription_required' ? 'Your free preview is used. Subscribe to keep generating videos.' : 'Sign in to generate videos.',
        code: access.code,
      });
    }

    const job = await createVideoJob({ scenario: body.scenario as VideoScenario, imageUrl });
    const record = getVideoJob(job.jobId);
    const ownerKey = req.userId || (!req.userId && guestId ? `guest:${guestId}` : '');
    if (record) record.ownerKey = ownerKey;
    // Poll the provider in the background so the client only polls our status.
    void waitForJobVideo(job.jobId, ownerKey).catch((error) => {
      console.error('[Video] Job polling failed:', error?.message || error);
    });
    res.status(202).json({ jobId: job.jobId, status: job.status, model: job.model });
  } catch (err: any) {
    console.error('[Video] Job error:', err?.name || 'Error', (err?.message || '').slice(0, 160));
    res.status(500).json({ error: 'Video generation failed', code: 'video_error' });
  }
});

videoRouter.get('/jobs/:jobId', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const jobId = String(req.params.jobId || '');
    const record = getVideoJob(jobId);
    if (!record) {
      return res.status(404).json({ error: 'Video job not found', code: 'video_job_not_found' });
    }
    const guestId = readGuestId(req);
    const ownerKey = req.userId || (!req.userId && guestId ? `guest:${guestId}` : '');
    if (record.ownerKey && record.ownerKey !== ownerKey) {
      return res.status(404).json({ error: 'Video job not found', code: 'video_job_not_found' });
    }
    res.json({ jobId, status: record.status, model: record.model, error: record.error });
  } catch (err: any) {
    console.error('[Video] Job status error:', err?.name || 'Error');
    res.status(500).json({ error: 'Video status failed', code: 'video_error' });
  }
});

videoRouter.get('/jobs/:jobId/content', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const jobId = String(req.params.jobId || '');
    const record = getVideoJob(jobId);
    if (!record) {
      return res.status(404).json({ error: 'Video job not found', code: 'video_job_not_found' });
    }
    const guestId = readGuestId(req);
    const ownerKey = req.userId || (!req.userId && guestId ? `guest:${guestId}` : '');
    if (record.ownerKey && record.ownerKey !== ownerKey) {
      return res.status(404).json({ error: 'Video job not found', code: 'video_job_not_found' });
    }
    const video = record.video;
    if (!video) {
      return res.status(409).json({ error: 'Video is not ready yet', code: 'video_not_ready' });
    }
    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Length', String(video.length));
    res.end(video);
  } catch (err: any) {
    console.error('[Video] Job content error:', err?.name || 'Error');
    res.status(500).json({ error: 'Video download failed', code: 'video_error' });
  }
});

videoRouter.post('/upload', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const body = req.body as { image?: string };
    if (!body?.image) {
      return res.status(400).json({ error: 'An image is required', code: 'ai_invalid_image' });
    }
    const saved = await saveUploadedImage(body.image);
    res.json(saved);
  } catch (err: any) {
    const msg = String(err?.message || '');
    if (msg === 'Unsupported image format' || msg === 'Empty image') {
      return res.status(400).json({ error: 'Unsupported image format', code: 'ai_invalid_image' });
    }
    if (msg === 'Image too large') {
      return res.status(413).json({ error: 'Image is too large (max 5MB)', code: 'image_too_large' });
    }
    console.error('[Video] Upload error:', err?.name || 'Error');
    res.status(500).json({ error: 'Image upload failed', code: 'video_error' });
  }
});

videoRouter.get('/media/:filename', async (req, res: Response) => {
  const filename = String(req.params.filename || '');
  if (!/^[a-zA-Z0-9._-]+$/.test(filename)) {
    return res.status(400).json({ error: 'Invalid file name' });
  }
  const filePath = path.join(UPLOAD_DIR, filename);
  if (!filePath.startsWith(UPLOAD_DIR)) {
    return res.status(400).json({ error: 'Invalid file name' });
  }
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'Not found', code: 'media_not_found' });
  }
  res.setHeader('Content-Type', 'image/jpeg');
  res.sendFile(filePath);
});

videoRouter.post('/speech', async (req, res: Response) => {
  try {
    const { text, voice } = speechSchema.parse(req.body);
    const audio = await synthesizeSpeech({ text, voice });
    res.json({ audio: audio.audioBase64, contentType: audio.contentType, durationSec: audio.durationSec });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', code: 'ai_invalid_request', details: err.issues });
    }
    console.error('[Video] Speech error:', err?.name || 'Error');
    res.status(500).json({ error: 'Speech synthesis failed', code: 'video_error' });
  }
});
