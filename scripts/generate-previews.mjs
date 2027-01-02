#!/usr/bin/env node
/**
 * Generate animated scrolling previews for template gallery cards.
 *
 *   npm run previews                 # all templates (skip up-to-date)
 *   npm run previews:one -- store    # single template
 *   node scripts/generate-previews.mjs --slug store,agency --force
 *   node scripts/generate-previews.mjs --slug store --force
 *
 * Reads built static demos from dist/templates/, records a smooth auto-scroll
 * with Playwright (real wheel events so ScrollTrigger/Lenis/3D scenes animate),
 * then encodes MP4 + WebM + poster + full-page fallback with ffmpeg.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync, rmSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');
const PREVIEWS_SRC = join(DIST, 'templates');
const OUT_ROOT = join(ROOT, 'public', 'previews');
const MANIFEST_PATH = join(OUT_ROOT, 'manifest.json');

const args = process.argv.slice(2);
const force = args.includes('--force');
/**
 * Compact mode: shorter hero/scroll clip, MP4-only (H.264 plays everywhere),
 * no full-page screenshot pass. Used for the large CUI/generic template sets
 * so every card gets its own moving preview without a huge download.
 */
const compact = args.includes('--compact');
const argValue = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : null; };
// --slug accepts one or more comma-separated slugs: `--slug a,b` or a single one.
// --slugs-file reads one slug per line (for large batches).
const onlySlugs = (() => {
  const fromFile = argValue('--slugs-file');
  if (fromFile) {
    return readFileSync(fromFile, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  }
  let v = argValue('--slug');
  if (!v && !args[0]?.startsWith('-')) v = args[0];
  if (!v) return [];
  return v.split(',').map((s) => s.trim()).filter(Boolean);
})();
const limit = Number(argValue('--limit') || 0) || undefined;
const manifestOut = argValue('--manifest-out');
const shardArg = argValue('--shard');
const shard = shardArg && /^(\d+)\/(\d+)$/.test(shardArg) ? shardArg.split('/').map(Number) : null;

if (!existsSync(PREVIEWS_SRC)) {
  console.error('No dist/templates found. Run `npm run build` first.');
  process.exit(1);
}
mkdirSync(OUT_ROOT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2',
  '.woff': 'font/woff', '.ttf': 'font/ttf',
};

const server = createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const requested = decodeURIComponent(url.pathname);
  let file = resolve(join(DIST, requested === '/' ? 'index.html' : requested));
  if (file !== DIST && !file.startsWith(DIST + sep)) { res.writeHead(403).end(); return; }
  try { if (statSync(file).isDirectory()) file = join(file, 'index.html'); } catch { res.writeHead(404).end(); return; }
  if (!existsSync(file)) { res.writeHead(404).end(); return; }
  const info = statSync(file);
  const range = req.headers.range;
  if (range) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    let start = match && match[1] ? Number(match[1]) : 0;
    let end = match && match[2] ? Number(match[2]) : info.size - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= info.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end();
      return;
    }
    end = Math.min(end, info.size - 1);
    res.writeHead(206, {
      'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${info.size}`,
      'Content-Length': end - start + 1,
      'Cache-Control': 'no-store',
    });
    createReadStream(file, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, {
    'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Content-Length': info.size,
    'Cache-Control': 'no-store',
  });
  createReadStream(file).pipe(res);
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;

const allTemplateSlugs = readdirSync(PREVIEWS_SRC, { withFileTypes: true })
  .filter((e) => e.isDirectory() && existsSync(join(PREVIEWS_SRC, e.name, 'index.html')))
  .map((e) => e.name);

const slugs = allTemplateSlugs
  .filter((s) => !onlySlugs.length || onlySlugs.includes(s))
  .filter((_, i) => !shard || i % shard[1] === shard[0])
  .slice(0, limit);

if (onlySlugs.length) {
  const missing = onlySlugs.filter((s) => !allTemplateSlugs.includes(s));
  if (missing.length) {
    console.error(`Template(s) not found: ${missing.join(', ')}`);
    server.close();
    process.exit(1);
  }
}

const manifest = existsSync(MANIFEST_PATH) ? JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')) : {};
const nextManifest = { ...manifest };
/** Entries produced by this process; written to --manifest-out when set (parallel shards). */
const produced = {};

function hashTemplate(slug) {
  const html = readFileSync(join(PREVIEWS_SRC, slug, 'index.html'));
  return createHash('sha1').update(html).digest('hex').slice(0, 12);
}

function run(cmd, cmdArgs, label) {
  const r = spawnSync(cmd, cmdArgs, { encoding: 'utf8' });
  if (r.status !== 0) {
    const err = (r.stderr || r.stdout || '').trim().split('\n').slice(-4).join('\n');
    throw new Error(`${label} failed: ${err || cmd + ' exited ' + r.status}`);
  }
}

function fileSize(file) {
  try { return statSync(file).size; } catch { return 0; }
}
function fmtBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const HIDE_CSS = `
  .preview-banner, .preview-watermark, .demo-toolbar, .template-toolbar,
  .cookie-banner, .cookie-consent, [class*="cookie"], [id*="cookie"],
  [class*="consent"], [id*="consent"], .chat-widget, [class*="chat-widget"],
  [id*="crisp"], [class*="intercom"], [id*="intercom"], .wa-float, [data-popup],
  .toast, .modal-backdrop { display: none !important; visibility: hidden !important; }
  body.has-preview { padding-top: 0 !important; }
  body.has-preview .site-header { top: 0 !important; }
`;

async function preparePage(page) {
  await page.addStyleTag({ content: HIDE_CSS });
  // Bound the wait: a hanging font/image request must not stall the run.
  await Promise.race([
    page.evaluate(async () => {
      // wait for fonts
      if (document.fonts && document.fonts.ready) await document.fonts.ready.catch(() => {});
      // wait for images
      const imgs = Array.from(document.images || []);
      await Promise.all(imgs.map((img) => {
        if (img.complete) return;
        return new Promise((done) => { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); });
      }));
      // wait for videos to have a frame
      const vids = Array.from(document.querySelectorAll('video'));
      await Promise.all(vids.map((v) => {
        if (v.readyState >= 2) return;
        return new Promise((done) => { v.addEventListener('loadeddata', done, { once: true }); v.addEventListener('error', done, { once: true }); setTimeout(done, 1500); });
      }));
    }),
    new Promise((resolve) => setTimeout(resolve, compact ? 5500 : 8000)),
  ]);
  // extra time for intro animations / 3D scenes to settle
  await page.waitForTimeout(compact ? 1000 : 1500);
}

async function waitForIntro(page) {
  // Portale locks the page while its ~3 s intro plays. Wait for it to finish so
  // the preview starts on the finished hero instead of the preloader.
  await page.waitForFunction(
    () => !document.documentElement.hasAttribute('data-locked'),
    null,
    { timeout: 15000 },
  ).catch(() => {});
  await page.waitForTimeout(400);
}

async function waitForCanvas(page) {
  // For WebGL/3D templates: wait until a canvas exists and has non-zero size.
  await page.waitForFunction(() => {
    const canvases = Array.from(document.querySelectorAll('canvas'));
    if (canvases.length === 0) return true; // no canvas = nothing to wait for
    return canvases.some((c) => c.width > 0 && c.height > 0);
  }, { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(1000);
}

async function waitForTemplateReady(page, slug) {
  if (slug === 'portale') await waitForIntro(page);
  if (slug === 'volta-haus') await page.waitForFunction(() => document.querySelector('#veil')?.classList.contains('go'), null, { timeout: 30000 }).catch(() => {});
  if (is3d(slug)) await waitForCanvas(page);
  if (slug === 'iris-perfume-turn') {
    await page.waitForFunction(() => !document.body.classList.contains('wait'), null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(400);
  }
  if (slug === 'vell-lookbook') {
    await page.waitForFunction(() => document.getElementById('wait')?.classList.contains('gone'), null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
  }
  if (slug === 'book-archive') {
    await page.waitForFunction(() => document.getElementById('load')?.classList.contains('done'), null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
  if (slug === 'savanna-coach-booking') {
    await page.waitForFunction(() => !document.getElementById('load') && document.body.classList.contains('ready'), null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(500);
  }
  if (slug === 'freight-services-hero') {
    await page.waitForFunction(() => {
      const video = document.getElementById('clip');
      return !video || video.readyState >= 2;
    }, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(300);
  }
  if (slug === 'cross-border') {
    await page.waitForFunction(() => {
      const hero = document.getElementById('hero');
      const hc = document.getElementById('hc');
      return !hero || (hero.classList.contains('loaded') && hc?.classList.contains('show'));
    }, null, { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(300);
  }
}

async function autoScroll(page) {
  // Real mouse wheel events so scroll-driven libs (GSAP ScrollTrigger, Lenis,
  // Locomotive, Three.js scenes) react naturally.
  await page.mouse.move(720, 450);
  const metrics = async () => page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const height = Math.max(doc.scrollHeight, body ? body.scrollHeight : 0, doc.offsetHeight);
    return { top: window.scrollY || 0, height, view: window.innerHeight || 900 };
  });

  let { height, view } = await metrics();
  const maxScroll = () => Math.max(0, height - view);
  if (maxScroll() < 80) {
    await page.waitForTimeout(compact ? 2600 : 1200);
    return { durationMs: compact ? 2600 : 1200 };
  }

  if (compact) {
    // Short loop: pause on the hero so its own entrance/loop animation shows,
    // then glide through the first section to reveal scroll-triggered motion.
    const totalDistance = Math.min(maxScroll(), 1500);
    const pauseTop = 900;
    const durationMs = 4200;
    const pauseBottom = 600;
    const totalMs = pauseTop + durationMs + pauseBottom;
    const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    await page.waitForTimeout(pauseTop);
    let lastY = 0;
    const start = Date.now();
    while (true) {
      const elapsed = Date.now() - start;
      if (elapsed >= durationMs) break;
      const p = Math.min(1, Math.max(0, elapsed / durationMs));
      const target = Math.round(easeInOut(p) * totalDistance);
      const delta = target - lastY;
      if (Math.abs(delta) > 0) {
        const steps = Math.max(1, Math.ceil(Math.abs(delta) / 36));
        const step = delta / steps;
        for (let i = 0; i < steps; i++) {
          await page.mouse.wheel(0, step);
          await page.waitForTimeout(16);
        }
        lastY = target;
      } else {
        await page.waitForTimeout(16);
      }
    }
    const remaining = totalDistance - (await page.evaluate(() => window.scrollY || 0));
    if (remaining > 2) {
      const steps = Math.max(1, Math.ceil(remaining / 60));
      for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, remaining / steps); await page.waitForTimeout(16); }
    }
    await page.waitForTimeout(pauseBottom);
    return { durationMs: totalMs };
  }

  const totalDistance = maxScroll();
  const durationMs = Math.max(8000, Math.min(14000, Math.round((totalDistance / 900) * 3500)));
  const start = Date.now();
  const pauseTop = 1000;
  const pauseBottom = 1000;
  const totalMs = pauseTop + durationMs + pauseBottom;

  // pause at top
  await page.waitForTimeout(pauseTop);

  const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  let lastY = 0;
  while (true) {
    const elapsed = Date.now() - start - pauseTop;
    if (elapsed >= durationMs) break;
    const p = Math.min(1, Math.max(0, elapsed / durationMs));
    ({ height, view } = await metrics());
    const target = Math.round(easeInOut(p) * maxScroll());
    const delta = target - lastY;
    if (Math.abs(delta) > 0) {
      // wheel in small chunks for smoother trigger updates
      const steps = Math.max(1, Math.ceil(Math.abs(delta) / 40));
      const step = delta / steps;
      for (let i = 0; i < steps; i++) {
        await page.mouse.wheel(0, step);
        await page.waitForTimeout(16);
      }
      lastY = target;
    } else {
      await page.waitForTimeout(16);
    }
  }
  // ensure bottom reached
  ({ height, view } = await metrics());
  const remaining = maxScroll() - (await page.evaluate(() => window.scrollY || 0));
  if (remaining > 2) {
    const steps = Math.max(1, Math.ceil(remaining / 60));
    for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, remaining / steps); await page.waitForTimeout(16); }
  }
  await page.waitForTimeout(pauseBottom);
  return { durationMs: totalMs };
}

async function captureFullPage(page, outPath) {
  const pngPath = outPath.replace(/\.webp$/, '.tmp.png');
  await page.evaluate(() => window.scrollTo(0, 0)).catch(() => {});
  await page.waitForTimeout(200);
  await Promise.race([
    page.screenshot({ path: pngPath, fullPage: true }),
    new Promise((_, reject) => setTimeout(() => reject(new Error('full page screenshot timeout')), 30000)),
  ]);
  run('ffmpeg', ['-y', '-i', pngPath, '-vf', 'scale=960:-1', '-quality', '82', outPath], 'ffmpeg fullpage webp');
  try { rmSync(pngPath); } catch {}
}

async function capturePoster(videoPath, outPath, slug) {
  // Grab a frame after the intro settle/pause (recording starts before settle;
  // frame 0 can be black for 3D/canvas templates). 2s is safely inside the top
  // pause but after initial render. Templates that load textures/CDN modules
  // after navigation need a slightly later frame.
  const at = compact ? '1.2' : (slug === 'lens-grid' ? '5' : '2');
  run('ffmpeg', ['-y', '-ss', at, '-i', videoPath, '-frames:v', '1', '-vf', 'scale=960:-1', '-quality', '82', outPath], 'ffmpeg poster');
}

function probeDuration(file) {
  try {
    const out = execFileSync('ffprobe', [
      '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file,
    ], { encoding: 'utf8' }).trim();
    const n = Number(out);
    return Number.isFinite(n) ? n : 0;
  } catch {
    return 0;
  }
}

function encodeMp4(input, output, trimStart = 0) {
  run('ffmpeg', [
    '-y',
    '-i', input,
    // Output-side seek: input-side seek on variable-frame-rate WebM can land
    // on keyframes and leave the loading seconds in place.
    ...(trimStart > 0 ? ['-ss', trimStart.toFixed(2)] : []),
    '-an',
    '-c:v', 'libx264', '-preset', compact ? 'fast' : 'slow', '-crf', compact ? '34' : '32',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    `-vf`, compact
      ? 'scale=720:450:force_original_aspect_ratio=decrease,pad=720:450:(ow-iw)/2:(oh-ih)/2,fps=30'
      : 'scale=960:600:force_original_aspect_ratio=decrease,pad=960:600:(ow-iw)/2:(oh-ih)/2,fps=24',
    output,
  ], 'ffmpeg mp4');
}

function encodeWebm(input, output) {
  run('ffmpeg', [
    '-y', '-i', input,
    '-an',
    '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40',
    '-vf', 'scale=960:600:force_original_aspect_ratio=decrease,pad=960:600:(ow-iw)/2:(oh-ih)/2,fps=24',
    output,
  ], 'ffmpeg webm');
}

const is3d = (slug) => /3d|orbit|diorama|globe|neural|aos-/.test(slug) || ['ascend', 'nova', 'mercury', 'voltrix', 'aeris', 'prism', 'portale', 'slhtte', 'oat-ember', 'vestra', 'harlow-barbershop', 'copperline-gym', 'krung-travel', 'aero-drift-sneaker', 'lumen-wick-candle', 'maison-verrel-rail', 'perle-dress-rail', 'virtualfit-tryon', 'velia-creative-ai', 'rovin-chrome-footer', 'harborlux-summit', 'cave-ostara-cheese', 'maison-levain-bakery', 'halden-peaks-alpine', 'ember-bun-burger', 'seoul-street-menu', 'ember-wick-scents', 'haven-smart-home', 'kerbside-streetwear', 'aperture-row-camera', 'orvel-fragrance-store', 'bloom-ai-hero', 'nexova-404-planet', 'n07-parka-3d-dashboard', 'atelia-spatial-closet', 'volta-haus', 'fivefold', 'lens-grid', 'iris-perfume-turn', 'book-archive', 'savanna-coach-booking', 'lumea-rose'].includes(slug);

const rows = [];
let browser;
try {
  // Use system Chrome like generate-thumbs.mjs does; GPU flags help 3D templates.
  browser = await chromium.launch({
    channel: 'chrome',
    args: [
      '--ignore-gpu-blocklist',
      '--enable-webgl',
      '--enable-gpu-rasterization',
      '--use-gl=angle',
      '--use-angle=default',
      '--disable-background-timer-throttling',
    ],
  });

  for (const slug of slugs) {
    const outDir = join(OUT_ROOT, slug);
    const mp4 = join(outDir, 'preview.mp4');
    const webm = join(outDir, 'preview.webm');
    const poster = join(outDir, 'poster.webp');
    const full = join(outDir, 'fullpage.webp');
    const hash = hashTemplate(slug);

    const entry = manifest[slug];
    const complete = compact
      ? entry?.hash === hash && entry?.compact === true && existsSync(mp4) && existsSync(poster)
      : entry?.hash === hash && existsSync(mp4) && existsSync(webm) && existsSync(poster) && existsSync(full);
    if (!force && complete) {
      rows.push({ slug, status: 'skipped (up-to-date)', duration: entry.duration || '-', mp4: fmtBytes(fileSize(mp4)), webm: existsSync(webm) ? fmtBytes(fileSize(webm)) : '-' });
      continue;
    }

    mkdirSync(outDir, { recursive: true });
    const tmp = join(tmpdir(), `aos-preview-${slug}-${Date.now()}`);
    mkdirSync(tmp, { recursive: true });

    let context;
    try {
      // Phase 1: full-page fallback. Captured in a separate context
      // (without recordVideo) because a fullPage screenshot hangs
      // while a video is being recorded. Compact previews skip this pass:
      // they always ship an MP4 and fall back to the poster if it fails.
      if (!compact) {
        const fullContext = await browser.newContext({
          viewport: { width: 1440, height: 900 },
          reducedMotion: 'no-preference',
        });
        const fullPage = await fullContext.newPage();
        fullPage.setDefaultTimeout(20000);
        await fullPage.goto(`${base}/templates/${slug}/`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
        await fullPage.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
        await fullPage.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
        await preparePage(fullPage);
        await waitForTemplateReady(fullPage, slug);
        try {
          await captureFullPage(fullPage, full);
        } catch (e) {
          console.log(`.. ${slug}: fullpage skipped (${String(e?.message || e).slice(0, 80)})`);
          try {
            const tmpPng = full.replace(/\.webp$/, '.tmp.png');
            await fullPage.screenshot({ path: tmpPng, fullPage: false });
            run('ffmpeg', ['-y', '-i', tmpPng, '-vf', 'scale=960:-1', '-quality', '82', full], 'ffmpeg viewport webp');
            try { rmSync(tmpPng); } catch {}
          } catch {}
        }
        await fullPage.close();
        await fullContext.close();
      }

      console.log(`.. ${slug}: recording scroll`);
      // record scroll
      context = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        deviceScaleFactor: 1,
        reducedMotion: 'no-preference',
        recordVideo: { dir: tmp, size: { width: 960, height: 600 } },
      });
      const page = await context.newPage();
      page.setDefaultTimeout(20000);
      await page.goto(`${base}/templates/${slug}/`, { waitUntil: 'domcontentloaded', timeout: 30000 }).catch(() => {});
      await page.waitForLoadState('load', { timeout: 15000 }).catch(() => {});
      await page.waitForLoadState('networkidle', { timeout: compact ? 1200 : 5000 }).catch(() => {});
      await preparePage(page);
      await waitForTemplateReady(page, slug);

      // Compact previews grab the poster straight from the settled live page
      // (fixed frame offsets can land on a loader or on seconds of idle load
      // time). The clip is trimmed from the END of the recording afterwards:
      // Playwright screen videos are variable-frame-rate, so wall-clock trim
      // offsets can overshoot and cut a preview down to a fraction of a second.
      if (compact) {
        const shotPng = join(tmp, 'poster.png');
        try {
          await page.screenshot({ path: shotPng, fullPage: false });
          run('ffmpeg', ['-y', '-i', shotPng, '-vf', 'scale=720:-1', '-quality', '80', poster], 'ffmpeg poster');
        } catch { /* capturePoster below retries from the video */ }
      }

      const { durationMs } = await autoScroll(page);


      const video = page.video();
      await page.close();
      await context.close();
      context = null;

      const recorded = await video.path();
      // Compact clips keep the settled pre-scroll beat + full scroll pass at
      // the tail of the recording, measured against the real media duration.
      const recordedDuration = compact ? probeDuration(recorded) : 0;
      const keepSeconds = durationMs / 1000 + 1.2;
      const trimStart = compact ? Math.max(0, recordedDuration - keepSeconds) : 0;
      // encode outputs
      encodeMp4(recorded, mp4, trimStart);
      if (!compact) encodeWebm(recorded, webm);
      if (!compact || !existsSync(poster)) capturePoster(mp4, poster, slug);

      try { rmSync(recorded, { force: true }); } catch {}
      try { rmSync(tmp, { recursive: true, force: true }); } catch {}

      const finalDuration = compact ? probeDuration(mp4) || durationMs / 1000 : durationMs / 1000;
      const manifestEntry = compact
        ? { hash, duration: `${finalDuration.toFixed(1)}s`, updatedAt: new Date().toISOString(), compact: true, webm: false, fullpage: false }
        : { hash, duration: `${finalDuration.toFixed(1)}s`, updatedAt: new Date().toISOString() };
      nextManifest[slug] = manifestEntry;
      produced[slug] = manifestEntry;
      if (!manifestOut) writeFileSync(MANIFEST_PATH, JSON.stringify(nextManifest, null, 2) + '\n');

      rows.push({ slug, status: 'ok', duration: manifestEntry.duration, mp4: fmtBytes(fileSize(mp4)), webm: compact ? '-' : fmtBytes(fileSize(webm)) });
      process.stdout.write(`ok  ${slug} (${manifestEntry.duration}, mp4 ${rows[rows.length - 1].mp4}, webm ${rows[rows.length - 1].webm})\n`);
    } catch (error) {
      if (context) await context.close().catch(() => {});
      try { rmSync(tmp, { recursive: true, force: true }); } catch {}
      const message = String(error?.message || error).split('\n')[0].slice(0, 160);
      rows.push({ slug, status: `FAIL: ${message}`, duration: '-', mp4: '-', webm: '-' });
      process.stdout.write(`ERR ${slug}: ${message}\n`);
    }
  }
} finally {
  if (browser) await browser.close().catch(() => {});
  server.close();
}

if (manifestOut) {
  const existingOut = existsSync(manifestOut) ? JSON.parse(readFileSync(manifestOut, 'utf8')) : {};
  writeFileSync(manifestOut, JSON.stringify({ ...existingOut, ...produced }, null, 2) + '\n');
}

console.log('\nPreview summary');
console.log('slug'.padEnd(34), 'status'.padEnd(18), 'duration'.padEnd(10), 'mp4'.padEnd(10), 'webm');
console.log('-'.repeat(90));
for (const r of rows) console.log(String(r.slug).padEnd(34), String(r.status).padEnd(18), String(r.duration).padEnd(10), String(r.mp4).padEnd(10), String(r.webm));

const failed = rows.filter((r) => String(r.status).startsWith('FAIL'));
if (failed.length) process.exitCode = 1;
