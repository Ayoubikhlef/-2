#!/usr/bin/env node
/**
 * Colorlib kit: icon-css.mjs — Lucide icons for CSS-drawn glyphs (copy into a template as
 * tools/icon-css.mjs; `"icons:css": "node tools/icon-css.mjs"` in package.json).
 *
 * An icon font drawn from CSS (`::after { font-family: FontAwesome; content: "\f107" }`, list
 * bullets, accordion chevrons, slider arrows) becomes a mask image painted in the text colour:
 *
 *   .accordion-button::after { content: ""; display: inline-block; width: 1em; height: 1em;
 *     background-color: currentColor;
 *     -webkit-mask: var(--i-chevron-down) no-repeat center / contain;
 *             mask: var(--i-chevron-down) no-repeat center / contain; }
 *
 * This tool writes the custom properties, one small URL-encoded SVG data URI per icon (black
 * stroke, which is what a mask needs; the colour comes from background-color):
 *
 *   :root { --i-chevron-down: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' …"); }
 *
 *   node tools/icon-css.mjs                     # write css/icon-masks.css (or icons.config.json "cssOut")
 *   node tools/icon-css.mjs check:1.5 x         # also these names (name[:stroke], or var=name[:stroke])
 *   node tools/icon-css.mjs --out -             # print instead of writing
 *   node tools/icon-css.mjs --check             # write nothing; exit 1 if the file is out of date
 *   options: --root dir   --stroke 1.5 (default stroke, else icons.config.json "cssStroke", else 2)
 *
 * Names come from every `var(--i-NAME)` in the template's own CSS, SCSS and HTML (<style> and
 * style="" too; comments, .min.css, vendor/, tools/ and node_modules/ excluded), icons.config.json "css", and the command line. The stroke
 * is baked into each data URI (a mask has no --icon-stroke); give a name its own weight with
 * "check:1.5", or a second variable with "check-thin=check:1.25". An unknown name fails the run.
 *
 * icons.config.json (shared with icons.mjs):
 *   { "css": ["chevron-down", "check:1.5", "next=arrow-right:1.25", "circle-fill=circle:fill"],  // or { "name", "stroke", "var", "fill" }
 *     "cssStroke": 1.5, "cssOut": "assets/css/icon-masks.css",
 *     "aliases": { "phone": "phone-call" }, "dirs": ["img/icons"] }
 *
 * Icon source, first found: "dirs", node_modules/lucide-static/icons, vendor/lucide-static/<v>/icons
 * in the template or next to this tool's folder (the kit's copy).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const ROOT = path.resolve(opt('--root') || process.cwd());
const OUT_ARG = opt('--out');
const STROKE_ARG = opt('--stroke');
const CHECK = args.includes('--check');
const cli = args.filter((a) => !a.startsWith('--'));

function fail(msg) { console.error(`icon-css: ${msg}`); process.exit(1); }

const configFile = path.join(ROOT, 'icons.config.json');
let config = {};
if (fs.existsSync(configFile)) {
  try { config = JSON.parse(fs.readFileSync(configFile, 'utf8')); } catch (e) { fail(`icons.config.json is not valid JSON: ${e.message}`); }
}
const aliases = config.aliases || {};
const DEFAULT_STROKE = Number(STROKE_ARG ?? config.cssStroke ?? 2);
if (!(DEFAULT_STROKE > 0)) fail(`bad default stroke "${STROKE_ARG ?? config.cssStroke}"`);
const OUT = OUT_ARG === '-' ? null : path.resolve(ROOT, OUT_ARG || config.cssOut || 'css/icon-masks.css');

function lucideDir() {
  const nm = path.join(ROOT, 'node_modules', 'lucide-static', 'icons');
  if (fs.existsSync(nm)) return { dir: nm, version: JSON.parse(fs.readFileSync(path.join(nm, '..', 'package.json'), 'utf8')).version };
  for (const base of [path.join(ROOT, 'vendor', 'lucide-static'), path.join(HERE, '..', 'vendor', 'lucide-static')]) {
    if (!fs.existsSync(base)) continue;
    const v = fs.readdirSync(base).filter((d) => fs.existsSync(path.join(base, d, 'icons'))).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).at(-1);
    if (v) return { dir: path.join(base, v, 'icons'), version: v };
  }
  return null;
}
const lucide = lucideDir();
if (!lucide) fail('Lucide icons not found. Run `npm install` (devDependency "lucide-static": "1.49.0"), or copy the kit\'s vendor/lucide-static/<version>/ into vendor/.');
const dirs = [...(config.dirs || []).map((d) => path.resolve(ROOT, d)), lucide.dir];
const findSvg = (name) => dirs.map((d) => path.join(d, `${name}.svg`)).find((f) => fs.existsSync(f));

/* ------------------------------------------------------------------ which icons */

/** "var=name:stroke" | "name:stroke" | "name" | "var=name:fill" | { name, stroke, var, fill } → { v, name, stroke, fill }
 * `:fill` paints the shape solid (Font Awesome's solid circle/heart/star drawn from CSS: a checked radio's dot,
 * Cryptocurrency), stroke included so it keeps Lucide's outline size. */
function entry(e, where) {
  if (typeof e === 'object' && e) return { v: e.var || e.name, name: e.name, stroke: e.stroke ?? null, fill: !!e.fill, where };
  const m = /^(?:([a-z0-9-]+)=)?([a-z0-9-]+)(?::([\d.]+|fill))?$/.exec(String(e).trim());
  if (!m) fail(`cannot read "${e}" (${where}); write name, name:1.5, var=name:1.5 or var=name:fill`);
  const fill = m[3] === 'fill';
  return { v: m[1] || m[2], name: m[2], stroke: m[3] && !fill ? Number(m[3]) : null, fill, where };
}
const wanted = new Map();
function want(e) {
  const old = wanted.get(e.v);
  // Config and command-line entries override a name found in the CSS; two different ones fail.
  if (old && old.where !== 'css' && (old.name !== e.name || !!old.fill !== !!e.fill || (old.stroke ?? DEFAULT_STROKE) !== (e.stroke ?? DEFAULT_STROKE))) {
    fail(`--i-${e.v} is defined twice: ${old.name}:${old.stroke ?? DEFAULT_STROKE} (${old.where}) and ${e.name}:${e.stroke ?? DEFAULT_STROKE} (${e.where})`);
  }
  if (!old || old.where === 'css') wanted.set(e.v, e);
}

const SKIP = new Set(['node_modules', 'vendor', '.git', 'tools']);
function cssFiles(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || (e.isDirectory() && SKIP.has(e.name))) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) cssFiles(p, out);
    else if (/\.(s?css|html?)$/i.test(e.name) && !/\.min\.css$/i.test(e.name) && p !== OUT) out.push(p);
  }
  return out.sort();
}
const used = new Map();   // var name → first file that uses it
for (const f of cssFiles(ROOT)) {
  const css = fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '');
  for (const m of css.matchAll(/var\(\s*--i-([a-z0-9]+(?:-[a-z0-9]+)*)\s*[,)]/g)) if (!used.has(m[1])) used.set(m[1], path.relative(ROOT, f));
}
for (const [v, f] of used) want({ v, name: v, stroke: null, where: 'css' });
for (const e of config.css || []) want(entry(e, 'icons.config.json'));
for (const e of cli) want(entry(e, 'command line'));

/* ------------------------------------------------------------------ data URIs */

/** Lucide's SVG as a compact mask image: black stroke, the given width, single quotes, URL-encoded. */
function maskUri(svg, stroke, fill = false) {
  let body = svg.replace(/<!--[\s\S]*?-->/g, '').replace(/<\?xml[\s\S]*?\?>/, '').trim();
  const root = /<svg\b([^>]*)>/i.exec(body);
  if (!root) throw new Error('not an SVG');
  const own = {};
  for (const m of root[1].matchAll(/([\w:-]+)\s*=\s*("([^"]*)"|'([^']*)')/g)) own[m[1]] = m[3] ?? m[4];
  const custom = !/\blucide\b/.test(own.class || '') && own.fill && own.fill !== 'none';
  const attrs = {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: own.viewBox || '0 0 24 24',
    // A filled custom icon keeps its fill; Lucide's line icons are strokes.
    ...(custom ? { fill: 'black' } : { fill: fill ? 'black' : 'none', stroke: 'black', 'stroke-width': String(stroke), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
  };
  let inner = body.slice(root.index + root[0].length, body.lastIndexOf('</svg>'));
  inner = inner.replace(/\s+/g, ' ').replace(/>\s+</g, '><').replace(/\s*\/>/g, '/>').trim()
    .replace(/currentColor/g, 'black').replace(/="([^"]*)"/g, "='$1'");
  const out = `<svg ${Object.entries(attrs).map(([k, v]) => `${k}='${v}'`).join(' ')}>${inner}</svg>`;
  // Bootstrap's encoding: only what breaks a CSS url("…") or a data URL is escaped.
  return 'data:image/svg+xml,' + out.replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3c').replace(/>/g, '%3e').replace(/"/g, '%22');
}

const unknown = [];
const lines = [];
for (const [v, e] of [...wanted].sort((a, b) => a[0].localeCompare(b[0]))) {
  const target = aliases[e.name] || e.name;
  const file = findSvg(target);
  if (!file) { unknown.push(`--i-${v}: ${e.name} (${e.where === 'css' ? used.get(v) : e.where})`); continue; }
  const stroke = e.stroke ?? DEFAULT_STROKE;
  lines.push(`  --i-${v}: url("${maskUri(fs.readFileSync(file, 'utf8'), stroke, e.fill)}");`);
}
if (unknown.length) {
  const known = fs.readdirSync(lucide.dir).map((f) => f.replace(/\.svg$/, ''));
  const hint = (n) => {
    const words = n.split('-');
    const close = known.filter((k) => k.includes(n) || (k.length > 3 && n.includes(k)) || words.some((w) => w.length > 2 && k.split('-').includes(w))).slice(0, 5);
    return close.length ? ` (did you mean: ${close.join(', ')}?)` : '';
  };
  fail(`unknown icon name(s), nothing written (see lucide.dev/icons):\n${unknown.map((u) => `  ${u}${hint(u.split(': ')[1].split(' ')[0])}`).join('\n')}`);
}

const text = lines.length ? [
  `/*! Icon masks: Lucide ${lucide.version} (ISC) as CSS mask images, written by icon-css.mjs; re-run it, do not edit.`,
  ' * Paint one in the text colour: background-color: currentColor; mask: var(--i-NAME) no-repeat center / contain;',
  ' * (plus -webkit-mask for Chrome < 120), or <span class="ico-mask" style="--ico: var(--i-NAME)"></span> (icons.css). */',
  ':root {', ...lines, '}', ''].join('\n') : '';

if (!OUT) { process.stdout.write(text); process.exit(0); }
const rel = path.relative(ROOT, OUT);
const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
if (CHECK) {
  if ((current ?? '') !== text) fail(`${rel} is out of date (run node tools/icon-css.mjs)`);
  console.log(`icon-css: ${rel} is up to date (${lines.length} icon(s))`);
  process.exit(0);
}
if (!lines.length) {
  if (current !== null) { fs.rmSync(OUT); console.log(`icon-css: no --i-* icon is used; removed ${rel}`); }
  else console.log('icon-css: no --i-* icon is used; nothing to write');
  process.exit(0);
}
if (current === text) { console.log(`icon-css: ${rel} unchanged (${lines.length} icon(s))`); process.exit(0); }
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, text);
console.log(`icon-css: wrote ${rel}: ${lines.length} icon(s), ${text.length} bytes`);
