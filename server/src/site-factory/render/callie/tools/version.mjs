#!/usr/bin/env node
/**
 * Canonical version stamper for templates (copy to <template>/tools/version.mjs, npm script "stamp";
 * never name the script "version", which npm runs during `npm version`).
 *
 *   node tools/version.mjs [--check]
 *
 * - `?v=<version>` on every local CSS/JS reference (href/src) in every HTML page, subfolders included
 *   (not vendor/, node_modules/, tools/, scss/);
 * - exactly one `<meta name="generator" content="<Name> <version>">` per page, whatever the attribute
 *   order of an existing tag (`content=… name="generator"` was left in place next to a new one by
 *   Classic's copy) and with duplicates removed;
 * - a `/*! <Name> <version> | https://colorlib.com *\/` banner on top of the built first-party CSS/JS
 *   (the outputs package.json scripts name: sass targets and esbuild --outfile=), replacing an older banner of ours and never a
 *   third-party bang comment.
 * Name = package.json displayName, else the name in Title Case. Idempotent; --check exits 1 when a run
 * would change a file.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
const VERSION = pkg.version;
const NAME = pkg.displayName || pkg.name.split(/[-_]/).map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
const CHECK = process.argv.includes('--check');
const SKIP = new Set(['node_modules', 'vendor', 'tools', 'scss', 'sass', '.git', 'kit', 'fonts', 'includes']);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const walk = (d, test, out = []) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name.startsWith('.') || SKIP.has(e.name)) continue;
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f, test, out); else if (test(f)) out.push(f);
  }
  return out;
};

let changed = 0;
const write = (file, before, after) => {
  if (before === after) return;
  changed++;
  if (CHECK) console.log(`stale: ${path.relative(ROOT, file)}`); else fs.writeFileSync(file, after);
};

const GENERATOR = /<meta\s+(?:name=(["'])generator\1\s+content=(["'])[^"']*\2|content=(["'])[^"']*\3\s+name=(["'])generator\4)\s*\/?>/gi;
for (const file of walk(ROOT, f => /\.html?$/i.test(f))) {
  const before = fs.readFileSync(file, 'utf8');
  let html = before.replace(/\b(href|src)=(["'])([^"'#?]+\.(?:css|js))(?:\?[^"'#]*)?\2/g, (m, attr, q, url) =>
    /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url) ? m : `${attr}=${q}${url}?v=${VERSION}${q}`);
  const meta = `<meta name="generator" content="${NAME} ${VERSION}">`;
  let first = true;
  if (GENERATOR.test(html)) {
    GENERATOR.lastIndex = 0;
    html = html.replace(GENERATOR, () => (first ? (first = false, meta) : ''));
    html = html.replace(/\n[ \t]*\n([ \t]*<meta name="generator")/, '\n$1');
  } else if (/<meta\s+name=["']viewport["'][^>]*>/i.test(html)) {
    html = html.replace(/(\n?([ \t]*)<meta\s+name=["']viewport["'][^>]*>)/i, `$1\n$2${meta}`);
  } else if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, `  ${meta}\n</head>`);
  else if (/<head\b[^>]*>/i.test(html)) html = html.replace(/<head\b[^>]*>/i, m => `${m}\n${meta}`);
  else if (/<html\b[^>]*>/i.test(html)) html = html.replace(/<html\b[^>]*>/i, m => `${m}\n${meta}`);
  else html = `${meta}\n${html}`;
  write(file, before, html);
}

const BANNER = `/*! ${NAME} ${VERSION} | https://colorlib.com */`;
const own = new RegExp(`^/\\*! ${esc(NAME)} \\d+\\.\\d+\\.\\d+[^*]*\\*/\\n?`);
// Built first-party files: the outputs named in package.json scripts (sass in:out / in out, esbuild --outfile=).
const outs = new Set(), sassIn = new Set();
for (const cmd of Object.values(pkg.scripts || {})) {
  for (const m of cmd.matchAll(/--outfile=(\S+)/g)) outs.add(m[1]);
  // esbuild --outdir=dir a.css b.js → dir/a.css, dir/b.js (no --entry-names support: default [name])
  for (const part of cmd.split(/&&|;|\|\|/)) {
    const od = /--outdir=(\S+)/.exec(part); if (!od || !/\besbuild\b/.test(part)) continue;
    // --out-extension:.css=.min.css (ShionHouse: the banner never reached *.min.css)
    const ext = {}; for (const m of part.matchAll(/--out-extension:(\.\w+)=(\S+)/g)) ext[m[1]] = m[2];
    for (const t of part.split(/\s+/).filter(t => /\.(css|js|mjs|ts)$/.test(t) && !t.startsWith('-'))) {
      const base = path.basename(t).replace(/\.(mjs|ts)$/, '.js'); const e = path.extname(base);
      outs.add(`${od[1].replace(/\/+$/, '')}/${base.slice(0, -e.length)}${ext[e] || e}`);
    }
  }
  for (const m of cmd.matchAll(/\bsass\b[^&|;]*?\s(\S+\.s[ac]ss)[ :](\S+\.css)/g)) { outs.add(m[2]); sassIn.add(m[1]); }
}
if (!outs.size) ['css/style.css', 'css/style.min.css', 'js/main.min.js'].forEach(f => outs.add(f));
const built = [...outs].map(f => path.join(ROOT, f)).filter(f => fs.existsSync(f) && /\.(css|js)$/.test(f));
for (const file of built) {
  const before = fs.readFileSync(file, 'utf8');
  let charset = '';
  const src = before.replace(/^﻿/, '').replace(/^@charset "UTF-8";\n?/, m => { charset = m; return ''; });
  write(file, before, `${charset}${BANNER}\n${src.replace(own, '')}`);
}
// The banner also heads each .scss entry, so `npm run css` emits it and a build followed by the stamp changes nothing
// (Tulen: style.css lost the banner on every build and the stamp rewrote it each time). A leading @charset stays first.
for (const rel of sassIn) {
  const file = path.join(ROOT, rel); if (!/\.scss$/.test(rel) || !fs.existsSync(file)) continue;
  const before = fs.readFileSync(file, 'utf8');
  let charset = '';
  const src = before.replace(/^\uFEFF/, '').replace(/^@charset\s+["'][^"']*["'];\n?/i, m => { charset = m; return ''; });
  write(file, before, `${charset}${BANNER}\n${src.replace(own, '')}`);
}
// Prebuilt vendor Bootstrap (vendor/bootstrap/<v>/css or js) that nothing loads any more: Bootstrap is compiled from Sass
// into the theme CSS / bundled into the theme JS (Tulen shipped both). Deleted with the stamp (listed with --check).
{
  const vb = path.join(ROOT, 'vendor', 'bootstrap');
  const refs = [];
  const scan = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name.startsWith('.') || ['node_modules', 'vendor', '.git'].includes(e.name)) continue; const f = path.join(d, e.name); if (e.isDirectory()) scan(f); else if (/\.(html?|css|js|mjs|php|json)$/i.test(e.name) && !/\.min\.(css|js)$/.test(e.name)) refs.push(fs.readFileSync(f, 'utf8')); } };
  if (fs.existsSync(vb)) {
    scan(ROOT);
    for (const v of fs.readdirSync(vb)) for (const kind of ['css', 'js']) {
      const dir = path.join(vb, v, kind); if (!fs.existsSync(dir)) continue;
      const names = fs.readdirSync(dir).filter(n => !n.startsWith('.'));
      if (names.length && !names.some(n => refs.some(t => t.includes(`bootstrap/${v}/${kind}/${n}`)))) {
        changed++;
        if (CHECK) console.log(`unused: vendor/bootstrap/${v}/${kind}/ (no page or script loads it)`);
        else { fs.rmSync(dir, { recursive: true, force: true }); console.log(`removed vendor/bootstrap/${v}/${kind}/: no page or script loads it (Bootstrap is built from Sass)`); }
      }
    }
  }
}
// A vanilla rewrite split into ES modules (js/index.js importing ./x.js) after the 3.0 scripts were written still
// minifies the old js/main.js (Logistico): say so instead of shipping a stale bundle.
for (const cmd of [pkg.scripts?.js].filter(Boolean)) {
  const entry = /\besbuild\s+(\S+\.js)\b/.exec(cmd)?.[1];
  const idx = entry && path.posix.join(path.posix.dirname(entry), 'index.js');
  if (entry && !/index\.js$/.test(entry) && fs.existsSync(path.join(ROOT, idx)) && /^\s*import\s/m.test(fs.readFileSync(path.join(ROOT, idx), 'utf8')))
    console.warn(`WARN: ${idx} imports modules but scripts.js builds ${entry}: set it to \`esbuild ${idx} --bundle --format=iife …\` (or rerun codemod --step licence-version)`);
}
console.log(`${NAME} ${VERSION}: ${CHECK ? `${changed} file(s) stale` : `stamped (${changed} file(s) changed)`}`);
process.exit(CHECK && changed ? 1 : 0);
