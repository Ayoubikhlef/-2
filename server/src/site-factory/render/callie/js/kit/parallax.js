/*!
 * AOS Tech Store kit: parallax.js (needs Jarallax 3 for backgrounds: vendor/jarallax/3.1.0/jarallax.min.js
 * + jarallax.min.css; the Scrollax part has no dependencies)
 *
 * Replaces Stellar.js (background parallax), parallax.js, and Scrollax (hero text that drifts and
 * fades while you scroll).
 *
 * Backgrounds, picked up automatically; the element keeps its CSS background-image, which is
 * also the static fallback:
 *   <div class="hero-wrap" style="background-image:url(images/bg_1.jpg)" data-stellar-background-ratio="0.5">
 *   <div class="parallax-window" data-parallax="scroll" data-image-src="img/bg.jpg">
 *     (+ data-image-src-avif="img/bg.avif": used when it loads, else the JPEG; KitConfig.parallax.avifTimeout ms, default 3000)
 *   <div class="jarallax" data-speed="0.4">                  (kit-native; optional .jarallax-img child)
 *   data-img-size="none|contain|cover" (default cover; none = natural size, as Stellar showed a non-cover background),
 *   data-img-position="50% 0" / data-position-y, data-img-repeat
 * Stellar's ratio maps to Jarallax's speed (0 = fixed, 1 = scrolls with the page).
 *
 * Scrollax, picked up automatically:
 *   <div data-scrollax-parent="true">
 *     <h1 data-scrollax="properties: { translateY: '70%', opacity: 1.6 }">…</h1>
 * Supports translateY/translateX (% or px), scale, rotate (deg) and opacity, driven by how far the
 * parent has scrolled past the top of the viewport (0 -> 1).
 *
 * Static (no parallax, background just covers) under prefers-reduced-motion and below
 * `minWidth` (default 768px, where parallax jank and iOS background quirks hurt most).
 * Options: window.KitConfig = { parallax: { minWidth: 768, autoInit: true } }
 */
(function () {
  'use strict';

  const Kit = (window.Kit = window.Kit || {});
  if (Kit.parallax) return;

  const cfg = Object.assign({ minWidth: 768, autoInit: true }, (window.KitConfig && window.KitConfig.parallax) || {});
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const wide = window.matchMedia(`(min-width: ${cfg.minWidth}px)`);
  const enabled = () => !reduceMotion.matches && wide.matches;

  const BG_SELECTOR = '[data-stellar-background-ratio], [data-parallax="scroll"], .jarallax, [data-jarallax]';

  /* ---------------------------------------------------------------- backgrounds (Jarallax) */

  function bgOptions(el) {
    const d = el.dataset;
    const ratio = d.stellarBackgroundRatio ?? d.speed;
    const speed = ratio != null && !Number.isNaN(parseFloat(ratio)) ? Math.min(2, Math.max(-1, parseFloat(ratio))) : 0.5;
    const opts = { speed, disableParallax: () => !enabled() };
    if (d.kitImageSrc || d.imageSrc) opts.imgSrc = d.kitImageSrc || d.imageSrc;
    if (d.imgPosition || d.positionY) opts.imgPosition = d.imgPosition || `50% ${d.positionY}`;
    // Stellar painted the CSS background at its own size (often natural size, not cover): data-img-size="none" keeps
    // the image's natural size, "contain"/"cover" as named (Jarallax imgSize = object-fit; SportsTeam).
    if (d.imgSize) opts.imgSize = d.imgSize === 'auto' ? 'none' : d.imgSize;
    if (d.imgRepeat) opts.imgRepeat = d.imgRepeat;
    opts.onCoverImage = function () { coverBelowFold(this); };
    return opts;
  }

  // Jarallax sizes its fixed image layer for the part of the section inside the viewport. A hero that
  // starts below a header (top > 0 at load) is pushed down by speed × that offset, so the bottom of a
  // full-height hero is uncovered beyond the first screen: a grey band in every full-page screenshot
  // (Medex: 95 px under a 190 px header). Live scrolling never shows it, so the layer is only made taller
  // (clipped by the container); the top, the travel and a hero at the very top stay exactly as Jarallax drew them.
  function coverBelowFold(inst) {
    const img = inst.image && inst.image.$item;
    const speed = inst.options && inst.options.speed;
    if (!img || inst.image.position !== 'fixed' || !(speed >= 0 && speed < 1)) return;
    const rect = inst.$item.getBoundingClientRect();
    const h = rect.height;
    const imgH = parseFloat(img.style.height);
    if (!h || !imgH) return;
    const wndH = h + (imgH - h) / (1 - speed); // Jarallax: imgH = h + (wndH - h) * (1 - speed)
    const docTop = rect.top + window.scrollY;
    if (docTop <= 0 || docTop >= wndH) return; // only sections that start inside the first screen
    const p0 = 1 - ((wndH - docTop) / (wndH + h)) * 2; // Jarallax's progress at scrollY 0
    const top0 = (parseFloat(img.style.marginTop) || 0) + p0 * (inst.parallaxScrollDistance || 0);
    const need = Math.ceil(docTop + h - top0);
    if (need > imgH) img.style.height = `${need}px`;
  }

  // data-image-src-avif="img/bg.avif" next to data-image-src="img/bg.jpg": the AVIF is used (parallax layer
  // and static background) only when it loads; blocked, failing or slower than avifTimeout → the JPEG,
  // as avif-fallback.js does for <picture> (Evento: 632 KB JPEG banners had no AVIF path).
  function avifOk(url) {
    if (Kit.avifFallback && Kit.avifFallback.probe) return Kit.avifFallback.probe(new URL(url, document.baseURI).href);
    return new Promise((resolve) => {
      const img = new Image();
      const timer = setTimeout(() => resolve(false), cfg.avifTimeout || 3000);
      img.onload = () => { clearTimeout(timer); resolve(img.naturalWidth > 0); };
      img.onerror = () => { clearTimeout(timer); resolve(false); };
      img.src = url;
    });
  }
  function pickSources(els) {
    return Promise.all(els.map((el) => {
      const d = el.dataset;
      if (!d.imageSrcAvif || !d.imageSrc) return null;
      return avifOk(d.imageSrcAvif).then((ok) => { d.kitImageSrc = ok ? d.imageSrcAvif : d.imageSrc; });
    }));
  }

  function initBackgrounds() {
    const els = Array.from(document.querySelectorAll(BG_SELECTOR));
    if (!els.length) return;
    pickSources(els).then(() => startBackgrounds(els));
  }

  function startBackgrounds(els) {
    // Static fallback for parallax.js markup: it never had a CSS background.
    els.forEach((el) => {
      const src = el.dataset.kitImageSrc || el.dataset.imageSrc;
      if (src && (getComputedStyle(el).backgroundImage === 'none' || el.dataset.kitImageSrcPainted)) {
        el.dataset.kitImageSrcPainted = '1';
        el.style.backgroundImage = `url("${src}")`;
        el.style.backgroundSize = el.style.backgroundSize || 'cover';
        el.style.backgroundPosition = el.style.backgroundPosition || 'center';
      }
    });
    if (typeof window.jarallax !== 'function') {
      console.warn('[kit/parallax] Jarallax is not loaded; backgrounds stay static.');
      return;
    }
    const apply = () => {
      els.forEach((el) => {
        if (el.jarallax) window.jarallax(el, 'destroy');
        if (!enabled()) return;
        el.classList.add('jarallax');
        const own = el.querySelector('.jarallax-img');
        window.jarallax(el, bgOptions(el));
        // The layer is decoration: an <img> Jarallax creates from data-image-src gets alt=""
        // and aria-hidden; an author's .jarallax-img keeps its alt (alt="" only when missing).
        const img = el.jarallax && el.jarallax.image && el.jarallax.image.$item;
        if (img && img.tagName === 'IMG') {
          if (!img.hasAttribute('alt')) img.setAttribute('alt', '');
          if (img !== own) img.setAttribute('aria-hidden', 'true');
        }
      });
    };
    apply();
    // Rotating a tablet or resizing across minWidth: switch between parallax and static.
    wide.addEventListener?.('change', apply);
    reduceMotion.addEventListener?.('change', apply);
  }

  /* ---------------------------------------------------------------- Scrollax replacement */

  function parseScrollax(str) {
    const props = {};
    String(str || '').replace(/(translateX|translateY|scale|rotate|opacity)\s*:\s*['"]?\s*(-?[\d.]+)\s*(%|px|deg)?/g, (_, key, num, unit) => {
      props[key] = { value: parseFloat(num), unit: unit || (key.startsWith('translate') ? '%' : '') };
      return '';
    });
    return props;
  }

  const layers = []; // { parent, el, props }
  let ticking = false;
  const visibleParents = new Set();

  function paint() {
    ticking = false;
    layers.forEach(({ parent, el, props }) => {
      if (!visibleParents.has(parent)) return;
      const rect = parent.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / (rect.height || 1)));
      const t = [];
      if (props.translateX) t.push(`translateX(${p * props.translateX.value}${props.translateX.unit})`);
      if (props.translateY) t.push(`translateY(${p * props.translateY.value}${props.translateY.unit})`);
      if (props.scale) t.push(`scale(${1 + p * (props.scale.value - 1)})`);
      if (props.rotate) t.push(`rotate(${p * props.rotate.value}deg)`);
      el.style.transform = t.join(' ');
      if (props.opacity) el.style.opacity = String(Math.max(0, 1 - p * props.opacity.value));
    });
  }

  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } };

  function reset() {
    layers.forEach(({ el }) => { el.style.transform = ''; el.style.opacity = ''; });
  }

  function initScrollax() {
    document.querySelectorAll('[data-scrollax]').forEach((el) => {
      const parent = el.closest('[data-scrollax-parent]') || el.parentElement;
      const props = parseScrollax(el.getAttribute('data-scrollax'));
      if (Object.keys(props).length) layers.push({ parent, el, props });
    });
    if (!layers.length) return;

    let on = false;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? visibleParents.add(e.target) : visibleParents.delete(e.target)));
      if (on) onScroll();
    });
    new Set(layers.map((l) => l.parent)).forEach((p) => io.observe(p));

    const toggle = () => {
      if (enabled() && !on) { window.addEventListener('scroll', onScroll, { passive: true }); on = true; onScroll(); }
      else if (!enabled() && on) { window.removeEventListener('scroll', onScroll); on = false; reset(); }
    };
    toggle();
    wide.addEventListener?.('change', toggle);
    reduceMotion.addEventListener?.('change', toggle);
  }

  function init() {
    initBackgrounds();
    initScrollax();
  }

  Kit.parallax = { init, enabled, parseScrollax };

  if (cfg.autoInit === false) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
