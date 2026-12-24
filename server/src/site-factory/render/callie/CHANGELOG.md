# Changelog

## 3.0.1 (2026-10-29)

### Fixed
- Images and widgets that ad blockers (RuAdList/EasyList) blocked or hid were renamed (image folders and files, widget and offer classes).

## 3.0.0 (2026-10-24)

### Changed
- Bootstrap 3.3.7 to 5.3.8, compiled from Sass with the Bootstrap 3 proportions; the grid uses Bootstrap 5 markup and no page needs Bootstrap's JavaScript.
- jQuery 2.2.4 and every plugin removed; the scripts are vanilla JavaScript. Stellar.js became a light Jarallax parallax on the page banners (still images below 768 px and with reduced motion); the mega-menu category tabs, side menu and search overlay have their own script with Esc, focus handling and `aria-expanded`.
- Icons: Lucide SVG sprites per page replace Font Awesome 4; social logos are a Font Awesome 7.3.1 Brands subset, with the X logo for Twitter.
- Montserrat and Muli (Mulish) are self-hosted; no requests to Google Fonts.
- Photos are served as AVIF with the original as fallback (and the JPG when an AVIF is blocked), with real dimensions and lazy loading below the first screen.
- New photos at twice their display size (the post photos were 700 px wide and blurred on tablets and high-density screens).
- CSS and JS are minified with esbuild (`npm run build`).
- Contrast: a darker pink for text, buttons and links, category labels on photos as white-on-pink labels, darker meta text, lighter greys on the dark footer, a darker tint behind page-banner titles.

### Fixed
- No form worked: the newsletter, contact and comment forms had no handler or required fields, and the header search went nowhere. They now post to `php/send-email.php` and show the result in the page; the search opens `category.html?q=`.
- Menu, category, tag and footer links pointed to `#`; they now open the matching page (a Privacy section was added to About for the footer link).
- The Bootstrap 3 stylesheet requested Glyphicons font files that were not shipped (404s).
- Typo "Healtth" in the mega menu.

### Added
- Unique titles, descriptions, Open Graph and Twitter tags, structured data (`WebSite`, `AboutPage`, `ProfilePage`, `BlogPosting`, `CollectionPage`, `ContactPage`), an SVG favicon, an og-image and a commented Google Analytics 4 placeholder.
- Skip link, `<main>` landmark, one `<h1>` per page, labelled buttons and form fields, image alt text, named social links, visible focus rings, mega menus that open on keyboard focus.
- README, this changelog and LICENSE.md.

### Removed
- Bootstrap 3 CSS and JS, Font Awesome 4, jQuery, Stellar.js, IE shims (html5shiv, respond.js), Google+ links, unused theme rules, obsolete vendor prefixes, an unused photo and the CC BY 3.0 licence comments.
