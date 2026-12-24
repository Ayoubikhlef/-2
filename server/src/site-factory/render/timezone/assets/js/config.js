// Kit settings, read by the kit modules when they start (bundled first by assets/js/index.js).
// The page-title band, the video band and its "Next video" box take their backgrounds from the
// stylesheet: avif-fallback.js swaps in the PNG when a browser cannot show their AVIF copies.
window.KitConfig = window.KitConfig || {};
window.KitConfig.avifFallback = { selectors: ['.slider-height2', '.video-area', '.thumb-content'] };
