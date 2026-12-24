// Entry point for js/main.min.js (npm run js): the kit modules, then the template script.
// Each file is a classic script; esbuild concatenates them into one IIFE bundle. Swiper and
// PhotoSwipe load on their own from vendor/ on the pages that use them.
import './kit/avif-fallback.js';
import './kit/sliders.js';
import './kit/gallery.js';
import './kit/video-dialog.js';
import './kit/form.js';
import './kit/map.js';
import './main.js';
