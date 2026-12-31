/**
 * Generate real WebP thumbnails for the site-factory template gallery.
 *
 *   node scripts/generate-thumbs.mjs            # skip files that already exist
 *   node scripts/generate-thumbs.mjs --force    # regenerate everything
 *   node scripts/generate-thumbs.mjs --slug store
 *
 * Serves the built static previews from dist/, opens every /templates/<slug>/
 * at 1280x800 with Playwright, waits for fonts/images, hides preview chrome,
 * then writes public/thumbs/<slug>.webp at 800px wide / quality 80.
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');
const PREVIEWS = join(DIST, 'templates');
const OUT = join(ROOT, 'public', 'thumbs');

const args = process.argv.slice(2);
const force = args.includes('--force');
const argValue = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : null;
};
const onlySlug = argValue('--slug');
const limit = Number(argValue('--limit') || 0);

if (!existsSync(PREVIEWS)) {
  console.error('No dist/templates found. Run `npm run build` first.');
  process.exit(1);
}
mkdirSync(OUT, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
};

const server = createServer((req, res) => {
  const url = new URL(req.url || '/', 'http://localhost');
  const requested = decodeURIComponent(url.pathname);
  let file = resolve(join(DIST, requested === '/' ? 'index.html' : requested));
  if (file !== DIST && !file.startsWith(DIST + sep)) {
    res.writeHead(403).end();
    return;
  }
  try {
    if (statSync(file).isDirectory()) file = join(file, 'index.html');
  } catch {
    res.writeHead(404).end();
    return;
  }
  if (!existsSync(file)) {
    res.writeHead(404).end();
    return;
  }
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

const slugs = readdirSync(PREVIEWS, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && existsSync(join(PREVIEWS, entry.name, 'index.html')))
  .map((entry) => entry.name)
  .filter((slug) => !onlySlug || slug === onlySlug)
  .slice(0, limit || undefined);

const HIDE_CHROME = `
  .preview-banner, .preview-watermark, .toast, .lightbox, .modal,
  .cookie-banner, [data-popup], .wa-float { display: none !important; }
  body.has-preview { padding-top: 0 !important; }
  body.has-preview .site-header { top: 0 !important; }
  html { scroll-behavior: auto !important; }
  *, *::before, *::after { animation: none !important; transition: none !important; }
`;

let browser;
const ok = [];
const skipped = [];
const failed = [];

try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();

  for (const slug of slugs) {
    const target = join(OUT, `${slug}.webp`);
    if (!force && existsSync(target)) {
      skipped.push(slug);
      continue;
    }
    try {
      await page.goto(`${base}/templates/${slug}/`, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.addStyleTag({ content: HIDE_CHROME });
      await Promise.race([
        page.evaluate(() => document.fonts.ready).catch(() => null),
        new Promise((done) => setTimeout(done, 4000)),
      ]);
      await Promise.race([
        page.evaluate(() =>
          Promise.all(
            Array.from(document.images)
              .filter((img) => !img.complete)
              .map((img) => new Promise((done) => {
                img.addEventListener('load', done, { once: true });
                img.addEventListener('error', done, { once: true });
              })),
          ),
        ).catch(() => null),
        new Promise((done) => setTimeout(done, 5000)),
      ]);
      if (slug === 'portale') {
        // Reduced motion skips the preloader; wait for the short fade-in/unlock.
        await page.waitForFunction(
          () => !document.documentElement.hasAttribute('data-locked'),
          null,
          { timeout: 15000 },
        ).catch(() => null);
      }
      if (slug === 'volta-haus') {
        await page.waitForFunction(
          () => document.querySelector('#veil')?.classList.contains('go'),
          null,
          { timeout: 30000 },
        ).catch(() => null);
        await page.waitForTimeout(800);
      }
      if (slug === 'lens-grid') {
        // The lattice fades in after its textures load; reduced motion does
        // not shorten the template's own damped intro.
        await page.waitForFunction(
          () => (window.__drawn?.().length || 0) > 0,
          null,
          { timeout: 15000 },
        ).catch(() => null);
        await page.waitForTimeout(1800);
      }
      if (slug === 'iris-perfume-turn') {
        // WebGL bottle + flower textures finish before the page leaves its wait state.
        await page.waitForFunction(
          () => !document.body.classList.contains('wait'),
          null,
          { timeout: 20000 },
        ).catch(() => null);
        await page.waitForTimeout(400);
      }
      if (slug === 'vell-lookbook') {
        await page.waitForFunction(
          () => document.getElementById('wait')?.classList.contains('gone'),
          null,
          { timeout: 15000 },
        ).catch(() => null);
        await page.waitForTimeout(200);
      }
      if (slug === 'book-archive') {
        await page.waitForFunction(
          () => document.getElementById('load')?.classList.contains('done'),
          null,
          { timeout: 30000 },
        ).catch(() => null);
        await page.waitForTimeout(300);
      }
      if (slug === 'savanna-coach-booking') {
        // Three.js scene and embedded textures initialize behind the loader.
        await page.waitForFunction(
          () => !document.getElementById('load') && document.body.classList.contains('ready'),
          null,
          { timeout: 30000 },
        ).catch(() => null);
        await page.waitForTimeout(400);
      }
      if (slug === 'freight-services-hero') {
        await page.waitForFunction(
          () => {
            const video = document.getElementById('clip');
            return !video || video.readyState >= 2;
          },
          null,
          { timeout: 15000 },
        ).catch(() => null);
        await page.waitForTimeout(200);
      }
      if (slug === 'cross-border') {
        await page.waitForFunction(
          () => {
            const hero = document.getElementById('hero');
            const hc = document.getElementById('hc');
            return !hero || (hero.classList.contains('loaded') && hc?.classList.contains('show'));
          },
          null,
          { timeout: 10000 },
        ).catch(() => null);
        await page.waitForTimeout(250);
      }
      await page.waitForTimeout(200);
      const png = await page.screenshot({ type: 'png' });
      const dataUrl = `data:image/png;base64,${png.toString('base64')}`;
      const webpBase64 = await page.evaluate(async (source) => {
        const image = new Image();
        image.src = source;
        await image.decode();
        const width = 800;
        const height = Math.round((image.naturalHeight / image.naturalWidth) * width);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(image, 0, 0, width, height);
        return canvas.toDataURL('image/webp', 0.8).split(',')[1];
      }, dataUrl);
      writeFileSync(target, Buffer.from(webpBase64, 'base64'));
      ok.push(slug);
      process.stdout.write(`✔ ${slug}\n`);
    } catch (error) {
      failed.push({ slug, message: String(error?.message || error).split('\n')[0] });
      process.stdout.write(`✖ ${slug}: ${failed[failed.length - 1].message}\n`);
    }
  }
  await context.close();
} catch (error) {
  console.error('Playwright could not start:', String(error?.message || error));
  console.error('If Chrome is unavailable, run `npx playwright install chromium` and retry.');
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  server.close();
}

console.log(`\nThumbnails: ${ok.length} generated, ${skipped.length} skipped, ${failed.length} failed.`);
if (failed.length) {
  console.log('Failed templates:');
  for (const item of failed) console.log(`  - ${item.slug}: ${item.message}`);
  process.exitCode = 1;
}
