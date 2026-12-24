// Entry point for assets/js/main.min.js (npm run js): the kit modules, then the template script. Each
// file is a classic script; esbuild concatenates them into one IIFE bundle. Every module does nothing
// on a page without its markup, so all pages load the same bundle. The vendor libraries (Bootstrap on
// shop.html, Swiper on product_details.html, PhotoSwipe on elements.html) stay separate files, loaded
// only by the pages that use them.
import './config.js';
import './kit/avif-fallback.js';
import './kit/mobile-nav.js';
import './kit/reveal.js';
import './kit/sliders.js';
import './kit/video-dialog.js';
import './kit/gallery.js';
import './kit/map.js';
import './kit/form.js';
import './main.js';
