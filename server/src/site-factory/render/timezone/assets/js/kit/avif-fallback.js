/*!
 * AOS Tech Store kit: avif-fallback.js (no dependencies)
 *
 * Recovers JPEG/PNG when a selected AVIF fails: blocked by a client or proxy, a network error, or a
 * decoder that rejects the file. Neither `image-set()` nor `<picture>` falls back on its own once the
 * browser has picked the AVIF, so without this a blocked AVIF leaves an empty hero or a blank photo.
 * Shared version of the Lendo / Game Warrior code (2026-10-21).
 *
 * Backgrounds: elements with an inline `image-set(...)` style, `[data-avif-bg]`, or the selectors in
 *   KitConfig.avifFallback.selectors (stylesheet backgrounds). The computed background's AVIF URL is
 *   probed with an Image load/error (never decode(): WebKit can leave it pending forever); on failure
 *   the raster URL, made absolute (a relative url() read from a style resolves against the page, not
 *   css/ — the Racks 404), goes into --kit-bg-fallback and [data-kit-bg-fallback] paints it
 *   (css/avif-fallback.css); an inline `background-image … !important` is set too, so a theme
 *   `!important` background cannot win. Pseudo-element backgrounds are not covered: give the element itself
 *   the image or add a template rule for [data-kit-bg-fallback]::before.
 * Pictures: an <img> inside a <picture> with an AVIF <source> whose load errors (or that is complete
 *   with no pixels: cached WebKit failures fire no error) drops its <source>s and reloads its own src.
 *   Checked on error, at start, near the viewport (lazy images) and for pictures added later.
 * Kit.avifFallback.refresh(root) re-checks backgrounds after content changes.
 */
(function () {
  'use strict';

  const Kit = (window.Kit = window.Kit || {});
  if (Kit.avifFallback) return;
  const cfg = (window.KitConfig && window.KitConfig.avifFallback) || {};
  const AVIF = /\.avif(?:[?#]|$)/i;
  const RASTER = /\.(?:jpe?g|png|gif|webp)(?:[?#]|$)/i;
  const probes = new Map();
  const abs = (u) => { try { return new URL(u, document.baseURI).href; } catch (e) { return u; } };

  function probe(url) {
    if (!probes.has(url)) {
      probes.set(url, new Promise((resolve) => {
        const img = new Image();
        const timer = setTimeout(() => resolve(img.naturalWidth > 0), cfg.timeout || 8000);
        img.onload = () => { clearTimeout(timer); resolve(img.naturalWidth > 0); };
        img.onerror = () => { clearTimeout(timer); resolve(false); };
        img.src = url;
      }));
    }
    return probes.get(url);
  }

  function backgrounds(root) {
    root = root || document;
    const sel = ['[style*="image-set"]', '[data-avif-bg]'].concat(cfg.selectors || []).join(',');
    const els = Array.from(root.querySelectorAll(sel));
    if (root.matches && root.matches(sel)) els.push(root);
    els.forEach((el) => {
      if (el.hasAttribute('data-kit-bg-fallback')) return;
      const bg = getComputedStyle(el).backgroundImage;
      if (!bg || bg === 'none') return;
      const urls = Array.from(bg.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)).map((m) => m[1]);
      const avif = urls.find((u) => AVIF.test(u));
      const raster = urls.find((u) => RASTER.test(u)) || el.getAttribute('data-avif-bg');
      if (!avif || !raster) return;
      probe(abs(avif)).then((ok) => {
        if (ok) return;
        el.style.setProperty('--kit-bg-fallback', 'url(' + JSON.stringify(abs(raster)) + ')');
        el.setAttribute('data-kit-bg-fallback', '');
        // An inline !important beats a theme's `background-image: … !important` in a media query, which
        // css/avif-fallback.css's attribute rule cannot (Megapod).
        el.style.setProperty('background-image', 'url(' + JSON.stringify(abs(raster)) + ')', 'important');
      });
    });
  }

  const failed = new Set(); // AVIF URLs that failed once: every other picture using them recovers at once
  const avifOf = (picture) => { const s = picture && picture.querySelector('source[type="image/avif"]'); return s ? abs((s.getAttribute('srcset') || '').trim().split(/[\s,]+/)[0]) : null; };
  function retry(img) {
    if (!(img instanceof HTMLImageElement) || img.hasAttribute('data-kit-raster-retry')) return;
    const picture = img.closest('picture');
    if (!picture || !picture.querySelector('source[type="image/avif"]')) return;
    if (img.currentSrc && !AVIF.test(img.currentSrc)) return;
    const url = avifOf(picture); if (url) failed.add(url);
    img.setAttribute('data-kit-raster-retry', '');
    picture.querySelectorAll('source').forEach((s) => s.remove());
    const src = img.getAttribute('src');
    img.removeAttribute('srcset');
    img.src = src;
  }

  let io = null;
  function watch(root) {
    if (!root || !root.querySelectorAll) return;
    const imgs = Array.from(root.querySelectorAll('picture img'));
    if (root.matches && root.matches('picture img')) imgs.push(root);
    imgs.forEach((img) => {
      if ((img.complete && !img.naturalWidth && img.getAttribute('src')) || failed.has(avifOf(img.closest('picture')))) retry(img);
      if (io) io.observe(img);
      // A load that "succeeds" with no pixels (WebKit, blocked AVIF reused from cache) fires no error.
      img.addEventListener('load', () => { if (!img.naturalWidth) retry(img); });
    });
  }

  function init() {
    backgrounds(document);
    if ('IntersectionObserver' in window) {
      io = io || new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const img = entry.target;
          io.unobserve(img);
          const check = () => { if (!img.naturalWidth) retry(img); };
          if (failed.has(avifOf(img.closest('picture')))) retry(img);
          else if (img.complete) check(); else img.addEventListener('load', check, { once: true });
          // WebKit can leave a lazy picture whose AVIF was blocked neither complete nor errored (Satner):
          // re-check once it had time to load, and probe its AVIF directly.
          setTimeout(() => {
            if (img.naturalWidth || img.hasAttribute('data-kit-raster-retry')) return;
            const url = avifOf(img.closest('picture'));
            if (url) probe(url).then((ok) => { if (!ok) retry(img); }); else retry(img);
          }, cfg.lazyCheck || 1200);
        });
      }, { rootMargin: '200px' });
    }
    watch(document);
    // Slides: off-screen lazy slides never intersect in WebKit; when Swiper makes a slide active/visible
    // (init, slideChange), its pictures are checked like a lazy image (Charitee).
    const slideCheck = (slide) => slide.querySelectorAll('picture img').forEach((img) => {
      if (img.hasAttribute('data-kit-raster-retry')) return;
      if (failed.has(avifOf(img.closest('picture'))) || (img.complete && !img.naturalWidth && img.getAttribute('src'))) { retry(img); return; }
      setTimeout(() => {
        if (img.naturalWidth || img.hasAttribute('data-kit-raster-retry')) return;
        const url = avifOf(img.closest('picture'));
        if (url) probe(url).then((ok) => { if (!ok) retry(img); }); else retry(img);
      }, cfg.lazyCheck || 1200);
    });
    if ('MutationObserver' in window) {
      new MutationObserver((records) => records.forEach((r) => {
        const t = r.target;
        if (t.classList && t.classList.contains('swiper-slide') && /swiper-slide-(active|visible|next|prev)/.test(t.className) && !/swiper-slide-(active|visible|next|prev)/.test(r.oldValue || '')) slideCheck(t);
      })).observe(document.documentElement, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });
    }
    document.querySelectorAll('.swiper-slide-active, .swiper-slide-visible').forEach(slideCheck);
    // After the page load, pictures that ended up with no pixels (lazy ones included) recover.
    window.addEventListener('load', () => setTimeout(() => document.querySelectorAll('picture img').forEach((img) => {
      if (img.complete && !img.naturalWidth && img.getAttribute('src')) retry(img);
    }), 300));
    if ('MutationObserver' in window) {
      new MutationObserver((records) => records.forEach((r) => r.addedNodes.forEach((n) => { if (n.nodeType === 1) { watch(n); backgrounds(n); } })))
        .observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  // Errors can fire before DOMContentLoaded: listen straight away.
  document.addEventListener('error', (e) => retry(e.target), true);

  Kit.avifFallback = { init, refresh: backgrounds, probe };

  if (cfg.autoInit === false) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
