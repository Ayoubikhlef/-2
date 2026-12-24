/*  ---------------------------------------------------
    Template Name: GymLife
    Description: Gym and fitness HTML template
    Author: AOS Tech Store
    Author URI: https://aos-tech.store
---------------------------------------------------------  */

/*
 * Vanilla JavaScript (3.0). What happened to each 1.0 (jQuery) block:
 *   Preloader (#preloder)               -> deleted with its markup and CSS (it hid the page until load)
 *   Background Set (.set-bg data-setbg) -> inline style="background-image" in the HTML (class kept for its CSS)
 *   Canvas Menu + SlickNav              -> initOffcanvas(): the menu list is in the panel markup; initSubmenus()
 *   Search model (fadeIn/fadeOut)       -> initSearch(); the form sends ?q= to blog.html, initBlogSearch()
 *   Masonry (gallery)                   -> CSS floats (every tile has the same height)
 *   Owl Carousel (hero, team, quotes)   -> initSliders(): kit sliders.js (Swiper 14), same Owl options
 *   Magnific Popup image / iframe       -> kit gallery.js (PhotoSwipe) / kit video-dialog.js, no code here
 *   Barfiller                           -> initBars(): widths and labels in the markup, filled on scroll
 *   Timetable filter                    -> initTimetable(): buttons with aria-pressed
 *   document.write(year)                -> initYear()
 *   (new) BMI calculator                -> initBmi(): works out the BMI in the page
 */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var arrows = ['<svg class="lucide" aria-hidden="true"><use href="#i-chevron-left"/></svg>', '<svg class="lucide" aria-hidden="true"><use href="#i-chevron-right"/></svg>'];

    /* Off-canvas menu (below 992 px): the burger opens the panel, the ×, the overlay and Esc close it */
    function initOffcanvas() {
        var panel = document.querySelector('.offcanvas-menu-wrapper');
        var overlay = document.querySelector('.offcanvas-menu-overlay');
        var opener = document.querySelector('.canvas-open');
        if (!panel || !opener) return;
        var closer = panel.querySelector('.canvas-close');
        function setOpen(open) {
            panel.classList.toggle('show-offcanvas-menu-wrapper', open);
            if (overlay) overlay.classList.toggle('active', open);
            opener.setAttribute('aria-expanded', String(open));
            if (open) {
                (closer || panel).focus();
            } else if (panel.contains(document.activeElement)) {
                opener.focus();
            }
        }
        opener.addEventListener('click', function () { setOpen(true); });
        if (closer) closer.addEventListener('click', function () { setOpen(false); });
        if (overlay) overlay.addEventListener('click', function () { setOpen(false); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && panel.classList.contains('show-offcanvas-menu-wrapper')) setOpen(false);
        });
        // Back to the desktop layout: close the panel
        window.addEventListener('resize', function () {
            if (window.innerWidth >= 992 && panel.classList.contains('show-offcanvas-menu-wrapper')) setOpen(false);
        });
        // The search button inside the panel closes the panel first
        panel.querySelectorAll('.search-switch').forEach(function (btn) {
            btn.addEventListener('click', function () { setOpen(false); });
        });
    }

    /* Off-canvas "Pages" submenu: a disclosure button next to the link */
    function initSubmenus() {
        document.querySelectorAll('.canvas-menu .sub-toggle').forEach(function (btn) {
            var list = document.getElementById(btn.getAttribute('aria-controls'));
            if (!list) return;
            btn.addEventListener('click', function () {
                var open = btn.getAttribute('aria-expanded') !== 'true';
                btn.setAttribute('aria-expanded', String(open));
                list.hidden = !open;
            });
        });
    }

    /* Full-screen search: opens from the header (and panel) search buttons */
    function initSearch() {
        var box = document.querySelector('.search-model');
        if (!box) return;
        var input = box.querySelector('input');
        var closer = box.querySelector('.search-close-switch');
        var lastOpener = null;
        function setOpen(open) {
            box.classList.toggle('is-open', open);
            box.setAttribute('aria-hidden', String(!open));
            if (open) {
                if (input) input.focus();
            } else {
                if (input) input.value = '';
                if (lastOpener && document.body.contains(lastOpener) && lastOpener.offsetParent !== null) lastOpener.focus();
                else if (lastOpener) document.querySelector('.canvas-open').focus();
            }
        }
        document.querySelectorAll('.search-switch').forEach(function (btn) {
            btn.addEventListener('click', function () { lastOpener = btn; setOpen(true); });
        });
        if (closer) closer.addEventListener('click', function () { setOpen(false); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && box.classList.contains('is-open')) setOpen(false);
        });
    }

    /* blog.html?q=…: shows the posts whose title or excerpt contains the words */
    function initBlogSearch() {
        var list = document.querySelector('.blog-section .blog-list');
        var note = document.querySelector('.blog-search-note');
        if (!list || !note) return;
        var q = (new URLSearchParams(window.location.search).get('q') || '').trim();
        if (!q) return;
        var words = q.toLowerCase().split(/\s+/);
        var shown = 0;
        list.querySelectorAll('.blog-item').forEach(function (item) {
            var text = item.textContent.toLowerCase();
            var hit = words.every(function (w) { return text.indexOf(w) !== -1; });
            item.hidden = !hit;
            if (hit) shown += 1;
        });
        note.textContent = shown ? shown + (shown === 1 ? ' post' : ' posts') + ' found for “' + q + '”.' : 'No posts found for “' + q + '”. Try another word.';
        note.hidden = false;
        document.querySelectorAll('.blog-pagination').forEach(function (p) { p.hidden = true; });
    }

    /* Hero, team and testimonial sliders: kit sliders.js with the original Owl options */
    function initSliders() {
        if (!window.Kit || !Kit.sliders) return;
        Kit.sliders.fromOwl('.hs-slider', {
            loop: true, margin: 0, nav: true, items: 1, dots: false,
            animateOut: 'fadeOut', animateIn: 'fadeIn', navText: arrows,
            smartSpeed: 1200, autoHeight: false, autoplay: false
        });
        Kit.sliders.fromOwl('.ts-slider', {
            loop: true, margin: 0, items: 3, dots: true, cloneForLoop: true,
            smartSpeed: 1200, autoHeight: false, autoplay: true,
            responsive: { 320: { items: 1 }, 768: { items: 2 }, 992: { items: 3 } }
        });
        Kit.sliders.fromOwl('.ts_slider', {
            loop: true, margin: 0, items: 1, dots: false, nav: true, navText: arrows,
            smartSpeed: 1200, autoHeight: false, autoplay: true
        });
    }

    /* Skill bars (about page): widths come from data-percentage, filled when they scroll into view */
    function initBars() {
        var bars = document.querySelectorAll('.barfiller');
        if (!bars.length) return;
        function fill(bar) { bar.classList.add('is-filled'); }
        if (reduceMotion || !('IntersectionObserver' in window)) { bars.forEach(fill); return; }
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                fill(entry.target);
                io.unobserve(entry.target);
            });
        }, { threshold: 0.2 });
        bars.forEach(function (bar) { io.observe(bar); });
    }

    /* Class timetable: the filter buttons highlight the classes of one kind */
    function initTimetable() {
        var controls = document.querySelectorAll('.table-controls button[data-tsfilter]');
        var table = document.querySelector('.class-timetable');
        if (!controls.length || !table) return;
        var cells = table.querySelectorAll('.ts-meta');
        controls.forEach(function (btn) {
            btn.addEventListener('click', function () {
                var filter = btn.getAttribute('data-tsfilter');
                controls.forEach(function (b) {
                    b.classList.toggle('active', b === btn);
                    b.setAttribute('aria-pressed', String(b === btn));
                });
                table.classList.toggle('filtering', filter !== 'all');
                cells.forEach(function (cell) {
                    cell.classList.toggle('show', filter !== 'all' && cell.getAttribute('data-tsmeta') === filter);
                });
            });
        });
    }

    /* BMI calculator: height (cm) and weight (kg) give the BMI and its weight status from the chart */
    function initBmi() {
        var form = document.querySelector('.bmi-form');
        if (!form) return;
        var out = form.querySelector('.bmi-result');
        var rows = document.querySelectorAll('.chart-table tbody tr');
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var invalid = [];
            form.querySelectorAll('input, select').forEach(function (field) {
                var bad = !field.checkValidity();
                field.setAttribute('aria-invalid', String(bad));
                if (bad) invalid.push(field);
            });
            if (invalid.length) {
                rows.forEach(function (row) { row.classList.remove('is-current'); });
                out.textContent = 'Please enter your height (100–250 cm) and weight (30–300 kg).';
                out.classList.add('is-error');
                out.hidden = false;
                invalid[0].focus();
                return;
            }
            out.classList.remove('is-error');
            var cm = parseFloat(form.elements.height.value);
            var kg = parseFloat(form.elements.weight.value);
            var bmi = kg / Math.pow(cm / 100, 2);
            var band = bmi < 18.5 ? 0 : bmi < 25 ? 1 : bmi < 30 ? 2 : 3;
            var status = ['Underweight', 'Healthy', 'Overweight', 'Obese'][band];
            rows.forEach(function (row, i) { row.classList.toggle('is-current', i === band); });
            out.textContent = 'Your BMI is ' + bmi.toFixed(1) + ': ' + status + '.';
            out.hidden = false;
        });
    }

    /* Footer copyright year */
    function initYear() {
        var year = String(new Date().getFullYear());
        document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = year; });
    }

    function init() {
        initOffcanvas();
        initSubmenus();
        initSearch();
        initBlogSearch();
        initSliders();
        initBars();
        initTimetable();
        initBmi();
        initYear();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
