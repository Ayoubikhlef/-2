/*!
 * Shionhouse main.js: the template's own behaviour, in vanilla JavaScript.
 * Library features live in the kit modules bundled before this file (assets/js/index.js):
 *   assets/js/kit/mobile-nav.js  mobile menu (was SlickNav) and the sticky header
 *   assets/js/kit/sliders.js     Swiper 14 hero slider (was Slick)
 *   assets/js/kit/reveal.js      scroll entrances (was WOW.js + animate.css)
 *   assets/js/kit/gallery.js     image lightbox on the Elements page (was Magnific Popup)
 *   assets/js/kit/form.js        form validation and sending (was jquery.validate + contact.js)
 *   assets/js/kit/map.js         click-to-load map (was the Google Maps JS API)
 */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* Back to top: shown after 400 px of scrolling (the sticky header switches at the same point). */
  function initBackToTop() {
    const box = document.getElementById('back-top');
    if (!box) return;
    const link = box.querySelector('a');
    const update = () => box.classList.toggle('is-visible', window.scrollY >= 400);
    window.addEventListener('scroll', update, { passive: true });
    update();
    if (!link) return;
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
      const target = document.getElementById('main') || document.body;
      if (target.focus) target.focus({ preventScroll: true });
    });
  }

  /* Home hero: the original Slick options (fade, autoplay every 4 s, dots, no arrows). */
  function initHeroSlider() {
    if (!window.Kit || !Kit.sliders) return;
    if (!document.querySelector('.slider-active')) return;
    Kit.sliders.fromSlick('.slider-active', {
      autoplay: true,
      autoplaySpeed: 4000,
      dots: true,
      fade: true,
      arrows: false,
      slidesToShow: 1,
      slidesToScroll: 1
    });
  }

  /* Search overlay: opens from the header search buttons, closes on the x, Esc or a backdrop click. */
  function initSearch() {
    const box = document.querySelector('.search-model-box');
    if (!box) return;
    const input = box.querySelector('input');
    const closeBtn = box.querySelector('.search-close-btn');
    const toggles = document.querySelectorAll('.search-switch');
    let opener = null;

    const open = (e) => {
      opener = e && e.currentTarget;
      box.classList.add('is-open');
      toggles.forEach((t) => t.setAttribute('aria-expanded', 'true'));
      if (input) input.focus();
    };
    const close = () => {
      if (!box.classList.contains('is-open')) return;
      box.classList.remove('is-open');
      toggles.forEach((t) => t.setAttribute('aria-expanded', 'false'));
      if (input) input.value = '';
      if (opener) opener.focus();
    };

    toggles.forEach((t) => t.addEventListener('click', open));
    if (closeBtn) closeBtn.addEventListener('click', close);
    box.addEventListener('click', (e) => { if (e.target === box || e.target === box.firstElementChild) close(); });
    document.addEventListener('keydown', (e) => {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') { close(); return; }
      // Keep Tab inside the open dialog (close button and field).
      if (e.key === 'Tab') {
        const items = [...box.querySelectorAll('button, input')];
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* Desktop submenu (Blog): opens on hover as before, and from the keyboard too. Enter (or a tap)
   * on the parent link opens it and sets aria-expanded; a second Enter follows the link. Esc
   * closes it and returns focus to the parent link, as does focus or a click moving elsewhere. */
  function initSubmenus() {
    const items = document.querySelectorAll('.main-menu nav > ul > li');
    let pointer = '';
    items.forEach((li) => {
      const link = li.querySelector(':scope > a');
      const sub = li.querySelector(':scope > ul.submenu');
      if (!link || !sub) return;
      link.setAttribute('aria-expanded', 'false');
      const set = (open) => {
        li.classList.toggle('is-open', open);
        link.setAttribute('aria-expanded', String(open));
      };
      link.addEventListener('pointerdown', (e) => { pointer = e.pointerType; });
      link.addEventListener('click', (e) => {
        const isOpen = li.classList.contains('is-open');
        const keyboard = e.detail === 0;
        if ((keyboard || pointer === 'touch') && !isOpen) {
          e.preventDefault();
          set(true);
        }
        pointer = '';
      });
      li.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || !li.classList.contains('is-open')) return;
        set(false);
        link.focus();
      });
      li.addEventListener('focusout', (e) => {
        if (!li.contains(e.relatedTarget)) set(false);
      });
      document.addEventListener('click', (e) => {
        if (!li.contains(e.target)) set(false);
      });
    });
  }


  /* ?q=word lists the matching items: blog.html (sidebar search on blog and blog_details) filters
   * the posts, shop.html (header search) filters the products. */
  function filterByQuery(listSelector, itemSelector, inputId, noun, resetHref) {
    const list = document.querySelector(listSelector);
    if (!list) return;
    const q = (new URLSearchParams(window.location.search).get('q') || '').trim();
    if (!q) return;
    const input = document.getElementById(inputId);
    if (input) input.value = q;
    const words = q.toLowerCase().split(/\s+/);
    let shown = 0;
    const items = list.querySelectorAll(itemSelector);
    items.forEach((item) => {
      const text = item.textContent.toLowerCase();
      const match = words.every((w) => text.includes(w));
      const box = item.closest('.new-arrival2 [class*="col-"]') || item;
      box.hidden = !match;
      if (match) shown++;
    });
    const status = document.createElement('p');
    status.className = 'search-status';
    status.setAttribute('role', 'status');
    status.textContent = shown
      ? `${shown} ${shown === 1 ? noun : noun + 's'} match “${q}”.`
      : `No ${noun}s match “${q}”. Try another word.`;
    const link = document.createElement('a');
    link.href = resetHref;
    link.textContent = ' Show all';
    status.appendChild(link);
    list.insertBefore(status, list.firstChild);
    const pager = list.querySelector('.blog-pagination');
    if (pager) pager.hidden = true;
  }

  function initSearchResults() {
    filterByQuery('.blog_left_sidebar', '.blog_item', 'sidebar-search', 'post', 'blog.html');
    filterByQuery('.new-arrival2', '.single-new-arrival', 'search-input', 'product', 'shop.html');
  }

  /* Elements page sample form: validates in the browser and confirms locally (it sends nothing). */
  function initLocalForms() {
    document.querySelectorAll('form[data-local-form]').forEach((form) => {
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      status.className = 'local-form-status';
      form.appendChild(status);
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        status.textContent = form.getAttribute('data-success') || 'Thank you!';
        form.reset();
      });
    });
  }

  /* Footer year. */
  function initYear() {
    const year = String(new Date().getFullYear());
    document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = year; });
  }

  function init() {
    initBackToTop();
    initHeroSlider();
    initSearch();
    initSubmenus();
    initSearchResults();
    initLocalForms();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
