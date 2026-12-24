// Kit settings, bundled first in assets/js/main.min.js (before the kit modules read them).
// avifFallback.selectors: elements whose AVIF background comes from the stylesheet (hero slides,
// the collection band); kit/avif-fallback.js swaps in the JPEG when the AVIF fails to load.
window.KitConfig = Object.assign({}, window.KitConfig, {
  avifFallback: { selectors: ['.slider-bg1', '.slider-bg2', '.slider-bg3', '.collection'] }
});
