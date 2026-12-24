# Changelog

## 3.0.1 - 2026-11-26

- Home page, second hero slide: the portrait of a woman is replaced by a credited AOS Tech Store photo of a man in a coat and scarf, framed so the headline does not cover his face.

## 3.0.0 - 2026-10-23

- Bootstrap 5.3.8, compiled from Sass with the Bootstrap 4 proportions the design was drawn with.
- jQuery and every jQuery plugin removed: vanilla JavaScript with the AOS Tech Store kit modules (mobile menu and sticky header, Swiper 14 hero slider, PhotoSwipe 5 lightbox, scroll reveals, native selects, forms, click-to-load map, AVIF fallback).
- Icons: Lucide inline SVG sprites and a Font Awesome 7.3.1 Brands subset (Twitter becomes X); the Flaticon, Themify and Font Awesome 5 fonts are gone.
- Images: AVIF copies with JPG/PNG fallbacks, real width/height, lazy loading below the fold, a preloaded hero; new high-resolution product photos and replacements for people and brand photos (credits in the README).
- Self-hosted Cinzel and Poppins; minified CSS and JS with a version stamp.
- Forms post to `php/send-email.php` (placeholder recipient, honeypot, visible labels, sending/error/success states); the old mailer addressed to a third party is removed. Searches and shop filters are GET forms that list matching items.
- Maps: the Google Maps script and API key are replaced by a click-to-load OpenStreetMap placeholder.
- Accessibility: skip link, one `<h1>` per page, labelled icon links, keyboard focus styles, keyboard-operable menus and overlays, WCAG AA text contrast (darker brand purple for white labels, scrims on photos).
- SEO: unique titles and descriptions, Open Graph and Twitter tags, JSON-LD, a commented GA4 block.
- Demo content: fashion copy, fictional names, address, phone and email; product names and prices per item.
- Licence (`LICENSE.md`).
- Blog sidebar search: removed the stray magnifier icon box beside the field, so the field spans the full width above the single Search button.

## 1.0.0 - 2020-08-06

- First release.
