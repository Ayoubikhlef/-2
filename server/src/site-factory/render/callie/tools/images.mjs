#!/usr/bin/env node
/**
 * Template image build: `npm run images` (copy this file to <template>/tools/images.mjs).
 * Canonical version of the script Photon started and Unfold, Space and others copied; kept in
 * the upgrade project's tools/template/ so fixes land in one place.
 *
 * For every JPG/PNG a page shows in an <img> (or as a background, see --css):
 *   1. writes an .avif next to it (`--force` rebuilds them all). An AVIF is rebuilt when it is
 *      missing or its original changed: tools/.images-cache.json keeps a hash of each original
 *      (commit it with the template); without an entry the AVIF must be newer than the original. Small graphics step the quality down (55, 45, 35) until the AVIF is smaller than
 *      the original; if none is, no AVIF is written and the <img> stays a plain <img>;
 *   2. wraps the <img> in <picture> with an AVIF <source> (the <img> keeps the JPG/PNG for browsers
 *      without AVIF), or fixes the source of an existing <picture>;
 *   3. sets width/height to the image's real size. Authored sizes with the right aspect ratio are
 *      kept (display sizes such as 50x50 avatars); an authored width alone gets its height.
 * Links to a big image (lightboxes) get data-pswp-width/height, which PhotoSwipe needs to open
 * without measuring first. `--css css/style.css` (repeatable) also turns
 * `background-image: url(../images/x.jpg)` in that stylesheet into image-set() with AVIF first; inline
 * `style="background-image: url('images/x.jpg')"` on pages is converted on every run, with or without --css.
 * Backgrounds already in image-set() (stylesheets and inline styles) are checked like <img>s: a
 * replaced JPG/PNG gets a new AVIF, and an image-set() whose AVIF a run does not write (not smaller)
 * goes back to a plain url().
 *
 * Before that, a fallback JPG/PNG over 500 KB (`--max-kb`) is re-encoded: JPEGs at quality 82
 * (`--quality`), progressive, max 2560 px wide, metadata stripped; PNGs keep their name and are
 * recompressed losslessly (or as a visually lossless palette). See step 0.
 *
 * Idempotent: a second run changes nothing (`--check` exits 1 if a run would change a page or an
 * AVIF, and writes nothing; an image skipped as "AVIF not smaller" is up to date). Photon's first
 * version rebuilt every inline <picture> (inside <a> or <p>) as a multi-line block on each run; inline ones now stay on one line and block ones keep their indent.
 *
 * loading="lazy" is added below a conservative fold (see lazyBelowFold; --no-lazy skips it); fetchpriority="high"
 * on the LCP image stays a hand edit.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const HELP = `Usage: node tools/images.mjs [--css <file>]... [--css-base <dir>] [--exclude <regex>]... [--keep-large <regex>]... [--check] [--force] [--max-kb <n>] [--quality <n>]

Builds an AVIF next to every JPG/PNG the pages show (<img>, inline and --css backgrounds), wraps
<img>s in <picture>, sets width/height, and turns background url()s into image-set().
An AVIF is rebuilt when it is missing or its original changed (hash in tools/.images-cache.json,
else mtime). A fallback JPG/PNG over --max-kb is re-encoded first.

  --css <file>    stylesheet whose background-image url()s become image-set() (repeatable)
                  Inline style="background(-image): url(...)" on pages is ALWAYS converted:
                  no --css is needed for it (Anime passed a dummy --css)
  --inline-only   convert pages only (<img> and inline styles), even when --css is given
  --built-css     allow --css on a .css file a Sass entry builds (normally refused: the next
                  Sass build would overwrite the edit; point --css at the Sass partials instead)
  --check         write nothing; list missing/stale AVIFs, fallbacks and pages a run would
                  change, AVIFs a <source> names that do not exist, and image-set() type()s that do
                  not match the file extension; exit 1 if there are any
  --force         rebuild every AVIF
  --png-photos    turn opaque photographic PNGs (no alpha, high entropy, JPEG at most half the size)
                  into JPEG fallbacks and rewrite every reference (pages, CSS/Sass, JS); --check
                  lists the candidates either way (Montana: 21 PNG photos, 18.3 MB -> 1.8 MB)
  --no-lazy       do not add loading="lazy" to <img>s below the fold (default: everything from the third
                  <section> under the header, or after the third <img>, gets it unless it has loading/fetchpriority)
  --max-kb <n>    re-encode fallbacks over n KB (default 500)
  --quality <n>   JPEG quality for re-encoded fallbacks (default 82)
  -h, --help      this text`;
if (process.argv.includes('--help') || process.argv.includes('-h')) { console.log(HELP); process.exit(0); }

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const NO_LAZY = args.includes('--no-lazy');
/* --matte '<regex>=<#hex>' (repeatable): a transparent PNG matching the regex gets a JPEG fallback flattened on that
 * colour (x.jpg, or x-matte.jpg when x.jpg exists; every reference rewritten) and keeps an AVIF WITH alpha built from the
 * PNG first. Only for cut-outs on a solid ground of that colour — browsers without AVIF see the matte. */
const MATTE = args.flatMap((a, i) => (a === '--matte' && args[i + 1] ? [args[i + 1]] : [])).map((v) => {
  const at = v.lastIndexOf('='); if (at < 1 || !/^#?[0-9a-f]{3}(?:[0-9a-f]{3})?$/i.test(v.slice(at + 1))) { console.error(`--matte needs <regex>=<#hex>, got ${v}`); process.exit(2); }
  return { re: new RegExp(v.slice(0, at), 'i'), colour: v.slice(at + 1).replace(/^#?/, '#') };
});
const FORCE = args.includes('--force'), CHECK = args.includes('--check'), PNG_PHOTOS = args.includes('--png-photos');
const CSS_FILES = args.includes('--inline-only') ? [] : args.flatMap((a, i) => (a === '--css' && args[i + 1] ? [args[i + 1]] : []));
/* url()s in a Sass file resolve against the stylesheet it compiles to, not the Sass file: a partial in
 * assets/scss/partials/ writes url('../img/x.jpg') for assets/css/style.css. Default for .scss/.sass: the
 * `css` folder beside the nearest scss/sass folder; --css-base <dir> overrides it. */
const CSS_BASE = (() => { const i = args.indexOf('--css-base'); return i >= 0 && args[i + 1] ? args[i + 1].replace(/\/+$/, '') : null; })();
function cssBase(rel) {
  if (!/\.s[ac]ss$/i.test(rel)) return path.posix.dirname(rel);
  if (CSS_BASE) return CSS_BASE;
  const parts = rel.split('/'); const i = parts.map(x => x.toLowerCase()).lastIndexOf('scss') >= 0 ? parts.map(x => x.toLowerCase()).lastIndexOf('scss') : parts.map(x => x.toLowerCase()).lastIndexOf('sass');
  return i >= 0 ? [...parts.slice(0, i), 'css'].join('/') : path.posix.dirname(rel);
}
/* A --css .css file that a Sass entry builds (same-stem non-partial .scss/.sass, or a package.json script that
 * compiles Sass into it) is build output: editing it is lost on the next `npm run css` (Photo Gallery). */
function sassBuilds(rel) {
  if (!/\.css$/i.test(rel)) return null;
  const stem = path.posix.basename(rel).replace(/(\.min)?\.css$/i, '');
  const walk = (dir, out = []) => {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      if (/^(\.git|node_modules|vendor|\.sass-cache)$/.test(e.name)) continue;
      const r = dir ? `${dir}/${e.name}` : e.name;
      if (e.isDirectory()) walk(r, out); else if (/\.s[ac]ss$/i.test(e.name)) out.push(r);
    }
    return out;
  };
  const sass = walk('');
  // package.json scripts first: they say which CSS each Sass entry writes. Cryptocurrency's "css" script compiled
  // scss/bootstrap.scss and then MINIFIED css/style.css with esbuild; the old whole-script match called style.css
  // "built from bootstrap.scss" and refused it.
  let scripted = null;
  try {
    const scripts = Object.values(JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).scripts || {});
    scripted = new Map();
    for (const cmd of scripts.flatMap((c) => String(c).split(/&&|\|\||;|\|/))) {
      const w = cmd.trim().split(/\s+/);
      const at = w.findIndex((x) => /(^|\/)sass$/.test(x)); if (at < 0) continue;
      const pos = w.slice(at + 1).filter((x) => !x.startsWith('-'));
      for (const x of pos) if (x.includes(':') && /\.s[ac]ss:/i.test(x)) { const [i, o] = x.split(':'); scripted.set(path.posix.normalize(o), i); }
      if (pos.length >= 2 && /\.s[ac]ss$/i.test(pos[0]) && /\.css$/i.test(pos[1])) scripted.set(path.posix.normalize(pos[1]), pos[0]);
    }
  } catch { /* no package.json */ }
  const norm = path.posix.normalize(rel);
  if (scripted && scripted.has(norm)) return scripted.get(norm);
  // a min.css next to a scripted output (style.min.css minified from a Sass-built style.css) is build output too
  if (scripted && scripted.has(norm.replace(/\.min\.css$/i, '.css'))) return scripted.get(norm.replace(/\.min\.css$/i, '.css'));
  // no Sass script names this file: fall back to a same-stem entry only when no script maps any output
  // (a hand-run `sass scss/style.scss css/style.css` layout without package.json scripts)
  if (scripted && scripted.size) return null;
  const entry = sass.find((f) => !path.posix.basename(f).startsWith('_') && path.posix.basename(f).replace(/\.s[ac]ss$/i, '') === stem);
  if (entry) return entry;
  return null;
}
if (!args.includes('--built-css')) {
  for (const rel of CSS_FILES) {
    const entry = sassBuilds(rel);
    if (!entry) continue;
    console.error(`--css ${rel}: built from ${entry} — the next Sass build overwrites this edit. Pass the Sass partials that hold the background url()s instead (grep -l "url(.*\\.\\(jpe\\?g\\|png\\)" on the Sass folder), or --built-css to edit the output anyway.`);
    process.exit(2);
  }
}
function flag(name, def) {
  const i = args.indexOf(name);
  if (i < 0) return def;
  const n = Number(args[i + 1]);
  if (!(n > 0)) { console.error(`${name} needs a positive number`); process.exit(2); }
  return n;
}
const QUALITIES = [{ quality: 55, effort: 6 }, { quality: 45, effort: 9 }, { quality: 35, effort: 9 }];

const pages = fs.readdirSync(ROOT).filter((f) => /\.html?$/i.test(f));
const sizes = new Map();
const kb = (f) => Math.round(fs.statSync(f).size / 1024);
/* bg_1.jpg and bg_1.png side by side both used to write bg_1.avif (Pizza): whichever ran last won, so one <picture>
 * showed the other photo. A PNG with a same-stem JPEG sibling on disk gets bg_1-png.avif instead. `dir` resolves a
 * stylesheet-relative url() (default: the url is root-relative, as on pages). */
const SAME_STEM_PNG = new Set();
{
  const walk = (dir) => {
    let ents; try { ents = fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }); } catch { return; }
    const names = new Set(ents.filter((e) => e.isFile()).map((e) => e.name));
    for (const e of ents) {
      if (e.isDirectory()) { if (!/^(\.git|node_modules|vendor|kit|\.sass-cache|tools)$/.test(e.name)) walk(dir ? `${dir}/${e.name}` : e.name); continue; }
      if (!/\.png$/i.test(e.name)) continue;
      const stem = e.name.replace(/\.png$/i, '');
      if (['.jpg', '.jpeg', '.JPG', '.JPEG'].some((x) => names.has(stem + x))) SAME_STEM_PNG.add(path.posix.normalize(dir ? `${dir}/${e.name}` : e.name));
    }
  };
  walk('');
}
function avifOf(rel, dir = '.') {
  if (/\.png$/i.test(rel) && SAME_STEM_PNG.has(path.posix.normalize(path.posix.join(dir, rel.split(/[?#]/)[0])))) return rel.replace(/\.png$/i, '-png.avif');
  return rel.replace(/\.(jpe?g|png)$/i, '.avif');
}
// `planned`: under --check, whether an AVIF a run would write (true) or delete (false) will exist,
// so the markup steps judge the tree a run would leave.
const planned = new Map();
const hasAvif = (rel) => (planned.has(rel) ? planned.get(rel) : fs.existsSync(path.join(ROOT, avifOf(rel))));
// --exclude <regex> (repeatable): tiny UI graphics (arrows, patterns, icons) stay as they are: no AVIF, no <picture>.
const EXCLUDE = args.flatMap((a, i) => (a === '--exclude' && args[i + 1] ? [new RegExp(args[i + 1], 'i')] : []));
const isLocalRaster = (src) => src && !/^([a-z]+:|\/\/)/i.test(src) && /\.(jpe?g|png)$/i.test(src) && !EXCLUDE.some((re) => re.test(src));
const attr = (tag, name) => (new RegExp(`\\s${name}="([^"]*)"`).exec(tag) || [])[1];
function setAttr(tag, name, value) {
  const re = new RegExp(`\\s${name}="[^"]*"`);
  if (re.test(tag)) return tag.replace(re, ` ${name}="${value}"`);
  return tag.replace(/\s*\/?>$/, ` ${name}="${value}">`);
}
async function sizeOf(rel) {
  if (!sizes.has(rel)) { const m = await sharp(path.join(ROOT, rel)).metadata(); sizes.set(rel, { w: m.width, h: m.height }); }
  return sizes.get(rel);
}

// tools/.images-cache.json: { "img/x.jpg": { "src": <hash of the original>, "avif": <AVIF written> } }.
// A replaced original (even one with an older mtime) no longer matches its hash, so its AVIF is
// rebuilt; "avif": false records an original whose AVIF was not smaller, so it is not re-encoded.
const CACHE_FILE = path.join(ROOT, 'tools', '.images-cache.json');
let cache = {};
try { cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8')); } catch { /* none yet */ }
const cacheBefore = JSON.stringify(cache);
// The cache as it was before this run: an original whose hash changed and whose pixels grew was replaced (a
// higher-res copy or a re-cut). Its <img> keeps the display size the page had (w/h recorded per entry).
const prevCache = JSON.parse(cacheBefore);
const hashOf = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 20);
/* Why the AVIF of `rel` must be (re)built, or null when it is up to date. */
function staleReason(rel) {
  const src = path.join(ROOT, rel), out = path.join(ROOT, avifOf(rel));
  const entry = cache[rel], hash = hashOf(rel), exists = fs.existsSync(out);
  // --matte: the AVIF carries the PNG's alpha; rebuilding it from the flattened JPEG would lose it (--force too).
  if (entry && entry.matte && exists && entry.src === hash) return null;
  // An AVIF built from a big original and kept when the fallback was re-encoded can end up LARGER than that small
  // JPEG (Kayelux): rebuild it from the fallback, or drop it when no AVIF is smaller.
  if (exists && fs.statSync(out).size >= fs.statSync(src).size) return 'AVIF larger than its fallback';
  // bg_1.avif shared by bg_1.jpg and bg_1.png before they got distinct names: rebuild the JPEG's once.
  if (exists && !entry && /\.jpe?g$/i.test(rel) && SAME_STEM_PNG.has(rel.replace(/\.jpe?g$/i, '.png'))) return 'a same-stem PNG wrote this AVIF name before';
  if (entry) {
    if (entry.src !== hash) return exists ? 'original changed since its AVIF was built' : 'AVIF missing';
    if (exists || entry.avif === false) return null;
    return 'AVIF missing';
  }
  if (!exists) return 'AVIF missing';
  return fs.statSync(out).mtimeMs >= fs.statSync(src).mtimeMs ? null : 'AVIF older than the original';
}
const remember = (rel, avif) => { cache[rel] = { src: hashOf(rel), avif }; };

const built = new Set();
const missingSources = new Set();
let wouldWrite = 0, avifWritten = 0, avifDeleted = 0;
async function variant(rel) {
  if (built.has(rel)) return;
  built.add(rel);
  const src = path.join(ROOT, rel);
  if (!fs.existsSync(src)) return;
  const out = path.join(ROOT, avifOf(rel));
  const reason = FORCE && !(cache[rel] && cache[rel].matte && fs.existsSync(out)) ? 'forced' : staleReason(rel);
  if (!reason) { if (!cache[rel]) remember(rel, fs.existsSync(out)); return; }
  let buf = null;
  for (const opts of QUALITIES) { buf = await sharp(src).avif(opts).toBuffer(); if (buf.length < fs.statSync(src).size) break; }
  const smaller = buf.length < fs.statSync(src).size;
  if (CHECK) {
    // A missing AVIF is up to date when a run would skip it too ("not smaller"): encoded in memory,
    // nothing written. Alime's --check exited 1 on an up-to-date tree before this.
    if (!smaller && !fs.existsSync(out)) return;
    wouldWrite++;
    planned.set(rel, smaller);
    console.log(`  ${rel}: ${smaller ? reason : 'stale AVIF not smaller than the original (a run deletes it)'}`);
    return;
  }
  if (!smaller) {
    if (fs.existsSync(out)) { fs.unlinkSync(out); avifDeleted++; }
    remember(rel, false);
    console.log(`  ${rel}: AVIF not smaller than the original (${kb(src)} KB), skipped`);
    return;
  }
  fs.writeFileSync(out, buf); avifWritten++;
  remember(rel, true);
  console.log(`  ${rel}: avif ${Math.round(buf.length / 1024)} KB (original ${kb(src)} KB)`);
}
// The image-set() this script writes; m[1] is the AVIF url, m[2] the JPG/PNG url.
const IMAGE_SET = /image-set\(\s*url\(['"]?([^'")]+\.avif)['"]?\)\s*type\(['"]image\/avif['"]\)\s*,\s*url\(['"]?([^'")]+\.(?:jpe?g|png))['"]?\)\s*type\(['"]image\/(?:jpeg|png)['"]\)\s*\)/gi;
const ownImageSet = (avif, url, dir = '.') => isLocalRaster(url) && avif === avifOf(url, dir);
// An image-set() this script wrote for an image now --exclude'd: its AVIF may be gone (stale line, Favison).
const excludedImageSet = (avif, url, dir = '.') => !isLocalRaster(url) && avif === avifOf(url, dir) && !/^([a-z]+:|\/\/)/i.test(url) && EXCLUDE.some((re) => re.test(url));
/* The selector of the rule a declaration at `offset` sits in (Sass nesting: the innermost block's selector). */
function selectorAt(src, offset) {
  let depth = 0;
  for (let i = offset - 1; i >= 0; i--) {
    const c = src[i];
    if (c === '}') depth++;
    else if (c === '{') { if (depth === 0) { const start = Math.max(src.lastIndexOf('}', i - 1), src.lastIndexOf(';', i - 1), src.lastIndexOf('{', i - 1)) + 1; return src.slice(start, i).trim(); } depth--; }
  }
  return '';
}
// ::before/::after backgrounds stay plain url(): kit avif-fallback.js cannot recover a blocked AVIF there (Favison).
const pseudoAt = (src, offset) => /::?(?:before|after)\b/i.test(selectorAt(src, offset));
/* The declarations of the block around `offset` (up to the nearest `{` before and `{`/`}` after) already name `avif`
 * in an image-set(): a hand-written url() fallback added before/after an existing url() + image-set() pair no longer
 * gets a second image-set() line (PressureWashing). */
function blockHasSet(src, offset, avif) {
  const start = src.lastIndexOf('{', offset) + 1;
  const ends = [src.indexOf('}', offset), src.indexOf('{', offset)].filter((x) => x >= 0);
  const block = src.slice(start, ends.length ? Math.min(...ends) : src.length);
  const esc = avif.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`image-set\\([^;]*url\\(\\s*['"]?${esc}['"]?\\s*\\)`, 'i').test(block);
}
// A Sass `//` line comment (MeetMe: commented-out `// background: url(...)` lines became live image-set() rules) or a
// /* … */ block around the offset: never rewritten.
const commentedAt = (src, offset) => {
  const lineStart = src.lastIndexOf('\n', offset - 1) + 1;
  if (/(^|[^:'"\\])\/\//.test(src.slice(lineStart, offset))) return true;
  const open = src.lastIndexOf('/*', offset), close = src.lastIndexOf('*/', offset);
  return open >= 0 && open > close;
};
// A background/background-image declaration inside an inline style that names one local raster (Hookup: the style also
// set height and background-position). Gradient overlays and multi-image lists are left alone: an image-set() line
// would drop the other layers.
const INLINE_BG = /(background(?:-image)?\s*:[^;"]*?url\(\s*(?:'|&quot;|")?([^'")&]+\.(?:jpe?g|png))(?:'|&quot;|")?\s*\)[^;"]*)(;|$)/gi;
const inlineBgOk = decl => !/gradient\(|image-set\(/i.test(decl) && (decl.match(/url\(/gi) || []).length === 1;
const lineIndent = (src, offset) => { const ls = src.lastIndexOf('\n', offset - 1) + 1; const pre = src.slice(ls, offset); return /^[ \t]*$/.test(pre) ? pre : ''; };
const imageSet = (url, prefix, dir = '.') => `image-set(url('${prefix}${avifOf(url, dir)}') type('image/avif'), url('${prefix}${url}') type('image/${/\.png$/i.test(url) ? 'png' : 'jpeg'}'))`;

// 0. Fallbacks (UPGRADE-SPEC phase 4). The JPG/PNG is only what browsers without AVIF get, so one
// over --max-kb (500) is re-encoded once:
//   - a JPEG (or a PNG saved under a .jpg name) becomes a progressive JPEG at --quality (82,
//     mozjpeg), at most 2560 px wide, metadata stripped. A progressive JPEG without metadata and
//     within that width is not touched again (no generation loss on reruns). A PNG under a .jpg name
//     that needs its transparency is left alone.
//   - a .png keeps its name and format, so no markup or stylesheet has to follow: it is recompressed
//     losslessly (compression level 9, metadata stripped), or as a 256-colour palette when that is
//     visually lossless (PSNR >= 45 dB against the original), whichever is smaller. It is written
//     only when that saves at least 5%, so a rerun finds nothing to do. Turning opaque PNG photos
//     into JPEGs saves far more, but the name changes: a template whose own script rewrites the
//     references can do it (Unwind's does), this copy does not.
// An existing AVIF is kept (it was made from the better original; its mtime moves past the new
// fallback's so step 1 does not rebuild it).
const FALLBACK_MAX = flag('--max-kb', 500) * 1024, FALLBACK_QUALITY = flag('--quality', 82), FALLBACK_WIDTH = 2560;
let shrinkable = 0, savedBytes = 0;
const oversizedOpaquePng = [], oversizedCutouts = [];
/* Distinct colours per visible pixel (alpha > 0) on a ≤ 256 px copy: cut-out photos ≥ ~0.1, flat art far lower. */
async function alphaColourShare(src) {
  const { data, info } = await sharp(src).ensureAlpha().resize(256, 256, { fit: 'inside', withoutEnlargement: true }).raw().toBuffer({ resolveWithObject: true });
  const seen = new Set(); let n = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 0) { n++; seen.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]); }
  return n ? seen.size / n : 0;
}
/* PSNR of two RGBA buffers with colour premultiplied by alpha: the RGB under fully transparent pixels is invisible
 * (a palette encoder zeroes it), so it must not count — a cut-out hero scored ~22 dB on its empty area alone. */
function psnrRgba(a, b) {
  let se = 0;
  for (let i = 0; i < a.length; i += 4) {
    const aa = a[i + 3] / 255, ba = b[i + 3] / 255;
    for (let c = 0; c < 3; c++) { const d = a[i + c] * aa - b[i + c] * ba; se += d * d; }
    const d = a[i + 3] - b[i + 3]; se += d * d;
  }
  return se === 0 ? Infinity : 10 * Math.log10((255 * 255) / (se / a.length));
}
/* High-DPR copies are never shrunk to 2560 px (owner hero rule: lower the quality, keep the pixels): names such as
 * hero-hd.jpg / hero@2x.jpg / hero-3x.jpg, and files ≥ 3000 px that a page offers as a 2x/3x or ≥ 2000w srcset candidate. */
const HD_NAME = /(?:[-_.](?:hd|2x|3x|4k|xl|retina)|@[23]x)\.(?:jpe?g|png)$/i;
const HD_REFS = new Set();
for (const page of pages) for (const m of fs.readFileSync(path.join(ROOT, page), 'utf8').matchAll(/\bsrcset="([^"]+)"/g))
  for (const c of m[1].split(',')) { const [u, d = ''] = c.trim().split(/\s+/); if (u && (/^[2-9](\.\d+)?x$/.test(d) || (/w$/.test(d) && parseInt(d, 10) >= 2000))) HD_REFS.add(path.posix.normalize(u)); }
const isHdCopy = (rel, meta) => HD_NAME.test(rel) || (meta.width >= 3000 && HD_REFS.has(path.posix.normalize(rel)));
// --keep-large <regex> (repeatable): originals kept as they are by the > 500 KB pass (lightbox full-size photos)
const KEEP_LARGE = args.flatMap((a, i) => (a === '--keep-large' && args[i + 1] ? [new RegExp(args[i + 1], 'i')] : []));
async function shrinkFallback(rel) {
  if (KEEP_LARGE.some((re) => re.test(rel))) return;
  const src = path.join(ROOT, rel);
  if (!fs.existsSync(src)) return;
  const size = fs.statSync(src).size;
  // PNG data under a .jpg name (Dogger's person_1–4.jpg, 230–370 KB) is a real JPEG at any size, not only over the limit.
  const pngAsJpg = /\.jpe?g$/i.test(rel) && (() => { const b = Buffer.alloc(4); const fd = fs.openSync(src, 'r'); try { fs.readSync(fd, b, 0, 4, 0); } finally { fs.closeSync(fd); } return b.readUInt32BE(0) === 0x89504e47; })();
  if (size <= FALLBACK_MAX && !pngAsJpg) return;
  const meta = await sharp(src).metadata();
  const asJpeg = /\.jpe?g$/i.test(rel);
  let buf, how, lossyPng = false;
  const hd = isHdCopy(rel, meta);
  if (asJpeg && meta.format === 'jpeg') {
    // A clean progressive JPEG within the width used to be skipped outright, so a q95 progressive portrait cover
    // (Suppablog) stayed over 500 KB. It is re-encoded too, but written only when that saves >= 10 %: our own q82
    // output re-encodes to within a few percent, so reruns still change nothing.
    if (meta.isProgressive && !meta.exif && !meta.icc && !meta.xmp && (meta.width <= FALLBACK_WIDTH || hd)) {
      if (hd) return;
      const again = await sharp(src).rotate().jpeg({ quality: FALLBACK_QUALITY, progressive: true, mozjpeg: true }).toBuffer();
      if (again.length > size * 0.9) return;
      buf = again; how = `JPEG q${FALLBACK_QUALITY} (was a clean progressive JPEG over ${FALLBACK_MAX / 1024} KB)`;
    }
  } else if (asJpeg && meta.format === 'png') {
    if (!(await sharp(src).stats()).isOpaque) return; // needs its transparency
  } else if (!asJpeg && meta.format === 'png') {
    // `effort`, `quality` or `colours` would quietly switch sharp to palette mode, so only
    // compressionLevel/adaptiveFiltering here. An alpha channel that is opaque everywhere is dropped.
    const opaque = meta.hasAlpha && (await sharp(src).stats()).isOpaque;
    const lossless = await (opaque ? sharp(src).removeAlpha() : sharp(src)).png({ compressionLevel: 9, adaptiveFiltering: true, palette: false }).toBuffer();
    buf = lossless; how = 'lossless PNG';
    // A transparent PHOTO (a cut-out: many colours under the alpha) bands in a 256-colour palette even at 45 dB
    // (YogaBest's 4.3 MB about.png: skin tones posterised). Those stay lossless; --matte makes a JPEG fallback.
    const photoAlpha = meta.hasAlpha && !opaque && (await alphaColourShare(src)) >= 0.08;
    const palette = photoAlpha ? null : await sharp(src).png({ compressionLevel: 9, palette: true, quality: 100, effort: 10 }).toBuffer();
    if (palette && palette.length < buf.length) {
      const raw = (b) => sharp(b).ensureAlpha().raw().toBuffer();
      const db = psnrRgba(await raw(src), await raw(palette));
      if (db >= 45) { buf = palette; how = `palette PNG, ${db === Infinity ? 'exact' : `${db.toFixed(1)} dB`}`; }
    }
    // Still over the limit with real transparency (Raptor's/eStore's 1.8 MB cut-out heroes): only browsers without AVIF
    // see this file, so a dithered 256-colour palette is good enough (≥ 30 dB). The AVIF is built from the full-colour
    // original before the PNG is overwritten (below).
    if (photoAlpha && buf.length > FALLBACK_MAX) oversizedCutouts.push(`${rel} (${Math.round(buf.length / 1024)} KB)`);
    if (buf.length > FALLBACK_MAX && meta.hasAlpha && !opaque && !photoAlpha) {
      const q = await sharp(src).png({ compressionLevel: 9, palette: true, quality: 90, effort: 10, dither: 1 }).toBuffer();
      if (q.length < buf.length) {
        const raw = (b) => sharp(b).ensureAlpha().raw().toBuffer();
        const db = psnrRgba(await raw(src), await raw(q));
        if (db >= 30) { buf = q; how = `quantised palette PNG (transparent fallback over ${FALLBACK_MAX / 1024} KB, ${db.toFixed(1)} dB; AVIF from the full-colour original)`; lossyPng = true; }
      }
    }
    if (buf.length > FALLBACK_MAX && (!meta.hasAlpha || opaque)) oversizedOpaquePng.push(`${rel} (${Math.round(Math.min(size, buf.length) / 1024)} KB)`);
    if (buf.length > size * 0.95) return;
  } else return;
  if (!buf && hd) {
    // Keep every pixel; step the quality down (72 → 68 → 64) until it fits, else take q64.
    for (const q of [72, 68, 64]) {
      buf = await sharp(src).rotate().jpeg({ quality: q, progressive: true, mozjpeg: true }).toBuffer(); how = `JPEG q${q}, ${meta.width} px kept (high-DPR copy)`;
      if (buf.length <= FALLBACK_MAX) break;
    }
    console.log(`  ${rel}: high-DPR copy, not resized to ${FALLBACK_WIDTH} px (${how})`);
    if (buf.length >= size) return;
  }
  if (!buf) {
    buf = await sharp(src).rotate().resize({ width: FALLBACK_WIDTH, withoutEnlargement: true })
      .jpeg({ quality: FALLBACK_QUALITY, progressive: true, mozjpeg: true }).toBuffer();
    how = `JPEG q${FALLBACK_QUALITY}`;
    if (buf.length >= size) return;
  }
  savedBytes += size - buf.length;
  const note = `${Math.round(size / 1024)} KB -> ${Math.round(buf.length / 1024)} KB, ${how}`;
  if (CHECK) { shrinkable++; console.log(`  ${rel}: fallback over ${FALLBACK_MAX / 1024} KB, would be re-encoded (${note})`); return; }
  const avif = path.join(ROOT, avifOf(rel));
  // A stale AVIF is rebuilt from this original before it is re-encoded; a current one is kept. A quantised PNG gets
  // its AVIF from the full-colour original now (a missing one would otherwise be built from the palette copy).
  if ((fs.existsSync(avif) || lossyPng) && staleReason(rel)) await variant(rel);
  fs.writeFileSync(src, buf);
  sizes.delete(rel);
  if (fs.existsSync(avif)) { const t = new Date(); fs.utimesSync(avif, t, t); remember(rel, true); }
  else delete cache[rel];
  console.log(`  ${rel}: fallback re-encoded (${note})`);
}
/* Opaque photographic PNGs (no alpha used, entropy >= 6 bits, JPEG q82 at most half the size; not logos/icons/patterns)
 * make huge fallbacks: Montana shipped 21 of them, 18.3 MB that were 1.8 MB as JPEG. --png-photos converts each one to
 * x.jpg (x-photo.jpg when x.jpg exists) and rewrites every reference (pages, first-party CSS/Sass/JS, resolved per file
 * so only references to THIS file change), and image-set() type() next to it; without the flag they are only listed. */
/* Distinct colours per pixel on a ≤ 256 px copy: photos ≥ ~0.15, flat art/logos far lower. */
async function colourShare(src) {
  const { data, info } = await sharp(src).removeAlpha().resize(256, 256, { fit: 'inside', withoutEnlargement: true }).raw().toBuffer({ resolveWithObject: true });
  const seen = new Set(); for (let i = 0; i < data.length; i += 3) seen.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
  return seen.size / (info.width * info.height);
}
/* An opaque PNG is a photo when: the old rule (≥ 60 KB, entropy ≥ 6, JPEG ≤ half); a studio shot on a flat backdrop
 * (ShionHouse about2.png, entropy 5.2, 1.2 MB → 42 KB JPEG): entropy ≥ 4.5, ≥ 200 KB, JPEG ≤ 15 %, colour share ≥ 0.1;
 * or a small thumbnail (Travelix 82 px trend_*.png, 11–16 KB): entropy ≥ 6.5, colour share ≥ 0.3, JPEG ≤ half. */
export function isPhotoPng({ size, entropy, jpgBytes, colourShare: share }) {
  if (jpgBytes > size * 0.5) return false;
  if (size >= 60 * 1024 && entropy >= 6) return true;
  if (size >= 200 * 1024 && entropy >= 4.5 && jpgBytes <= size * 0.15 && share >= 0.1) return true;
  // Opaque product shots on a plain studio backdrop (eStore's tranding_item/prodect_details PNGs: entropy 3.5–5.4,
  // colour share 0.02–0.13, 60–220 KB) compress to ≤ 15 % as JPEG; flat art compresses far better as PNG than that.
  if (size >= 60 * 1024 && jpgBytes <= size * 0.15 && share >= 0.015 && share < 0.2) return true; // plain backdrop: few distinct colours
  // A photo with soft areas (Evento's event3.png mirror ball: entropy 5.9, JPEG 24 %, colour share 0.47).
  if (size >= 60 * 1024 && entropy >= 5.5 && share >= 0.25 && jpgBytes <= size * 0.3) return true;
  // Small photo thumbnails (Evento's 129 px calendar crops c2/c3: 9–11 KB, entropy 5.7–6.5, JPEG 35 %; already
  // 256-colour palette PNGs, so the colour share is only ~0.013 — entropy says photo, flat art stays far below 5.5).
  if (size >= 6 * 1024 && size < 64 * 1024 && entropy >= 5.5 && share >= 0.01 && jpgBytes <= size * 0.4) return true;
  return entropy >= 6.5 && share >= 0.3;
}
const PNG_SKIP = /logo|icon|sprite|favicon|pattern|shape|arrow|bullet|badge|sign(ature)?\b|map-?marker|pin\b/i;
async function pngPhotos(list) {
  const found = [];
  for (const rel of list) {
    if (!/\.png$/i.test(rel) || PNG_SKIP.test(path.posix.basename(rel)) || KEEP_LARGE.some((re) => re.test(rel))) continue;
    const src = path.join(ROOT, rel);
    if (!fs.existsSync(src)) continue;
    const size = fs.statSync(src).size;
    if (size < 6 * 1024) continue;
    const meta = await sharp(src).metadata();
    if (meta.format !== 'png') continue;
    const st = await sharp(src).stats();
    // Effectively opaque: an alpha channel whose lowest value is ≥ 240 (Evento's blog2.png: 242–254 on a 1 px
    // anti-aliased border only) — nobody sees that transparency, a JPEG drops it.
    if (!st.isOpaque && !(st.channels[3] && st.channels[3].min >= 240)) continue;
    const jpg = await sharp(src).removeAlpha().jpeg({ quality: FALLBACK_QUALITY, progressive: true, mozjpeg: true }).toBuffer();
    if (!isPhotoPng({ size, entropy: st.entropy, jpgBytes: jpg.length, colourShare: await colourShare(src) })) continue;
    found.push({ rel, size, jpg });
  }
  if (!found.length) return [];
  const saved = found.reduce((a, f) => a + f.size - f.jpg.length, 0);
  if (!PNG_PHOTOS) {
    console.log(`  ${found.length} opaque photographic PNG(s) could be JPEG fallbacks (${(saved / 1048576).toFixed(1)} MB smaller): ${found.slice(0, 6).map((f) => f.rel).join(', ')}${found.length > 6 ? ', …' : ''} — rerun with --png-photos`);
    return [];
  }
  if (CHECK) { pngConvertible += found.length; for (const f of found) console.log(`  ${f.rel}: opaque photo PNG, would become a JPEG (${kb(path.join(ROOT, f.rel))} KB -> ${Math.round(f.jpg.length / 1024)} KB)`); return []; }
  const texts = textFiles();
  const out = [];
  for (const f of found) {
    let to = f.rel.replace(/\.png$/i, '.jpg');
    if (fs.existsSync(path.join(ROOT, to))) to = f.rel.replace(/\.png$/i, '-photo.jpg');
    const refsChanged = rewriteRefs(texts, f.rel, to);
    fs.writeFileSync(path.join(ROOT, to), f.jpg);
    fs.unlinkSync(path.join(ROOT, f.rel));
    sizes.delete(f.rel); delete cache[f.rel];
    // same stem (x.png -> x.jpg) keeps x.avif: it was made from the same pixels
    const avif = path.join(ROOT, avifOf(to));
    if (avifOf(to) === avifOf(f.rel) && fs.existsSync(avif)) { const t = new Date(); fs.utimesSync(avif, t, t); remember(to, true); }
    console.log(`  ${f.rel} -> ${to}: opaque photo PNG as JPEG (${Math.round(f.size / 1024)} KB -> ${Math.round(f.jpg.length / 1024)} KB), ${refsChanged} reference(s) rewritten`);
    out.push({ from: f.rel, to });
  }
  return out;
}
let pngConvertible = 0;
/* Point every reference to `from` (resolved per file, whole names only) at `to`'s basename; returns the count. */
function rewriteRefs(texts, from, to) {
  const base = path.posix.basename(from), toBase = path.posix.basename(to);
  const re = new RegExp(`([^\\s"'(),=\`]*?)${base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=[?#"'\`)\\s,]|$)`, 'g');
  let refsChanged = 0;
  for (const file of texts) {
    const abs = path.join(ROOT, file); const t = fs.readFileSync(abs, 'utf8');
    if (!t.includes(base)) continue;
    const dir = path.posix.dirname(file);
    const n = t.replace(re, (m, pre) => {
      const tok = (pre + base).replace(/^\.?\//, (x) => (x === '/' ? '' : x));
      const hit = [path.posix.join(dir, tok), path.posix.join(cssBase(file), tok), tok].map((x) => path.posix.normalize(x)).includes(from);
      return hit ? (refsChanged++, pre + toBase) : m;
    });
    if (n !== t) fs.writeFileSync(abs, fixTypes(n));
  }
  return refsChanged;
}
/* --matte: see MATTE. Returns [{ from, to }]. */
async function matteFallbacks(list) {
  const out = [];
  for (const rel of list) {
    const m = /\.png$/i.test(rel) && MATTE.find((x) => x.re.test(rel)); if (!m) continue;
    const src = path.join(ROOT, rel); if (!fs.existsSync(src)) continue;
    const meta = await sharp(src).metadata(); if (!meta.hasAlpha || (await sharp(src).stats()).isOpaque) continue;
    let to = rel.replace(/\.png$/i, '.jpg'); if (fs.existsSync(path.join(ROOT, to))) to = rel.replace(/\.png$/i, '-matte.jpg');
    const jpg = await sharp(src).flatten({ background: m.colour }).resize({ width: FALLBACK_WIDTH, withoutEnlargement: true }).jpeg({ quality: FALLBACK_QUALITY, progressive: true, mozjpeg: true }).toBuffer();
    if (CHECK) { pngConvertible++; console.log(`  ${rel}: --matte ${m.colour}, would become ${to} (${kb(src)} KB -> ${Math.round(jpg.length / 1024)} KB) with an alpha AVIF`); continue; }
    let avif = null;
    for (const opts of QUALITIES) { avif = await sharp(src).avif(opts).toBuffer(); if (avif.length < jpg.length) break; }
    const refs = rewriteRefs(textFiles(), rel, to);
    fs.writeFileSync(path.join(ROOT, to), jpg);
    fs.writeFileSync(path.join(ROOT, avifOf(to)), avif);
    if (avifOf(rel) !== avifOf(to) && fs.existsSync(path.join(ROOT, avifOf(rel)))) fs.unlinkSync(path.join(ROOT, avifOf(rel)));
    fs.unlinkSync(src);
    sizes.delete(rel); delete cache[rel];
    cache[to] = { src: hashOf(to), avif: true, matte: true };
    console.log(`  ${rel} -> ${to}: JPEG fallback on ${m.colour} (${Math.round(meta.size / 1024 || kb(path.join(ROOT, to)))} KB -> ${Math.round(jpg.length / 1024)} KB), AVIF with alpha ${Math.round(avif.length / 1024)} KB, ${refs} reference(s) rewritten`);
    out.push({ from: rel, to });
  }
  return out;
}
/* First-party text files that can reference images: pages, CSS/Sass, JS, JSON (not vendor/kit/tools/node_modules). */
function textFiles() {
  const out = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      if (/^(\.git|node_modules|vendor|kit|\.sass-cache|tools)$/.test(e.name)) continue;
      const r = dir ? `${dir}/${e.name}` : e.name;
      if (e.isDirectory()) walk(r); else if (/\.(html?|css|s[ac]ss|m?js|json|php)$/i.test(e.name) && !/\.min\.(css|js)$/i.test(e.name) && e.name !== 'package-lock.json') out.push(r);
    }
  };
  walk('');
  return out;
}
/* image-set() candidates whose type() does not match the file extension (url('x.png') type('image/jpeg')): a browser
 * that trusts the type skips or mis-decodes the candidate. Pages and --css files get the type fixed on a run; others warn. */
const TYPE_OF = { jpg: 'jpeg', jpeg: 'jpeg', png: 'png', avif: 'avif', webp: 'webp', gif: 'gif' };
const TYPED_URL = /url\(\s*(['"]?)([^'")]+?\.(jpe?g|png|avif|webp|gif))\1\s*\)\s*type\(\s*(['"])image\/([\w+-]+)\4\s*\)/gi;
const fixTypes = (text) => text.replace(TYPED_URL, (m, q, u, ext, q2, t) => (TYPE_OF[ext.toLowerCase()] === t.toLowerCase() ? m : m.replace(/type\(\s*(['"])image\/[\w+-]+\1\s*\)/, `type('image/${TYPE_OF[ext.toLowerCase()]}')`)));
function typeAudit() {
  const bad = [];
  for (const f of textFiles().filter((x) => /\.(html?|css|s[ac]ss)$/i.test(x))) {
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8');
    for (const m of t.matchAll(TYPED_URL)) if (TYPE_OF[m[3].toLowerCase()] !== m[5].toLowerCase()) bad.push(`${f}: ${m[2]} type('image/${m[5]}')`);
  }
  return bad;
}
{
  const refs = new Set();
  const take = (u, dir = '') => { const r = path.posix.normalize(path.posix.join(dir, u.split(/[?#]/)[0])); if (isLocalRaster(r)) refs.add(r); };
  for (const page of pages) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    for (const m of html.matchAll(/\s(?:src|href|srcset|data-[\w-]+)="([^"\s,]+)/g)) take(m[1]);
    for (const m of html.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) take(m[1]);
    // every srcset candidate, not only the first (the 2x/hd copies are the big ones)
    for (const m of html.matchAll(/\s(?:srcset|data-srcset|imagesrcset)="([^"]+)"/g)) for (const c of m[1].split(',')) { const u = c.trim().split(/\s+/)[0]; if (u) take(u); }
  }
  for (const rel of CSS_FILES) for (const m of fs.readFileSync(path.join(ROOT, rel), 'utf8').matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)) take(m[1], cssBase(rel));
  // PNG photo candidates also come from every first-party stylesheet/Sass, not only --css ones (ShionHouse's 2.2 MB
  // hero PNGs sat in _h1-hero.scss and were never listed); conversion rewrites references in every first-party file.
  const pngCandidates = new Set(refs);
  for (const rel of textFiles().filter((x) => /\.(css|s[ac]ss)$/i.test(x))) {
    for (const m of fs.readFileSync(path.join(ROOT, rel), 'utf8').matchAll(/url\(\s*['"]?([^'")]+\.png)['"]?\s*\)/gi)) {
      const r = path.posix.normalize(path.posix.join(path.posix.dirname(rel), m[1].split(/[?#]/)[0]));
      if (!r.startsWith('..') && isLocalRaster(r) && fs.existsSync(path.join(ROOT, r))) pngCandidates.add(r);
    }
  }
  for (const rel of await pngPhotos([...pngCandidates].sort())) { if (refs.delete(rel.from)) refs.add(rel.to); }
  if (MATTE.length) for (const rel of await matteFallbacks([...pngCandidates].filter((r) => fs.existsSync(path.join(ROOT, r))).sort())) { if (refs.delete(rel.from)) refs.add(rel.to); }
  for (const rel of [...refs].sort()) await shrinkFallback(rel);
  // Opaque PNGs still over the limit after lossless/palette recompression (Dogger's hero PNGs): a JPEG fallback is the fix.
  if (oversizedCutouts.length) console.warn(`WARN: transparent photo fallback(s) still over ${FALLBACK_MAX / 1024} KB (a palette would band them): ${oversizedCutouts.slice(0, 6).join(', ')} — when the cut-out sits on a solid ground, \`--matte '<file regex>=<#hex ground>'\` writes a JPEG fallback flattened on that colour (AVIF keeps the alpha).`);
  if (oversizedOpaquePng.length) console.warn(`WARN: opaque PNG fallback(s) still over ${FALLBACK_MAX / 1024} KB after lossless recompression: ${oversizedOpaquePng.slice(0, 6).join(', ')}${oversizedOpaquePng.length > 6 ? ', …' : ''} — ${PNG_PHOTOS ? 'not photographic enough for --png-photos; convert them to JPEG by hand (credits/refs)' : 'rerun with --png-photos (JPEG fallbacks, references rewritten)'}.`);
}

// 1. Every raster image in use gets its AVIF first (the markup depends on which exist).
for (const page of pages) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
  // Logos stay plain <img>s (below): no AVIF for them (Builder wrote an unused logo.avif).
  for (const m of html.matchAll(/<img\b[^>]*\ssrc="([^"]+)"[^>]*>/g)) if (isLocalRaster(m[1]) && !plainImg(page, html, m[0], m.index)) await variant(m[1]);
  for (const m of html.matchAll(/<img\b[^>]*\ssrcset="([^"]+)"/g)) for (const c of m[1].split(',')) { const u = c.trim().split(/\s+/)[0]; if (isLocalRaster(u)) await variant(u); }
  for (const st of html.matchAll(/\sstyle="([^"]*)"/gi)) for (const m of st[1].matchAll(INLINE_BG)) if (inlineBgOk(m[1]) && isLocalRaster(m[2])) await variant(m[2]);
  for (const m of html.matchAll(IMAGE_SET)) if (ownImageSet(m[1], m[2])) await variant(m[2]);
  // Images only a script shows (gallery thumbnails swap `data-imgbigurl`/`data-image`/`data-full` into the main
  // <picture>, Florist): any data-* attribute naming a local JPG/PNG gets its AVIF too, so the script can set the
  // matching <source>. (data-setbg/data-background backgrounds were already covered this way.)
  for (const m of html.matchAll(/\sdata-[\w-]+="([^"\s,]+\.(?:jpe?g|png))(?:[?#][^"]*)?"/gi)) if (isLocalRaster(m[1]) && fs.existsSync(path.join(ROOT, m[1].split(/[?#]/)[0]))) await variant(m[1].split(/[?#]/)[0]);
  // Every <source> (art-direction phone/tablet crops, Electro + ABC Book shipped missing AVIFs): a raster candidate
  // gets its AVIF; an .avif candidate that does not exist is built from the same-stem JPG/PNG, else reported.
  for (const m of html.matchAll(/<source\b[^>]*\ssrcset="([^"]+)"[^>]*>/gi)) for (const c of m[1].split(',')) {
    const u = c.trim().split(/\s+/)[0];
    if (!u || /^([a-z]+:|\/\/)/i.test(u)) continue;
    if (isLocalRaster(u)) { await variant(u); continue; }
    if (!/\.avif$/i.test(u) || fs.existsSync(path.join(ROOT, u))) continue;
    const raster = ['.jpg', '.jpeg', '.png', '.JPG', '.PNG'].map((e) => u.replace(/\.avif$/i, e)).find((r) => fs.existsSync(path.join(ROOT, r)));
    if (raster && isLocalRaster(raster)) await variant(raster);
    if (!(raster && hasAvif(raster))) missingSources.add(`${page}: <source> names ${u}, which does not exist${raster ? ` (${raster} gives no smaller AVIF)` : ' and has no same-stem JPG/PNG'}`);
  }
}
for (const rel of CSS_FILES) {
  const dir = cssBase(rel);
  for (const m of fs.readFileSync(path.join(ROOT, rel), 'utf8').matchAll(IMAGE_SET)) if (ownImageSet(m[1], m[2], dir)) await variant(path.posix.normalize(path.posix.join(dir, m[2])));
}
// An image-set() whose AVIF does not exist (not smaller than the original, or an --exclude'd image whose AVIF was
// deleted) goes back to url(); one in a ::before/::after rule too. A whole `background-image: image-set(…);` line
// that follows a plain url() fallback of the same image is dropped instead of becoming a duplicate.
const unset = (text, dir) => {
  const drop = (m, avif, url, offset, src) => {
    const fromRoot = path.posix.normalize(path.posix.join(dir, url));
    if (ownImageSet(avif, url, dir)) return !hasAvif(fromRoot) || pseudoAt(src, offset);
    if (excludedImageSet(avif, url, dir)) return !fs.existsSync(path.join(ROOT, avifOf(fromRoot))) || pseudoAt(src, offset);
    return false;
  };
  const esc = (u) => u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const lineRe = new RegExp(`\\n[ \\t]*background-image:\\s*(${IMAGE_SET.source})\\s*(?:!important\\s*)?;`, 'gi');
  const out = text.replace(lineRe, (m, set, avif, url, offset, src) => {
    if (!drop(set, avif, url, offset, src)) return m;
    const prev = src.slice(Math.max(0, src.lastIndexOf('\n', offset - 1)), offset);
    return new RegExp(`url\\(['"]?${esc(url)}['"]?\\)`).test(prev) ? '' : m;
  });
  return out.replace(IMAGE_SET, (m, avif, url, offset, src) => (drop(m, avif, url, offset, src) ? `url('${url}')` : m));
};
let changed = 0, sizedImgs = 0, replacedKept = 0, staleFixed = 0;
const finalCss = new Map();
const write = (file, text, before) => {
  if (text === before) return;
  changed++;
  if (CHECK) console.log(`${path.relative(ROOT, file)}: would change`);
  else { fs.writeFileSync(file, text); console.log(`${path.relative(ROOT, file)}: updated`); }
};

// 2. Stylesheets named with --css: a plain url() becomes image-set() (image-set() is left alone).
for (const rel of CSS_FILES) {
  const file = path.join(ROOT, rel);
  const before = fs.readFileSync(file, 'utf8');
  const dir = cssBase(rel);
  for (const m of before.matchAll(/background(?:-image)?:[^;{}]*?url\(['"]?([^'")]+\.(?:jpe?g|png))['"]?\)[^;{}]*;/gi)) if (isLocalRaster(m[1]) && !pseudoAt(before, m.index) && !commentedAt(before, m.index)) await variant(path.posix.normalize(path.posix.join(dir, m[1])));
  // `!important` is carried over to the image-set() line, or the theme's own !important url() would win (Megapod).
  // The inserted line keeps the declaration's indentation, and a trailing comment stays on its own line (Sunzine's Sass).
  const css = unset(before, dir).replace(/background-image:\s*url\(['"]?([^'")]+\.(?:jpe?g|png))['"]?\)\s*(!important\s*)?;([ \t]*(?:\/\/[^\n]*|\/\*[^\n]*?\*\/))?/gi, (m, url, imp, cmt, offset, source) => {
    // Keep a plain raster fallback for browsers without typed image-set().
    if (/^\s*background-image:\s*image-set\(/i.test(source.slice(offset + m.length))) return m;
    if (blockHasSet(source, offset, avifOf(url, dir))) return m;
    const fromRoot = path.posix.normalize(path.posix.join(dir, url));
    if (!isLocalRaster(url) || !hasAvif(fromRoot) || pseudoAt(source, offset) || commentedAt(source, offset)) return m;
    return `${m}\n${lineIndent(source, offset)}background-image: image-set(url('${avifOf(url, dir)}') type('image/avif'), url('${url}') type('image/${/\.png$/i.test(url) ? 'png' : 'jpeg'}'))${imp ? ' !important' : ''};`;
  });
  // The `background:` shorthand (background: url(x.jpg) center / cover no-repeat;): the shorthand keeps the
  // raster as the fallback, and a background-image: image-set() line after it upgrades it (Satner).
  const css2 = css.replace(/(^|[;{\s])(background:[^;{}]*?url\(['"]?([^'")]+\.(?:jpe?g|png))['"]?\)[^;{}]*;)([ \t]*(?:\/\/[^\n]*|\/\*[^\n]*?\*\/))?/gi, (m, pre, decl, url, cmt, offset, source) => {
    if (/^\s*background-image:\s*image-set\(/i.test(source.slice(offset + m.length))) return m;
    if (blockHasSet(source, offset, avifOf(url, dir))) return m;
    const fromRoot = path.posix.normalize(path.posix.join(dir, url));
    if (!isLocalRaster(url) || !hasAvif(fromRoot) || pseudoAt(source, offset) || commentedAt(source, offset)) return m;
    if (/gradient\(/i.test(decl) || (decl.match(/url\(/gi) || []).length > 1) return m;
    return `${pre}${decl}${cmt || ''}\n${lineIndent(source, offset + pre.length)}background-image: image-set(url('${avifOf(url, dir)}') type('image/avif'), url('${url}') type('image/${/\.png$/i.test(url) ? 'png' : 'jpeg'}'))${/!important\s*;$/i.test(decl) ? ' !important' : ''};`;
  });
  write(file, fixTypes(css2), before);
  finalCss.set(rel, fixTypes(css2));
}
// 2b. Stylesheet backgrounds in image-set() need KitConfig.avifFallback.selectors, or kit avif-fallback.js never checks
// them and a blocked AVIF leaves the hero blank (Evento wrote kit-config.js by hand). The selectors of every rule that
// now holds one of our image-set()s are merged into the template's existing config (a first-party script that sets
// avifFallback.selectors), else written to avif-selectors.js and loaded before avif-fallback.js.
{
  const found = new Set();
  for (const [rel, text] of finalCss) {
    const dir = cssBase(rel);
    for (const m of text.matchAll(IMAGE_SET)) {
      if (!ownImageSet(m[1], m[2], dir) || pseudoAt(text, m.index) || commentedAt(text, m.index)) continue;
      for (const sel of fullSelectors(text, m.index)) found.add(sel);
    }
  }
  if (found.size) syncAvifSelectors([...found]);
}

// 3. Pages.
for (const page of pages) {
  const file = path.join(ROOT, page);
  const before = fs.readFileSync(file, 'utf8');
  let html = unset(before, '.');
  html = html.replace(/style="background-image:\s*url\(['"]?([^'")]+\.(?:jpe?g|png))['"]?\);?"/gi, (m, url) => (isLocalRaster(url) && hasAvif(url) ? `style="background-image: url('${url}'); background-image: ${imageSet(url, '')};"` : m));
  // Inline styles with other declarations too (height, background-position, the background shorthand): an
  // image-set() declaration right after the raster one, unless one follows already.
  html = html.replace(/(\sstyle=")([^"]*)(")/gi, (m, a, st, z) => {
    const out = st.replace(INLINE_BG, (d, decl, url, semi, off, all) => {
      if (!inlineBgOk(decl) || !isLocalRaster(url) || !hasAvif(url)) return d;
      if (/^\s*background-image:\s*image-set\(/i.test(all.slice(off + d.length))) return d;
      return `${decl}; background-image: ${imageSet(url, '')}${semi || ';'}`;
    });
    return a + out + z;
  });

  // <picture> ... <img> ... </picture>: rebuild the source, keeping the block's own layout.
  // A responsive AVIF source (several srcset candidates, e.g. 1x/2x or 500w/1000w, all on disk) is
  // kept as authored: rebuilding it as one `x.avif` would serve the small file to every screen
  // (found on Philosophy). Only the <img> gets its size.
  // `<picture class="…">` and comments between the sources count too: they used to be skipped, and the <img> inside
  // was wrapped in a second, nested <picture>.
  html = html.replace(/(^[ \t]*)?(<picture\b[^>]*>)(\s*)((?:<source\b[^>]*>\s*|<!--[\s\S]*?-->\s*)*)(<img\b[^>]*>)\s*<\/picture>/gm, (m, indent, open, gap, sources, img, off, str) => {
    // `(^[ \t]*)?` is undefined at column 0 (an optional group that matches empty is skipped), which turned a
    // column-0 block <picture> into a one-line one on the next run: take the indent from the line instead.
    if (indent === undefined) { const ls = str.lastIndexOf('\n', off - 1) + 1; if (/^[ \t]*$/.test(str.slice(ls, off))) indent = str.slice(ls, off); }
    const avifSet = /<source\b[^>]*type="image\/avif"[^>]*>/.exec(sources) && attr(/<source\b[^>]*type="image\/avif"[^>]*>/.exec(sources)[0], 'srcset');
    const candidates = avifSet ? avifSet.split(',').map((c) => c.trim().split(/\s+/)[0]).filter(Boolean) : [];
    const src = attr(img, 'src');
    // Art direction (<source media="(max-width: 767px)" srcset="hero-phone.avif">, Electro): the sources pick different
    // crops per width, so the block is kept as authored whatever the AVIF source looks like; only the <img> gets its size.
    if (/<source\b[^>]*\smedia=/i.test(sources) && isLocalRaster(src)) {
      // ...but every raster crop gets an AVIF <source> with the same media query right before it, and the <img>'s own
      // file one without media just before the <img>, when those AVIFs exist (a raster-only crop shipped as JPG).
      let out = m;
      const tags = [...sources.matchAll(/<source\b[^>]*>/gi)].map((x) => x[0]);
      const avifMedia = new Set(tags.filter((t) => attr(t, 'type') === 'image/avif').map((t) => attr(t, 'media') || ''));
      const sepBefore = (t) => (/(\s*)$/.exec(out.slice(0, out.indexOf(t))) || ['', ''])[1] || '';
      for (const t of tags) {
        if (attr(t, 'type') === 'image/avif') continue;
        const media = attr(t, 'media') || '';
        const cands = (attr(t, 'srcset') || '').split(',').map((c) => c.trim().split(/\s+/)).filter((x) => x[0]);
        if (avifMedia.has(media) || !cands.length || !cands.every(([u]) => isLocalRaster(u) && hasAvif(u))) continue;
        let nt = t.replace(/\ssrcset="[^"]*"/, ` srcset="${cands.map(([u, d = '']) => `${avifOf(u)}${d ? ' ' + d : ''}`).join(', ')}"`);
        nt = /\stype="/.test(nt) ? nt.replace(/\stype="[^"]*"/, ' type="image/avif"') : nt.replace(/\s*\/?>$/, ' type="image/avif">');
        out = out.replace(t, nt + sepBefore(t) + t); avifMedia.add(media);
      }
      if (!avifMedia.has('') && hasAvif(src) && !tags.some((t) => !attr(t, 'media'))) out = out.replace(img, `<source srcset="${avifOf(src)}" type="image/avif">${sepBefore(img)}${img}`);
      return out.replace(img, img.includes('data-img-size') ? img : img.replace(/\s*\/?>$/, ` data-img-size="${src}">`));
    }
    if (candidates.length > 1 && isLocalRaster(src) && candidates.every((c) => fs.existsSync(path.join(ROOT, c)))) {
      return m.replace(img, img.includes('data-img-size') ? img : img.replace(/\s*\/?>$/, ` data-img-size="${src}">`));
    }
    const w = wrap(indent ?? null, img, /\n/.test(m));
    return open === '<picture>' ? w : w.replace('<picture>', open);
  });
  // Stub pages (main.html licence/thank-you: no <nav>, at most 3 images) keep a logo as a plain PNG/SVG <img>:
  // they load no script, so an AVIF <picture> there has no blocked-AVIF recovery (Racks/Clyde/PageOne).
  // (every image on such a page stays plain: main.html licence/thank-you pages load no script — Cellon)
  // Plain logos still get width/height (data-img-size, set below) so they reserve their box (Builder).
  const sized = (img) => (isLocalRaster(attr(img, 'src')) && !img.includes('data-img-size') ? img.replace(/\s*\/?>$/, ` data-img-size="${attr(img, 'src')}">`) : img);
  // Bare <img> on its own line (block), then inline ones (inside <a>, <p>).
  // (stub pages stay exactly as they are; header/footer logos on full pages get their size)
  const keep = (img, off, str) => (isLogoImg(img, str, off) && !stubPage(page, before, img) ? sized(img) : img);
  html = html.replace(/^([ \t]*)(<img\b(?![^>]*data-img-size)[^>]*>)/gm, (m, indent, img, off, str) => (plainImg(page, before, img, off, str) ? indent + keep(img, off, str) : wrap(indent, img, true)));
  html = html.replace(/<img\b(?![^>]*data-img-size)[^>]*>/g, (img, off, str) => (plainImg(page, before, img, off, str) ? keep(img, off, str) : wrap(null, img, false)));

  const sizedSnap = html;
  for (const m of [...html.matchAll(/<img\b[^>]*data-img-size="([^"]+)"[^>]*>/g)]) {
    let [ref, dens] = /^(.*)@([\d.]+)x$/.exec(m[1])?.slice(1) || [m[1], 1];
    // a re-cut 2x/3x photo used directly as src (hero-hd.jpg, photo@2x.jpg, photo-3x.jpg): display size = native / density
    if (+dens === 1) { const d = /(?:@|[-_])([23])x\.\w+$/i.exec(ref) || (/[-_]hd\.\w+$/i.test(ref) ? [0, 2] : null); if (d) dens = +d[1]; }
    const d0 = await sizeOf(ref); const w = Math.round(d0.w / dens), h = Math.round(d0.h / dens);
    let tag = m[0].replace(/\sdata-img-size="[^"]*"/, '');
    const ow = Number(attr(tag, 'width')), oh = Number(attr(tag, 'height'));
    // Replaced by more pixels (a higher-res copy, a re-cut): the new pixels must not change the layout
    // (Construction Company). Keep the authored width (else the old native width) and follow the new aspect.
    const prev = prevCache[ref];
    const replaced = +dens === 1 && prev && prev.w > 0 && prev.h > 0 && fs.existsSync(path.join(ROOT, ref)) && prev.src !== hashOf(ref)
      && (d0.w > prev.w || (d0.w >= prev.w && Math.abs(prev.w / prev.h - d0.w / d0.h) >= 0.01));
    // Re-cut at 2–3× BEFORE the first images run (no cache entry yet: Construction Company, Appru): the import commit's
    // copy of the same file gives the display size, as long as the new file is that photo at ≥ 1.4× the pixels.
    // A replacement under a NEW name (credits --original; Timezone's 80 px blog thumbs became 240 px files) has no
    // import copy at its own path: the <img> at the same position in the import commit's page names the original.
    // A .png → .jpg conversion (--png-photos, or by hand: AZNews' sidebar thumbs) is the same photo under another
    // extension: the import's x.png gives the display size of x.jpg / x-photo.jpg.
    const imp = +dens === 1 && !prev && !(ow > 0) ? (await importDims(ref)) || (await firstDims(sameStemAlts(ref))) || (await importDims(importSrcAt(page, sizedSnap, m.index, ref))) : null;
    // Never adopt a replacement's larger pixel size (Timezone: thumbs 80 → 240 px): whatever the new aspect, a file with
    // more pixels than the import's copy keeps the import's display width and follows the new aspect.
    const recut = imp && d0.w > imp.w;
    if (ow > 0 && oh > 0 && Math.abs(ow / oh - w / h) < 0.01) { /* authored display size: keep */ }
    // An authored width with another aspect (a 70×70 avatar now a 210×280 portrait): the authored width is the display
    // width (Owl's img{width:100%} in a shrink-to-fit slide resolves to it, Cake); only the height follows the file.
    // Writing the larger file's native size grew the avatars to 210 px.
    else if (ow > 0 && oh > 0 && w > ow) { tag = setAttr(tag, 'height', Math.round((ow * h) / w)); replacedKept++; }
    else if (recut) { tag = setAttr(setAttr(tag, 'width', imp.w), 'height', Math.round((imp.w * h) / w)); replacedKept++; }
    else if (replaced) { const dw = ow > 0 ? ow : prev.w; tag = setAttr(setAttr(tag, 'width', dw), 'height', Math.round((dw * h) / w)); replacedKept++; }
    else if (ow > 0 && !oh) tag = setAttr(tag, 'height', Math.round((ow * h) / w));
    else tag = setAttr(setAttr(tag, 'width', w), 'height', h);
    if (tag !== m[0].replace(/\sdata-img-size="[^"]*"/, '')) sizedImgs++;
    html = html.replace(m[0], () => tag); // a function: `$` in an alt ("$29 plan") is not a replacement pattern
  }
  // Catch-all: any <img> left with width/height of another aspect than its file (a re-cut on a stub page, an --exclude'd
  // image, an edit after the last run — YogaBest) keeps its width; the height follows the file.
  for (const m of [...html.matchAll(/<img\b[^>]*>/g)]) {
    const src = attr(m[0], 'src'), ow = Number(attr(m[0], 'width')), oh = Number(attr(m[0], 'height'));
    if (!(ow > 0 && oh > 0) || !src || /^([a-z]+:|\/\/)/i.test(src) || !/\.(jpe?g|png|avif|webp|gif)$/i.test(src.split(/[?#]/)[0]) || attr(m[0], 'srcset')) continue;
    const file = src.split(/[?#]/)[0]; if (!fs.existsSync(path.join(ROOT, file))) continue;
    const d = await sizeOf(file).catch(() => null); if (!d || !d.w || !d.h) continue;
    if (Math.abs(ow / oh - d.w / d.h) < 0.02 || Math.abs(Math.round((ow * d.h) / d.w) - oh) <= 1) continue;
    html = html.replace(m[0], () => setAttr(m[0], 'height', Math.round((ow * d.h) / d.w))); staleFixed++;
  }
  // Kit parallax.js (data-image-src): its AVIF goes in data-image-src-avif, written like data-image-src (page-relative),
  // only when the AVIF exists and is not larger than the fallback; a stale one is removed.
  html = html.replace(/<[a-z][\w-]*\b[^>]*\sdata-image-src="([^"]+)"[^>]*>/gi, (tag, u) => {
    const clean = u.split(/[?#]/)[0];
    const fromRoot = path.posix.normalize(path.posix.join(path.posix.dirname(page), clean));
    const av = avifOf(clean, path.posix.dirname(page));
    const avAbs = path.join(ROOT, path.posix.normalize(path.posix.join(path.posix.dirname(page), av)));
    const ok = isLocalRaster(clean) && hasAvif(fromRoot) && fs.existsSync(path.join(ROOT, fromRoot))
      && (CHECK && planned.get(fromRoot) === true ? true : fs.existsSync(avAbs) && fs.statSync(avAbs).size <= fs.statSync(path.join(ROOT, fromRoot)).size);
    const has = /\sdata-image-src-avif="[^"]*"/.test(tag);
    if (!ok) return has ? tag.replace(/\sdata-image-src-avif="[^"]*"/, '') : tag;
    if (has) return tag.replace(/\sdata-image-src-avif="[^"]*"/, ` data-image-src-avif="${av}"`);
    return tag.replace(/(\sdata-image-src="[^"]*")/, `$1 data-image-src-avif="${av}"`);
  });
  if (!NO_LAZY) html = lazyBelowFold(html);
  for (const m of [...html.matchAll(/<a\b[^>]*\shref="([^"]+\.(?:jpe?g|png|avif))"[^>]*>/gi)]) {
    if (!isLocalRaster(m[1]) && !/\.avif$/i.test(m[1])) continue;
    if (!fs.existsSync(path.join(ROOT, m[1]))) continue;
    const { w, h } = await sizeOf(m[1]);
    html = html.split(m[0]).join(setAttr(setAttr(m[0], 'data-pswp-width', w), 'data-pswp-height', h));
  }
  write(file, fixTypes(html), before);
}
if (sizedImgs) heightAutoCheck();
if (staleFixed) console.log(`  ${staleFixed} <img>(s) had width/height of another aspect than their file: height now follows the file (width kept)`);
if (replacedKept) console.log(`  ${replacedKept} replaced image(s) kept their previous display width (width/height follow the new aspect; check the CSS-rendered size at 390/1440)`);
console.log(`${changed} page/CSS file(s) ${CHECK ? 'would change' : 'updated'}, ${built.size} image(s) checked${CHECK && wouldWrite ? `, ${wouldWrite} AVIF(s) to build` : ''}${!CHECK && avifWritten ? `, ${avifWritten} AVIF(s) built` : ''}${!CHECK && avifDeleted ? `, ${avifDeleted} stale AVIF(s) deleted` : ''}${shrinkable ? `, ${shrinkable} fallback(s) to re-encode` : ''}${savedBytes ? `, fallbacks ${CHECK ? 'would save' : 'saved'} ${(savedBytes / 1048576).toFixed(1)} MB` : ''}.`);
if (!CHECK) {
  for (const rel of Object.keys(cache)) if (!fs.existsSync(path.join(ROOT, rel))) delete cache[rel];
  // Native size of each original, so a later replacement can keep the display size (see prevCache).
  for (const rel of Object.keys(cache)) { sizes.delete(rel); const d = await sizeOf(rel).catch(() => null); if (d) Object.assign(cache[rel], { w: d.w, h: d.h }); }
  const sorted = Object.fromEntries(Object.keys(cache).sort().map((k) => [k, cache[k]]));
  if (JSON.stringify(sorted) !== cacheBefore && Object.keys(sorted).length) {
    fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
    fs.writeFileSync(CACHE_FILE, `${JSON.stringify(sorted, null, 1)}\n`);
  }
}
const typeBad = typeAudit();
for (const b of typeBad) console.warn(`${CHECK ? '' : 'WARN: '}image-set() type() does not match the extension: ${b}`);
for (const b of missingSources) console.warn(`${CHECK ? '' : 'WARN: '}${b}`);
if (CHECK && (changed || wouldWrite || shrinkable || pngConvertible || typeBad.length || missingSources.size)) process.exit(1);

/* A <picture> (or a bare <img>) for one image. `indent` is the line's indentation when the element
 * starts a line (null inline); `block` keeps the multi-line layout, else it stays on one line. */
/* Images that stay a plain <img> (no <picture>, no AVIF): stub-page logos and header/footer logos.
 * `pageHtml` is the page as read; `str`/`off` locate the tag in the text being rewritten (default: pageHtml). */
function stubPage(page, pageHtml, img) {
  return !/<nav\b/i.test(pageHtml) && (pageHtml.match(/<img\b/gi) || []).length <= 3 && (/^(main|thank|thanks|thank-you|licen[cs]e|404|success|error|offline)\.html?$/i.test(path.basename(page)) || /logo/i.test(img) || /colorlib\.com/i.test(pageHtml));
}
function plainImg(page, pageHtml, img, off, str = pageHtml) {
  return stubPage(page, pageHtml, img) || isLogoImg(img, str, off);
}
/* Header/footer logos stay a plain <img> on every page (no <picture>): the img itself says logo, or it sits inside
 * an open .logo / .navbar-brand / .footer-logo / .site-logo / .brand element (Cassi). Same rule as the gate. */
function isLogoImg(img, html, at) {
  // (inside the function: top-level code calls this before a module-level const would be initialised)
  const LOGO_CLASS = /(?:^|\s)(?:[\w-]*logo[\w-]*|navbar-brand|site-brand|brand-logo)(?:\s|$)/i;
  if (/\b(?:class|src|alt|id)="[^"]*\blogo\b/i.test(img) || /\b(?:class|src|alt|id)="[^"]*[-_]logo\b|logo[-_]/i.test(img)) return true;
  const before = html.slice(Math.max(0, at - 500), at);
  // A bare `brand` class counts only on a link/heading (a.brand): a portfolio filter category `.item.brand` (Finances'
  // gallery) or a `.brand-carousel` is not a logo, and its photos lost their <picture>.
  const m = [...before.matchAll(/<(a|div|span|figure|h1|p)\b[^>]*class="([^"]*)"[^>]*>/gi)].filter((x) => LOGO_CLASS.test(x[2]) || (/^(a|h1)$/i.test(x[1]) && /(?:^|\s)brand(?:\s|$)/i.test(x[2]))).pop();
  if (!m) return false;
  return !new RegExp(`</${m[1]}>`, 'i').test(before.slice(m.index + m[0].length));
}
/* srcset candidates of an <img>: [{ url, d: '500w' | '2x' | '' }] (local rasters only). */
function srcsetOf(img) {
  const v = attr(img, 'srcset'); if (!v) return [];
  return v.split(',').map((c) => c.trim().split(/\s+/)).filter((p) => p[0]).map(([url, d = '']) => ({ url, d }));
}
/* The largest candidate (by w, else x) and its density: width/height come from it (Wordsmith). */
function largestOf(img) {
  const c = srcsetOf(img).filter((x) => isLocalRaster(x.url));
  if (!c.length) return null;
  const num = (x) => parseFloat(x.d) || 1;
  const best = c.slice().sort((a, b) => num(b) - num(a))[0];
  return { url: best.url, density: /x$/.test(best.d) ? num(best) : 1 };
}
function wrap(indent, img, block) {
  const src = attr(img, 'src');
  const lead = indent ?? '';
  if (!isLocalRaster(src)) return lead + img;
  const big = largestOf(img);
  const sizeRef = big ? `${big.url}${big.density !== 1 ? `@${big.density}x` : ''}` : src;
  const tag = img.includes('data-img-size') ? img : img.replace(/\s*\/?>$/, ` data-img-size="${sizeRef}">`);
  if (!hasAvif(src)) return lead + tag;
  // A full AVIF srcset when every candidate has one (same descriptors, same sizes), else the src's AVIF.
  const cands = srcsetOf(img);
  const full = cands.length && cands.every((x) => isLocalRaster(x.url) && hasAvif(x.url));
  const set = full ? cands.map((x) => `${avifOf(x.url)}${x.d ? ' ' + x.d : ''}`).join(', ') : avifOf(src);
  const sizes = full && attr(img, 'sizes') ? ` sizes="${attr(img, 'sizes')}"` : '';
  const source = `<source srcset="${set}"${sizes} type="image/avif">`;
  if (!block || indent === null) return `${lead}<picture>${source}${tag}</picture>`;
  return `${lead}<picture>\n${lead}  ${source}\n${lead}  ${tag}\n${lead}</picture>`;
}

/* The src of the <img> at the same position (n-th <img> of the page) in the import commit's copy of `page`, when
 * both versions have the same number of <img>s and that src differs from `ref`; else null. */
function importSrcAt(page, html, at, ref) {
  try {
    if (importDims.root === undefined) importDims(null);
    if (!importDims.root) return null;
    const old = execFileSync('git', ['-C', ROOT, 'show', `${importDims.root}:${page}`], { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 26 }).toString();
    const oldImgs = [...old.matchAll(/<img\b[^>]*>/gi)].map((x) => attr(x[0], 'src') || '');
    const nowImgs = [...html.matchAll(/<img\b[^>]*>/gi)].map((x) => attr(x[0], 'src') || '');
    const k = (html.slice(0, at).match(/<img\b/gi) || []).length;
    const j = alignedIndex(oldImgs, nowImgs, k);
    const src = j == null ? null : oldImgs[j];
    return src && src !== ref && isLocalRaster(src) ? src : null;
  } catch { return null; }
}
/* The full selectors of the rule around `offset` (Sass nesting resolved: `&` takes the parent, else descendant; @-rules
 * such as @media/@include skipped). Selectors with interpolation, placeholders or pseudo-elements are left out. */
function fullSelectors(src, offset) {
  const chain = []; let depth = 0;
  for (let i = offset - 1; i >= 0; i--) {
    const c = src[i];
    if (c === '}') { if (src[i - 1] !== '#' && !/#\{[^}]*$/.test(src.slice(Math.max(0, i - 80), i))) depth++; }
    else if (c === '{') {
      if (src[i - 1] === '#') continue;
      if (depth === 0) { const start = Math.max(src.lastIndexOf('}', i - 1), src.lastIndexOf(';', i - 1), src.lastIndexOf('{', i - 1)) + 1; chain.push(src.slice(start, i)); }
      else depth--;
    }
  }
  const clean = (x) => x.replace(/\/\*[\s\S]*?\*\//g, '').split('\n').filter((l) => !/^\s*\/\//.test(l)).join(' ').replace(/\s+/g, ' ').trim();
  let cur = [''];
  for (const raw of chain.reverse()) {
    const sel = clean(raw);
    if (!sel || sel.startsWith('@')) continue;
    if (/#\{|%|^(from|to|\d+%)$/.test(sel)) return [];
    cur = cur.flatMap((p) => sel.split(',').map((x) => x.trim()).filter(Boolean).map((x) => (x.includes('&') ? x.replace(/&/g, p) : (p ? `${p} ${x}` : x))));
  }
  return cur.map((x) => x.trim()).filter((x) => x && !/::|:(before|after)\b|&/.test(x));
}
/* Merge `sels` into KitConfig.avifFallback.selectors (see 2b). */
function syncAvifSelectors(sels) {
  const js = textFiles().filter((f) => /\.m?js$/i.test(f));
  const CFG = /(avifFallback\s*:\s*\{[^{}]*?selectors\s*:\s*\[)([^\]]*)(\])/;
  const quoted = (body) => [...body.matchAll(/(['"])((?:(?!\1).)*)\1/g)].map((x) => x[2]);
  const owner = js.find((f) => CFG.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  if (owner) {
    const t = fs.readFileSync(path.join(ROOT, owner), 'utf8');
    const have = quoted(CFG.exec(t)[2]);
    const add = sels.filter((x) => !have.includes(x));
    if (!add.length) return;
    write(path.join(ROOT, owner), t.replace(CFG, (m, a, body, z) => `${a}${[...have, ...add].map((x) => `'${x.replace(/'/g, "\\'")}'`).join(', ')}${z}`), t);
    console.log(`  ${owner}: KitConfig.avifFallback.selectors + ${add.join(', ')}`);
    return;
  }
  // No config yet: avif-selectors.js beside the template's scripts, loaded before every avif-fallback.js <script>.
  const tagRe = /<script\b[^>]*\ssrc="([^"]*avif-fallback(?:\.min)?\.js[^"]*)"[^>]*><\/script>/i;
  const loader = pages.map((p) => [p, fs.readFileSync(path.join(ROOT, p), 'utf8')]).find(([, h]) => tagRe.test(h));
  let dir = loader ? path.posix.dirname(tagRe.exec(loader[1])[1].split(/[?#]/)[0]) : (fs.existsSync(path.join(ROOT, 'assets/js')) ? 'assets/js' : 'js');
  if (path.posix.basename(dir) === 'kit') dir = path.posix.dirname(dir);
  const file = `${dir === '.' ? '' : `${dir}/`}avif-selectors.js`;
  if (!loader) { console.warn(`WARN: stylesheet backgrounds in image-set() (${sels.join(', ')}) need KitConfig.avifFallback.selectors, and no page loads avif-fallback.js as its own <script>: set them in the kit config the bundle imports first (window.KitConfig = { avifFallback: { selectors: [...] } }).`); return; }
  const body = `// Written by tools/images.mjs: stylesheet backgrounds in image-set() that kit avif-fallback.js must check.
window.KitConfig = window.KitConfig || {};
window.KitConfig.avifFallback = Object.assign({}, window.KitConfig.avifFallback);
window.KitConfig.avifFallback.selectors = Array.from(new Set((window.KitConfig.avifFallback.selectors || []).concat(${JSON.stringify(sels).replace(/"/g, "'").replace(/,/g, ', ')})));
`;
  const prev = fs.existsSync(path.join(ROOT, file)) ? fs.readFileSync(path.join(ROOT, file), 'utf8') : '';
  if (!CHECK) fs.mkdirSync(path.dirname(path.join(ROOT, file)), { recursive: true });
  write(path.join(ROOT, file), body, prev);
  for (const p of pages) {
    const f = path.join(ROOT, p); const h = fs.readFileSync(f, 'utf8'); const m = tagRe.exec(h);
    if (!m || h.includes('avif-selectors.js')) continue;
    const ind = /([ \t]*)$/.exec(h.slice(0, m.index))[1];
    const q = /\?[^"]*$/.exec(m[1]); const rel = path.posix.relative(path.posix.dirname(p), file) + (q ? q[0] : '');
    write(f, `${h.slice(0, m.index)}<script src="${rel}"></script>\n${ind}${h.slice(m.index)}`, h);
  }
}
/* loading="lazy" on every <img> below the fold (Auction shipped 40 eager gallery photos). The fold is conservative:
 * everything before the THIRD <section> after the header (hero + the band under it; a page with one or two sections
 * stays eager), or the first three <img>s on a page without sections, stays eager; an <img> with loading= or fetchpriority= is left as authored. --no-lazy skips it. */
function lazyBelowFold(html) {
  const body = Math.max(0, html.search(/<body\b/i));
  const headEnd = html.indexOf('</header>', body);
  const from = headEnd >= 0 ? headEnd : body;
  const secs = [...html.slice(from).matchAll(/<section\b/gi)].map((x) => from + x.index);
  let fold;
  if (secs.length >= 3) fold = secs[2];
  else if (secs.length) fold = Infinity;
  else { const imgs = [...html.slice(body).matchAll(/<img\b/gi)].map((x) => body + x.index); fold = imgs.length > 3 ? imgs[3] : Infinity; }
  return html.replace(/<img\b[^>]*>/gi, (tag, off) => (off < fold || /\s(?:loading|fetchpriority)=/i.test(tag) ? tag : tag.replace(/\s*(\/?)>$/, (x, sl) => ` loading="lazy"${sl ? ' /' : ''}>`)));
}
/* Same photo under another raster extension in the import commit: x.jpg ← x.png / x.jpeg; x-photo.jpg ← x.png. */
function sameStemAlts(rel) {
  if (!rel || !/\.(jpe?g|png)$/i.test(rel)) return [];
  const stem = rel.replace(/\.(jpe?g|png)$/i, '');
  const out = ['.png', '.jpg', '.jpeg', '.PNG', '.JPG'].map((e) => stem + e).filter((x) => x !== rel);
  if (/-photo$/.test(stem)) out.push(stem.replace(/-photo$/, '.png'));
  return out;
}
async function firstDims(list) { for (const r of list) { const d = await importDims(r); if (d) return d; } return null; }
/* The import-page <img> index that new <img> `k` stands in for: unchanged srcs are anchors (longest common
 * subsequence); between two anchors with the same number of <img>s on both sides they pair by position. Images
 * added or removed elsewhere on the page (a slider clone, a new section) no longer stop the lookup (Cake avatars). */
export function alignedIndex(oldList, newList, k) {
  if (oldList.length === newList.length && oldList.length > 0) return k < oldList.length ? k : null;
  const n = oldList.length, m = newList.length;
  if (!n || !m || n * m > 4e6) return null;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = oldList[i] === newList[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const pairs = [[-1, -1]];
  for (let i = 0, j = 0; i < n && j < m;) {
    if (oldList[i] === newList[j]) { pairs.push([i, j]); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  pairs.push([n, m]);
  for (let p = 0; p < pairs.length - 1; p++) {
    const [i0, j0] = pairs[p], [i1, j1] = pairs[p + 1];
    if (k === j0) return i0 >= 0 ? i0 : null;
    if (k > j0 && k < j1) return i1 - i0 === j1 - j0 ? i0 + (k - j0) : null;
  }
  return null;
}
/* Pixel size of `rel` in the template's import commit (git root commit), or null. */
async function importDims(rel) {
  // state on the function: a module-level `let` below the top-level code that calls this is still in its TDZ
  try {
    if (importDims.root === undefined) importDims.root = execFileSync('git', ['-C', ROOT, 'rev-list', '--max-parents=0', 'HEAD'], { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim().split('\n')[0] || null;
    if (!importDims.root || !rel) return null;
    const buf = execFileSync('git', ['-C', ROOT, 'show', `${importDims.root}:${rel}`], { stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 });
    const m = await sharp(buf).metadata(); return m.width && m.height ? { w: m.width, h: m.height } : null;
  } catch { return null; }
}
/* width/height attributes stretch an <img> whose CSS sets a width but no height (comment avatars, Book-keeping):
 * the height attribute then wins. Warn when no stylesheet has `img { height: auto }` and list img rules that set
 * width without height. */
function heightAutoCheck() {
  const sheets = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      if (/^(\.git|node_modules|vendor|kit|\.sass-cache|tools)$/.test(e.name)) continue;
      const r = dir ? `${dir}/${e.name}` : e.name;
      if (e.isDirectory()) walk(r); else if (/\.(css|s[ac]ss)$/i.test(e.name) && !/\.min\.css$/i.test(e.name)) sheets.push(r);
    }
  };
  walk('');
  let global = false; const risky = [], capped = [];
  for (const f of sheets) {
    const src = fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of src.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
      const sels = m[1].split(',').map((x) => x.trim());
      const body = m[2];
      if (sels.some((x) => /^(?::where\()?img(?:\[[^\]]*\])*\)?$/i.test(x)) && /(?:^|;|\s)height\s*:\s*auto/i.test(body)) global = true;
      const imgSel = sels.filter((x) => /(?:^|[\s>+~])img(?:[.:#\[][^\s]*)?$/i.test(x));
      if (imgSel.length && /(?:^|;|\s)width\s*:\s*(?!auto|100%|inherit)[\d.]/i.test(body) && !/(?:^|;|\s)height\s*:/i.test(body)) risky.push(`${f}: ${imgSel[0]}`);
      // A max-height on an image without a CSS width (Arcade's logos/thumbs): before, the browser derived the width from
      // the clamped height; with a width attribute the box keeps the attribute's width and the photo is squashed.
      // `.img-fluid`/`.card-img` count as image selectors here (themes restyle them: `.img-fluid { width: 100% }`).
      const imgLike = sels.filter((x) => /(?:^|[\s>+~])img(?:[.:#\[][^\s]*)?$|\.(?:img-fluid|img-responsive|card-img(?:-top)?)$/i.test(x));
      if (imgLike.length && /(?:^|;|\s)max-height\s*:\s*(?!none)[\d.]/i.test(body) && !/(?:^|;|\s)(?:width\s*:|object-fit\s*:\s*(?:cover|contain))/i.test(body)) capped.push(`${f}: ${imgLike[0]}`);
      if (!global && imgLike.length && /(?:^|;|\s)width\s*:\s*100%/i.test(body) && !/(?:^|;|\s)height\s*:/i.test(body)) risky.push(`${f}: ${imgLike[0]}`);
    }
  }
  if (capped.length) console.warn(`WARN: img rules cap the height (max-height) but set no width: a width attribute now keeps its full width and squashes the image — add \`width: auto\` to: ${[...new Set(capped)].slice(0, 6).join('; ')}${capped.length > 6 ? '; …' : ''}`);
  if (!global) console.warn('WARN: <img>s got width/height attributes but no stylesheet has `img { height: auto }` — add it (or a theme width rule stretches them).');
  if (risky.length) console.warn(`WARN: img rules set a width without a height (the height attribute now applies; add height: auto): ${[...new Set(risky)].slice(0, 6).join('; ')}${risky.length > 6 ? '; …' : ''}`);
}
