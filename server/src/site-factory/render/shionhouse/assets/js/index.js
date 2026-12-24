// Entry point for assets/js/main.min.js (npm run js): the kit modules, then the template script.
// Each file is a classic script; esbuild concatenates them into one IIFE bundle. Swiper and
// PhotoSwipe stay separate files (vendor/), loaded only on the pages that use them.
import './kit-config.js';
import './kit/avif-fallback.js';
import './kit/reveal.js';
import './kit/sliders.js';
import './kit/mobile-nav.js';
import './kit/gallery.js';
import './kit/form.js';
import './kit/map.js';
import './main.js';
