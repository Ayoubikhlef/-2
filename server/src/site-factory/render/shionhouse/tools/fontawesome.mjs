#!/usr/bin/env node
/**
 * Brand-logo build: `npm run icons:fa` (canonical copy: colorlib-premium-upgrade tools/template/fontawesome.mjs)
 *
 * The social logos are Font Awesome Free Brands (Lucide draws no brand logos). This builds a
 * subset with only the logos the pages use, from the npm package (devDependency
 * @fortawesome/fontawesome-free), into vendor/fontawesome/7.3.1/:
 *   css/fontawesome.subset.css   FA's base rule, the Brands @font-face rule and one rule per
 *                                logo listed below, under FA's own licence banner
 *   webfonts/fa-brands-400.woff2 the listed glyphs only (the full font is about 115 KB)
 *   LICENSE.txt
 *
 * The logos are the `fa-<name>` classes the pages use that Font Awesome Brands defines (found automatically);
 * BRANDS adds more by name (without "fa-"). The template name comes from package.json (displayName, else name).
 * Every other icon is Lucide (npm run icons). Needs Python fontTools with brotli:
 * `pip install fonttools brotli`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const BRANDS = []; // extra logos no page names yet

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PKG = path.join(ROOT, 'node_modules/@fortawesome/fontawesome-free');
const version = JSON.parse(fs.readFileSync(path.join(PKG, 'package.json'), 'utf8')).version;
const OUT = path.join(ROOT, 'vendor/fontawesome', version);
const read = (f) => fs.readFileSync(path.join(PKG, f), 'utf8').replace(/\r\n/g, '\n');
let NAME = path.basename(ROOT);
try { const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')); NAME = pkg.displayName || pkg.name || NAME; } catch { /* no package.json */ }
const pagesHtml = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') || /^(node_modules|vendor|tools)$/.test(e.name)) continue;
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f); else if (/\.html?$/i.test(e.name)) pagesHtml.push(fs.readFileSync(f, 'utf8'));
  }
})(ROOT);

const core = read('css/fontawesome.css');
const brands = read('css/brands.css');
const banner = core.match(/^\/\*![\s\S]*?\*\/\n/)[0];
// The base rule and the ::before content rules, up to the first modifier (.fa-1x).
const base = core.slice(banner.length, core.indexOf('.fa-1x {'));
// Brands: the custom properties, @font-face and .fab rule, up to the first icon.
const brandsHead = brands.slice(banner.length, brands.indexOf('\n.fa-', brands.indexOf('.fa-classic.fa-brands')) + 1);

const used = new Set(pagesHtml.flatMap((h) => [...h.matchAll(/\bfa-([a-z0-9-]+)/g)].map((m) => m[1])));
for (const name of used) if (!BRANDS.includes(name) && new RegExp(`\\n\\.fa-${name} \\{\\n  --fa: "`).test(brands)) BRANDS.push(name);
BRANDS.sort();
if (!BRANDS.length) throw new Error('no Font Awesome Brands class (fa-facebook-f, fa-x-twitter, …) found in the pages and BRANDS is empty');
const out = [banner.trimEnd(), `/* Subset for ${NAME}: built by tools/fontawesome.mjs (npm run icons:fa) from @fortawesome/fontawesome-free. */`, base.trimEnd(), brandsHead.trimEnd()];
const codepoints = [];
for (const name of BRANDS) {
  const m = new RegExp(`\\n\\.fa-${name} \\{\\n  --fa: "(\\\\[0-9a-f]+)";\\n\\}\\n`).exec(brands);
  if (!m) throw new Error(`fa-${name} not found in Font Awesome ${version} Brands`);
  out.push(m[0].slice(1).trimEnd());
  codepoints.push('U+' + m[1].slice(1));
}

fs.mkdirSync(path.join(OUT, 'css'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'webfonts'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'css/fontawesome.subset.css'), out.join('\n\n') + '\n');
fs.copyFileSync(path.join(PKG, 'LICENSE.txt'), path.join(OUT, 'LICENSE.txt'));
execFileSync('python3', ['-m', 'fontTools.subset', path.join(PKG, 'webfonts/fa-brands-400.woff2'),
  `--unicodes=${codepoints.join(',')}`, '--flavor=woff2', '--layout-features=', '--no-hinting',
  `--output-file=${path.join(OUT, 'webfonts/fa-brands-400.woff2')}`], { stdio: 'inherit' });
console.log(`logos: ${BRANDS.join(', ')}`);
console.log(`fa-brands-400.woff2: ${codepoints.length} glyphs, ${fs.statSync(path.join(OUT, 'webfonts/fa-brands-400.woff2')).size} bytes`);
console.log(`Font Awesome ${version} Brands subset written to ${path.relative(ROOT, OUT)}/`);
