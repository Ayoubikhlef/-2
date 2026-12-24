#!/usr/bin/env node
/**
 * Template documentation page: `npm run doc` (copy this file to <template>/tools/doc.mjs).
 * Canonical version of the generator Personal started (templates/personal/tools/doc.mjs); kept in
 * the upgrade project's tools/template/ so fixes land in one place.
 *
 * Writes the template's Doc page (default: the existing `Doc/`, `* - Doc/` or `*_DOC/` folder's
 * index.html, else Doc/index.html) from README.md, so the documentation buyers open is the README
 * and never drifts into old jQuery-era docs. Handles the Markdown the READMEs use: headings,
 * paragraphs, lists (ordered, one nested level), tables, fenced code, inline code, links, images,
 * bold, emphasis and rules. Relative links and images are rebased to the page's folder.
 *
 * Two layouts:
 *   - standalone (default): one self-contained page (no scripts, no external requests) with a
 *     contents column; colours via --accent etc.
 *   - --from <page.html>: the template's own look: that page's stylesheets, inline sprite, header
 *     and footer (and, unless --no-scripts, its scripts), URLs rebased, around the README.
 *
 * Idempotent: a second run changes nothing. The generator meta and ?v= query strings belong to
 * the version stamp (tools/version.mjs), so they are ignored when deciding whether the page is up
 * to date, and an up-to-date page is not rewritten. `--check` writes nothing and exits 1 if the
 * page is missing or stale.
 */
import fs from 'node:fs';
import path from 'node:path';

const HELP = `Usage: node tools/doc.mjs [template-dir] [options]

Builds the template's documentation page from README.md (template-dir defaults to the current
folder).

  --out <file>         page to write, relative to the template (default: index.html of an
                       existing Doc/, "* - Doc/" or "*_DOC/" folder, else Doc/index.html)
  --from <page.html>   borrow that page's stylesheets, header, footer and scripts (default: a
                       standalone page with its own styles)
  --no-scripts         with --from: leave the page's scripts out
  --name <text>        product name (default: package.json displayName, else the README title)
  --version <x.y.z>    version shown (default: package.json version)
  --title <text>       <title> (default: "<name> documentation")
  --h1 <text>          replace the README's # title on the page
  --description <text> meta description (default: "How to use, build and customise the <name>
                       HTML template.")
  --tagline <text>     line under the name in the standalone header (default: package.json
                       description without the "Name: " prefix and "(...)" suffix)
  --favicon <href|none> icon, relative to the template (default: index.html's <link rel="icon">)
  --accent --text --muted --line --code --header-bg <colour>
                       standalone colours (defaults: neutral blue/grey)
  --no-header-line     standalone: no rule under the header
  --no-images          leave README images out
  --check              write nothing; exit 1 if the page is missing or stale
  -h, --help           this text`;

const argv = process.argv.slice(2);
if (argv.includes('-h') || argv.includes('--help')) { console.log(HELP); process.exit(0); }
const BOOL = new Set(['--check', '--no-scripts', '--no-header-line', '--no-images']);
const opts = {}, positional = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (BOOL.has(a)) opts[a.slice(2)] = true;
  else if (a.startsWith('--')) {
    const v = argv[i + 1];
    if (v === undefined || (v.startsWith('--') && v.length > 2)) { console.error(`${a} needs a value (see --help)`); process.exit(2); }
    opts[a.slice(2)] = v; i++;
  } else positional.push(a);
}
const KNOWN = ['check', 'no-scripts', 'no-header-line', 'no-images', 'out', 'from', 'name', 'version', 'title', 'h1', 'description', 'tagline', 'favicon', 'accent', 'text', 'muted', 'line', 'code', 'header-bg'];
for (const k of Object.keys(opts)) if (!KNOWN.includes(k)) { console.error(`unknown option --${k} (see --help)`); process.exit(2); }

const ROOT = path.resolve(positional[0] || '.');
const readme = path.join(ROOT, 'README.md');
if (!fs.existsSync(readme)) { console.error(`no README.md in ${ROOT}`); process.exit(2); }
const md = fs.readFileSync(readme, 'utf8').replace(/\r\n/g, '\n');
const pkgFile = path.join(ROOT, 'package.json');
const pkg = fs.existsSync(pkgFile) ? JSON.parse(fs.readFileSync(pkgFile, 'utf8')) : {};
// The template's own `npm run doc` options (colours, --out, --h1…) are the defaults, so `node tools/template/doc.mjs
// templates/x --check` from the project root checks the page the template's script writes (Startup-2); CLI options win.
{
  const script = Object.values(pkg.scripts || {}).find((v) => typeof v === 'string' && /\bdoc\.mjs\b/.test(v));
  if (script) {
    const toks = [...script.slice(script.search(/\bdoc\.mjs\b/) + 6).matchAll(/"((?:[^"\\]|\\.)*)"|'([^']*)'|(\S+)/g)].map((m) => m[1] ?? m[2] ?? m[3]);
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i]; if (!t.startsWith('--')) continue;
      const k = t.slice(2);
      if (BOOL.has(t)) { if (k !== 'check' && !(k in opts)) opts[k] = true; continue; }
      if (toks[i + 1] !== undefined && KNOWN.includes(k) && !(k in opts)) opts[k] = toks[i + 1];
      i++;
    }
  }
}

const posix = (p) => p.split(path.sep).join('/');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => esc(s).replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const isExternal = (u) => /^([a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(u);

// ---------------------------------------------------------------- output path and names
function defaultOut() {
  const dirs = fs.readdirSync(ROOT, { withFileTypes: true })
    .filter((e) => e.isDirectory() && /(^|[\s_-])(doc|docs|documentation)$/i.test(e.name) && fs.existsSync(path.join(ROOT, e.name, 'index.html')))
    .map((e) => e.name).sort();
  return `${dirs[0] || 'Doc'}/index.html`;
}
// --out may name the page or an existing Doc folder (`--out "Satner Portfolio -doc/"` keeps that live path).
const outArg = opts.out && (/[\\/]$/.test(opts.out) || (fs.existsSync(path.resolve(ROOT, opts.out)) && fs.statSync(path.resolve(ROOT, opts.out)).isDirectory())) ? `${opts.out.replace(/[\\/]+$/, '')}/index.html` : opts.out;
const OUT_REL = posix(outArg || defaultOut());
const OUT = path.resolve(ROOT, OUT_REL);
const OUT_DIR = path.dirname(OUT);
// From the page's folder back to the template root ("../" for Doc/index.html).
const UP = posix(path.relative(OUT_DIR, ROOT)).replace(/([^/])$/, '$1/');
const fromRoot = (u) => (isExternal(u) || /^data:/i.test(u) ? u : UP + u);

const h1Match = /^# (.+)$/m.exec(md);
const NAME = opts.name || pkg.displayName || (h1Match ? h1Match[1].split(/:| - | – /)[0].trim() : path.basename(ROOT));
const VERSION = opts.version || pkg.version || ((/\*\*Version:\*\*\s*([\w.-]+)/.exec(md) || [])[1]) || '';
const NV = VERSION ? `${NAME} ${VERSION}` : NAME;
const TITLE = opts.title || `${NAME} documentation`;
const DESCRIPTION = opts.description || `How to use, build and customise the ${NAME} HTML template.`;
const TAGLINE = opts.tagline ?? (() => {
  let d = (pkg.description || '').trim();
  const prefix = new RegExp(`^${NAME.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[:\\-–]\\s*`, 'i');
  d = d.replace(prefix, '').replace(/\s*\([^)]*\)\.?$/, '').replace(/\.$/, '');
  return d ? `${d.charAt(0).toUpperCase()}${d.slice(1)}.` : '';
})();

// ---------------------------------------------------------------- Markdown
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (m, c) => `\u0000${codes.push(esc(c)) - 1}\u0000`);
  s = esc(s)
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, u) => (opts['no-images'] ? '' : `<img src="${fromRoot(u)}" alt="${alt.replace(/"/g, '&quot;')}" loading="lazy">`))
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => `<a href="${fromRoot(u)}">${t}</a>`);
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${codes[i]}</code>`);
}
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
// Split a table row on | outside code spans.
function cells(row) {
  const out = []; let cur = '', code = false;
  const s = row.trim().replace(/^\|/, '').replace(/\|$/, '');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '`') code = !code;
    if (c === '\\' && s[i + 1] === '|') { cur += '|'; i++; continue; }
    if (c === '|' && !code) { out.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  out.push(cur.trim());
  return out;
}

const out = [];
const toc = [];
let list = null; // { tag, start, items: [{ text, kids: { tag, items: [text] } | null }] }
let para = [];
let lastHeading = '';
let usesTable = false, usesImage = false;
const flushPara = () => {
  if (!para.length) return;
  const html = inline(para.join(' '));
  if (html.trim()) out.push(`<p>${html}</p>`);
  para = [];
};
const renderList = (l) => `<${l.tag}${l.start && l.start !== 1 ? ` start="${l.start}"` : ''}>${l.items.map((it) => `<li>${inline(it.text)}${it.kids ? renderList(it.kids) : ''}</li>`).join('')}</${l.tag}>`;
const flushList = () => { if (list) { out.push(renderList(list)); list = null; } };
const lines = md.split('\n');
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (/^```/.test(line)) {
    flushPara(); flushList();
    const code = [];
    for (i++; i < lines.length && !/^```/.test(lines[i]); i++) code.push(lines[i]);
    out.push(`<pre tabindex="0"><code>${esc(code.join('\n'))}</code></pre>`);
    continue;
  }
  const h = /^(#{1,6}) (.+?)\s*#*$/.exec(line);
  if (h) {
    flushPara(); flushList();
    const level = h[1].length;
    const src = level === 1 && opts.h1 && !out.some((x) => x.startsWith('<h1')) ? opts.h1 : h[2];
    const text = inline(src);
    const id = slug(src);
    if (level === 2) toc.push(`<li><a href="#${id}">${text}</a></li>`);
    lastHeading = plain(text);
    out.push(`<h${level} id="${id}">${text}</h${level}>`);
    continue;
  }
  if (/^ {0,3}([-*_])( *\1){2,} *$/.test(line)) { flushPara(); flushList(); out.push('<hr>'); continue; }
  if (/^\|/.test(line) && /^\|? *:?-{2,}:? *(\| *:?-{2,}:? *)*\|? *$/.test(lines[i + 1] || '')) {
    flushPara(); flushList();
    const head = cells(line);
    const body = [];
    for (i += 2; i < lines.length && /^\|/.test(lines[i]); i++) body.push(cells(lines[i]));
    i--;
    usesTable = true;
    out.push(`<div class="table-wrap" tabindex="0" role="region" aria-label="${escAttr(lastHeading || 'Table')}"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    continue;
  }
  const li = /^([-*]|(\d+)\.) (.+)$/.exec(line);
  if (li) {
    flushPara();
    const tag = li[2] ? 'ol' : 'ul';
    if (list && list.tag !== tag) flushList();
    if (!list) list = { tag, start: li[2] ? Number(li[2]) : null, items: [] };
    list.items.push({ text: li[3], kids: null });
    continue;
  }
  const sub = list && /^ {2,4}([-*]|(\d+)\.) (.+)$/.exec(line);
  if (sub) {
    const it = list.items[list.items.length - 1];
    it.kids ||= { tag: sub[2] ? 'ol' : 'ul', start: sub[2] ? Number(sub[2]) : null, items: [] };
    it.kids.items.push({ text: sub[3], kids: null });
    continue;
  }
  if (list && /^ {2,}\S/.test(line)) {
    const it = list.items[list.items.length - 1];
    const target = it.kids ? it.kids.items[it.kids.items.length - 1] : it;
    target.text += ' ' + line.trim();
    continue;
  }
  if (!line.trim()) { flushPara(); flushList(); continue; }
  flushList();
  para.push(line.trim());
}
flushPara(); flushList();
usesImage = out.some((x) => x.includes('<img '));
const body = out.join('\n');

// ---------------------------------------------------------------- favicon
function favicon() {
  if (opts.favicon === 'none') return '';
  if (opts.favicon) {
    const ext = path.extname(opts.favicon.split(/[?#]/)[0]).toLowerCase();
    const type = { '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' }[ext];
    return `<link rel="icon"${type ? ` type="${type}"` : ''} href="${fromRoot(opts.favicon)}">\n`;
  }
  const index = path.join(ROOT, 'index.html');
  if (!fs.existsSync(index)) return '';
  const icons = [...fs.readFileSync(index, 'utf8').matchAll(/<link\b[^>]*\brel="(?:shortcut )?icon"[^>]*>/gi)].map((m) => m[0]);
  const pick = icons.find((t) => /image\/svg\+xml|\.svg"/.test(t)) || icons[0];
  if (!pick) return '';
  return `${pick.replace(/\bhref="([^"]+)"/, (m, u) => `href="${fromRoot(u)}"`).replace(/\s*\/>$/, '>')}\n`;
}

// ---------------------------------------------------------------- standalone layout
function standalone() {
  const c = {
    text: opts.text || '#222', muted: opts.muted || '#5f5f6b', accent: opts.accent || '#2f5bd3',
    line: opts.line || '#e6e6ec', code: opts.code || '#f4f4f7', headerBg: opts['header-bg'] || '#f7f7fa',
  };
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="${escAttr(NV)}">
<title>${esc(TITLE)}</title>
<meta name="description" content="${escAttr(DESCRIPTION)}">
<meta name="robots" content="noindex">
${favicon()}<style>
:root { --text: ${c.text}; --muted: ${c.muted}; --accent: ${c.accent}; --line: ${c.line}; --code: ${c.code}; }
* { box-sizing: border-box; }
body { margin: 0; font: 16px/1.65 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: var(--text); background: #fff; }
a { color: var(--accent); }
a:focus-visible, pre:focus-visible${usesTable ? ', .table-wrap:focus-visible' : ''} { outline: 2px solid var(--accent); outline-offset: 2px; }
.skip { position: absolute; left: 8px; top: 8px; padding: 8px 14px; background: var(--text); color: #fff; transform: translateY(-200%); }
.skip:focus { transform: none; }
header { background: ${c.headerBg};${opts['no-header-line'] ? '' : ' border-bottom: 1px solid var(--line);'} padding: 28px 20px; }
header p { margin: 4px 0 0; color: var(--muted); }
.wrap { max-width: 1100px; margin: 0 auto; }
.layout { display: grid; grid-template-columns: 220px 1fr; gap: 40px; padding: 32px 20px 64px; }
nav ul { list-style: none; margin: 0; padding: 0; position: sticky; top: 20px; }
nav li { margin: 0 0 6px; }
nav a { color: var(--text); text-decoration: none; }
nav a:hover { color: var(--accent); }
main { min-width: 0; overflow-wrap: anywhere; }
h1 { margin: 0 0 12px; font-size: 30px; }
h2 { margin: 40px 0 12px; padding-top: 8px; border-top: 1px solid var(--line); font-size: 24px; }
h3 { margin: 28px 0 8px; font-size: 19px; }
code { background: var(--code); padding: 1px 5px; border-radius: 3px; font-size: .92em; }
pre { background: var(--code); padding: 14px 16px; overflow-x: auto; border-radius: 4px; }
pre code { background: none; padding: 0; }
${usesTable ? `.table-wrap { overflow-x: auto; }
table { border-collapse: collapse; width: 100%; }
th, td { text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid var(--line); }
th { overflow-wrap: normal; }
` : ''}${usesImage ? `main img { max-width: 100%; height: auto; }
` : ''}${body.includes('<hr>') ? `hr { border: 0; border-top: 1px solid var(--line); margin: 32px 0; }
` : ''}@media (max-width: 800px) { .layout { grid-template-columns: 1fr; } nav ul { position: static; } }
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap"><strong>${esc(NV)}</strong><p>${TAGLINE ? `${esc(TAGLINE)} ` : ''}This page is <code>README.md</code> as a web page.</p></div></header>
<div class="wrap layout">
<nav aria-label="Contents"><ul>
${toc.join('\n')}
</ul></nav>
<main id="main">
${body}
</main>
</div>
</body>
</html>
`;
}

// ---------------------------------------------------------------- borrowed layout (--from)
// The element starting at `start` (an opening tag of `name`) through its matching close tag.
function element(html, start, name) {
  const re = new RegExp(`<(/?)${name}\\b[^>]*>`, 'gi');
  re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(start, m.index + m[0].length);
  }
  return null;
}
function borrowed() {
  const fromRel = posix(opts.from);
  const fromFile = path.resolve(ROOT, fromRel);
  if (!fs.existsSync(fromFile)) { console.error(`--from ${opts.from}: not found`); process.exit(2); }
  const src = fs.readFileSync(fromFile, 'utf8');
  const fromDir = path.dirname(fromFile);
  // A URL as written in the source page, rebased to the doc page's folder.
  const rebase = (u) => {
    if (!u || /^([a-z][a-z0-9+.-]*:|\/\/|\/|data:)/i.test(u)) return u;
    if (u === '#') return u;
    if (u.startsWith('#')) return posix(path.relative(OUT_DIR, fromFile)) + u;
    const [p, rest = ''] = u.split(/(?=[?#])/);
    return posix(path.relative(OUT_DIR, path.resolve(fromDir, p))) + (u.slice(p.length) || rest);
  };
  const rebaseHtml = (html) => html
    .replace(/\b(href|src|poster|action|data-src|data-bg|data-background|data-setbg|data-image|data-map-src)="([^"]*)"/g, (m, a, u) => `${a}="${rebase(u)}"`)
    .replace(/\b(srcset|data-srcset)="([^"]*)"/g, (m, a, v) => `${a}="${v.split(',').map((part) => part.trim().replace(/^(\S+)/, (x) => rebase(x))).join(', ')}"`)
    .replace(/url\(\s*(['"]?|&quot;)([^'")&]+)\1\s*\)/g, (m, q, u) => `url(${q}${rebase(u)}${q})`);
  const headEnd = src.search(/<\/head>/i);
  const head = src.slice(0, headEnd < 0 ? 0 : headEnd);
  const bodyStart = src.search(/<body\b/i);
  const bodyTag = bodyStart < 0 ? '<body>' : /<body\b[^>]*>/i.exec(src.slice(bodyStart))[0];
  const bodyHtml = bodyStart < 0 ? src : src.slice(bodyStart);
  const htmlTag = (/<html\b[^>]*>/i.exec(src) || ['<html lang="en">'])[0];
  // Head: stylesheets (and their noscript fallbacks), style/font preloads, inline <style>.
  const headParts = [];
  for (const m of head.matchAll(/<noscript>[\s\S]*?<\/noscript>|<style\b[\s\S]*?<\/style>|<link\b[^>]*>/gi)) {
    const t = m[0];
    if (/^<link/i.test(t)) {
      const rel = (/\brel="([^"]*)"/i.exec(t) || [])[1] || '';
      const as = (/\bas="([^"]*)"/i.exec(t) || [])[1] || '';
      if (!/\bstylesheet\b/i.test(rel) && !(/\bpreload\b/i.test(rel) && /^(style|font)$/i.test(as))) continue;
    } else if (/^<noscript/i.test(t) && !/stylesheet/i.test(t)) continue;
    headParts.push(rebaseHtml(t));
  }
  // Body: inline SVG sprites (<symbol>s the header may <use>), the first <header>, the last <footer>.
  const parts = [];
  for (const m of bodyHtml.matchAll(/<svg\b/gi)) {
    const el = element(bodyHtml, m.index, 'svg');
    if (el && /<symbol\b/i.test(el) && !parts.includes(el)) parts.push(el);
  }
  const hi = bodyHtml.search(/<header\b/i);
  const header = hi < 0 ? '' : element(bodyHtml, hi, 'header') || '';
  let footer = '';
  const fi = [...bodyHtml.matchAll(/<footer\b/gi)].map((m) => m.index);
  for (const idx of fi) { const el = element(bodyHtml, idx, 'footer'); if (el && !header.includes(el)) { footer = el; } }
  if (!header) console.warn(`note: ${fromRel} has no <header>: the page has none`);
  // Scripts: in order, except JSON-LD and other data blocks.
  const scripts = opts['no-scripts'] ? [] : [...bodyHtml.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)].map((m) => m[0])
    .filter((t) => !/type="(application\/(ld\+)?json|text\/template)"/i.test(t) && !/googletagmanager|gtag\(/.test(t));
  const c = { accent: opts.accent || 'currentColor', line: opts.line || 'rgba(127,127,127,.25)', code: opts.code || 'rgba(127,127,127,.12)' };
  return `<!doctype html>
${htmlTag}
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="generator" content="${escAttr(NV)}">
<title>${esc(TITLE)}</title>
<meta name="description" content="${escAttr(DESCRIPTION)}">
<meta name="robots" content="noindex">
${favicon()}${headParts.join('\n')}
<style>
.doc-skip { position: absolute; left: 8px; top: 8px; z-index: 10000; padding: 8px 14px; background: #000; color: #fff; transform: translateY(-200%); }
.doc-skip:focus { transform: none; }
.doc-layout { --doc-accent: ${c.accent}; --doc-line: ${c.line}; --doc-code: ${c.code}; box-sizing: border-box; max-width: 1140px; margin: 0 auto; display: grid; grid-template-columns: 220px minmax(0, 1fr); gap: 40px; padding: 48px 20px 64px; }
/* Theme menus style nav/ul/li/a broadly (white mobile-menu links, inline-block items): reset. */
.doc-layout .doc-toc { color: inherit; background: none; }
.doc-layout .doc-toc ul { display: block; list-style: none; margin: 0; padding: 0; position: sticky; top: var(--doc-top, 24px); }
.doc-layout .doc-toc li { display: block; float: none; margin: 0 0 6px; padding: 0; border: 0; }
.doc-layout .doc-toc a { display: inline; padding: 0; color: inherit; font-size: inherit; font-weight: inherit; text-transform: none; letter-spacing: normal; text-decoration: none; }
.doc-layout .doc-toc a:hover { color: var(--doc-accent); }
.doc-main { min-width: 0; overflow-wrap: anywhere; line-height: 1.65; }
.doc-main h2 { margin: 40px 0 12px; padding-top: 8px; border-top: 1px solid var(--doc-line); }
.doc-main h3 { margin: 28px 0 8px; }
.doc-main ul, .doc-main ol { padding-left: 1.4em; list-style: revert; }
.doc-main li { list-style: revert; }
.doc-main code { background: var(--doc-code); padding: 1px 5px; border-radius: 3px; font-size: .92em; }
.doc-main pre { background: var(--doc-code); padding: 14px 16px; overflow-x: auto; border-radius: 4px; white-space: pre; }
.doc-main pre code { background: none; padding: 0; }
.doc-main a:focus-visible, .doc-main pre:focus-visible, .doc-main .table-wrap:focus-visible { outline: 2px solid var(--doc-accent); outline-offset: 2px; }
.doc-main .table-wrap { overflow-x: auto; margin: 0 0 1rem; }
.doc-main table { border-collapse: collapse; width: 100%; }
.doc-main th, .doc-main td { text-align: left; vertical-align: top; padding: 8px 10px; border-bottom: 1px solid var(--doc-line); }
.doc-main th { overflow-wrap: normal; }
.doc-main img { max-width: 100%; height: auto; }
.doc-main hr { border: 0; border-top: 1px solid var(--doc-line); margin: 32px 0; }
@media (max-width: 800px) { .doc-layout { grid-template-columns: 1fr; } .doc-toc ul { position: static; } }
</style>
</head>
${bodyTag}
<a class="doc-skip" href="#main">Skip to content</a>
${[...parts, header].filter(Boolean).map(rebaseHtml).join('\n')}
<div class="doc-layout">
<div class="doc-toc" role="navigation" aria-label="Contents"><ul>
${toc.join('\n')}
</ul></div>
<main id="main" class="doc-main">
${body}
</main>
</div>
${footer ? `${rebaseHtml(footer)}\n` : ''}<script>
// A fixed or absolute header (transparent over a hero on the theme's pages) would cover the
// README: push the content below it, and keep anchor targets clear of a fixed/sticky header.
(() => {
  const header = document.querySelector('body > header, header');
  const layout = document.querySelector('.doc-layout');
  if (!header || !layout) return;
  const fit = () => {
    const pos = getComputedStyle(header).position, h = header.offsetHeight;
    layout.style.paddingTop = (pos === 'fixed' || pos === 'absolute' ? h + 48 : 48) + 'px';
    const covers = pos === 'fixed' || pos === 'sticky';
    document.documentElement.style.scrollPaddingTop = covers ? h + 16 + 'px' : '';
    layout.style.setProperty('--doc-top', (covers ? h + 24 : 24) + 'px');
  };
  fit();
  addEventListener('resize', fit);
  addEventListener('load', fit);
})();
</script>
${scripts.map(rebaseHtml).join('\n')}${scripts.length ? '\n' : ''}</body>
</html>
`;
}

// ---------------------------------------------------------------- write / check
const html = opts.from ? borrowed() : standalone();
// The version stamp owns the generator meta and ?v= query strings.
const norm = (s) => s.replace(/<meta name="generator"[^>]*>/, '').replace(/([?&])v=[^"&#']*/g, '$1v=');
const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
const fresh = current !== null && norm(current) === norm(html);
const what = `${OUT_REL} (${toc.length} sections${opts.from ? `, layout from ${opts.from}` : ''})`;
if (opts.check) {
  if (fresh) { console.log(`up to date: ${what}`); process.exit(0); }
  console.log(`${current === null ? 'missing' : 'stale'}: ${what}; run node ${path.relative(process.cwd(), process.argv[1]) || process.argv[1]}${process.argv.slice(2).filter((a) => a !== '--check').map((a) => ` ${/[\s"'#]/.test(a) ? JSON.stringify(a) : a}`).join('')}`);
  process.exit(1);
}
if (fresh) console.log(`unchanged: ${what}`);
else {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT, html);
  console.log(`wrote ${what}`);
}
