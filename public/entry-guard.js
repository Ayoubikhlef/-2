/**
 * Decide whether this document load is the first entry in this tab.
 *
 * The phone loader is an entrance animation, not a route transition. Internal
 * links that trigger a full document load (for example a product page ->
 * /create-website) must hand over to the app immediately, with no loader.
 *
 * Runs synchronously in <head>, before the loader markup is parsed, so the
 * attribute is already set when the browser paints. The flag is per tab and
 * survives full reloads; a new tab or a new browser session enters again.
 */
(function () {
  var KEY = 'aos-entry-shown-v1';
  var root = document.documentElement;
  var show = true;
  try {
    show = sessionStorage.getItem(KEY) !== '1';
    if (show) sessionStorage.setItem(KEY, '1');
  } catch (e) {
    /* Private mode or storage disabled: keep the entrance animation. */
  }
  root.setAttribute('data-aos-entry', show ? 'show' : 'skip');
})();
