/*
 * Callie: template script (vanilla JavaScript, no dependencies).
 * One function per feature; each returns early when its markup is missing.
 *
 *   initSearch         header search overlay (Esc / x close, focus returns to the button)
 *   initAsideNav       slide-out side menu: focus kept inside, Esc / outside click / x close
 *   initAsideDropdown  "Categories" sub-list inside the side menu
 *   initMegaTabs       category tabs in the Lifestyle mega menu
 *   initSearchTitle    category.html?q=… (the header search) names the query in the page title
 *   initYear           current year in the footer copyright
 * Background parallax on the page banners is the kit's js/kit/parallax.js (Jarallax).
 */
(function () {
  'use strict';

  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

  function initSearch() {
    var btn = document.querySelector('.search-btn');
    var panel = document.getElementById('nav-search');
    if (!btn || !panel) return;
    var input = panel.querySelector('input');
    var closeBtn = panel.querySelector('.search-close');

    function isOpen() {
      return panel.classList.contains('active');
    }

    function open() {
      panel.classList.add('active');
      btn.setAttribute('aria-expanded', 'true');
      if (input) input.focus();
    }

    function close() {
      panel.classList.remove('active');
      btn.setAttribute('aria-expanded', 'false');
      btn.focus();
    }

    btn.addEventListener('click', function () {
      if (isOpen()) close(); else open();
    });
    if (closeBtn) closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen()) close();
    });
  }

  function initAsideNav() {
    var btn = document.querySelector('.aside-btn');
    var aside = document.getElementById('nav-aside');
    if (!btn || !aside) return;
    var nav = document.getElementById('nav');
    var closeBtn = aside.querySelector('.nav-aside-close');

    function isOpen() {
      return aside.classList.contains('active');
    }

    function open() {
      aside.classList.add('active');
      aside.removeAttribute('inert');
      if (nav) nav.classList.add('shadow-active');
      btn.setAttribute('aria-expanded', 'true');
      (closeBtn || aside).focus();
    }

    function close(returnFocus) {
      aside.classList.remove('active');
      aside.setAttribute('inert', '');
      if (nav) nav.classList.remove('shadow-active');
      btn.setAttribute('aria-expanded', 'false');
      if (returnFocus !== false) btn.focus();
    }

    // Closed, the panel sits off-screen: keep it out of the tab order.
    aside.setAttribute('inert', '');

    btn.addEventListener('click', function () {
      if (isOpen()) close(); else open();
    });
    if (closeBtn) closeBtn.addEventListener('click', function () { close(); });

    // A click outside the panel closes it.
    document.addEventListener('click', function (e) {
      if (isOpen() && !aside.contains(e.target) && !btn.contains(e.target)) close(false);
    });

    document.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') {
        close();
        return;
      }
      // Keep Tab and Shift+Tab inside the open panel.
      if (e.key !== 'Tab') return;
      var items = Array.prototype.filter.call(aside.querySelectorAll(FOCUSABLE), function (el) {
        return el.offsetParent !== null;
      });
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !aside.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !aside.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  function initAsideDropdown() {
    document.querySelectorAll('.nav-aside-menu .has-dropdown > .aside-dropdown-toggle').forEach(function (toggle) {
      toggle.addEventListener('click', function () {
        var open = toggle.parentElement.classList.toggle('active');
        toggle.setAttribute('aria-expanded', String(open));
      });
    });
  }

  function initMegaTabs() {
    document.querySelectorAll('.tab-dropdown').forEach(function (menu) {
      var tabs = menu.querySelectorAll('.tab-nav [role="tab"]');
      if (!tabs.length) return;

      function select(tab, focus) {
        var target = document.getElementById(tab.getAttribute('aria-controls'));
        if (!target) return;
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          t.parentElement.classList.toggle('active', on);
        });
        menu.querySelectorAll('.tab-pane').forEach(function (pane) {
          var on = pane === target;
          pane.classList.toggle('active', on);
          pane.classList.toggle('show', on);
        });
        if (focus) tab.focus();
      }

      tabs.forEach(function (tab, i) {
        tab.addEventListener('click', function (e) {
          e.preventDefault();
          select(tab);
        });
        tab.addEventListener('keydown', function (e) {
          var step = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
          if (!step) return;
          e.preventDefault();
          select(tabs[(i + step + tabs.length) % tabs.length], true);
        });
      });
    });
  }

  function initSearchTitle() {
    var title = document.querySelector('[data-search-title]');
    if (!title) return;
    var q = new URLSearchParams(window.location.search).get('q');
    if (!q || !q.trim()) return;
    title.textContent = 'Search: ' + q.trim().slice(0, 80);
    document.title = 'Search: ' + q.trim().slice(0, 80) + ' | Callie';
  }

  function initYear() {
    var year = String(new Date().getFullYear());
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = year;
    });
  }

  function init() {
    initSearch();
    initAsideNav();
    initAsideDropdown();
    initMegaTabs();
    initSearchTitle();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
