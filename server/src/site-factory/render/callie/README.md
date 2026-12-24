# Callie: Lifestyle Blog and Magazine Template

A lifestyle, fashion, health and travel magazine by AOS Tech Store: a featured-post grid, post cards with categories, a mega menu with category tabs, a slide-out side menu, a search overlay, social and newsletter widgets, plus category, post, author, about, contact and regular (typography) pages. Bootstrap 5.3.8, vanilla JavaScript, no jQuery and no third-party requests at runtime.

## Pages

- `index.html`: home (featured posts, recent and most-read posts, sidebar widgets)
- `category.html`: a category's posts (also the search results page: `category.html?q=...`)
- `blog-post.html`: one post with share buttons, author box, comments and a comment form
- `author.html`: the author's profile and posts
- `about.html`: our story, vision and privacy notes
- `contact.html`: contact details and contact form
- `blank.html`: regular page with typography and elements

## Files

```text
css/style.css            compiled Sass (readable); css/style.min.css is what the pages load
css/kit/                 kit module styles (imported into the bundle)
css/icon-masks.css       Lucide icons drawn from CSS (menu caret, quote mark, newsletter envelope)
fonts/                   Montserrat and Mulish ("Muli") 400/700, Latin + Latin Extended, OFL licences
img/                     JPG/PNG originals with AVIF copies; og-image.jpg and favicon.svg
js/main.js               template script (search overlay, side menu, mega-menu tabs, search title, footer year)
js/main.min.js           minified main.js (what the pages load)
js/kit/                  kit modules: avif-fallback, form, parallax (Jarallax page banners)
php/send-email.php       handler for the contact, comment and newsletter forms
scss/                    Sass source: style.scss, _bootstrap (Bootstrap 5.3.8 settings), _bs3-compat,
                         _fonts, _theme (theme styles), _compat, _a11y
tools/                   build scripts (images, icons, Font Awesome subset, version stamp)
vendor/                  Bootstrap 5.3.8 (Sass), Jarallax 3.1.0, Font Awesome 7.3.1 Brands subset
```

## Build

Requires Node.js 20.19 or newer.

```bash
npm install
npm run build     # Sass + esbuild CSS, esbuild JS, icon sprites, ?v= stamps
npm run watch     # recompile css/style.css while you edit scss/ (run npm run build before publishing)
npm run images    # write an .avif for new JPG/PNG images and update the markup
npm run icons     # rebuild the per-page icon sprites and css/icon-masks.css
npm run icons:fa  # rebuild the Font Awesome Brands subset (needs Python fontTools + brotli)
```

`npm run build` compiles `scss/style.scss` with Dart Sass into `css/style.css`, minifies it with esbuild into `css/style.min.css`, minifies `js/main.js` into `js/main.min.js`, writes each page's icon sprite and stamps `?v=3.0.0` on every local CSS/JS reference. Edit the Sass and `js/main.js`, never the `.min` files.

## Customising

### Colours

The pink accent `#ee4266` stays on decoration (menu borders, the active tab line, selection, the quote circle). Where pink is text, or a fill under white text, the theme uses the darker `#d81d4b` (5:1 on white): links on hover, category names, buttons and the category labels on photos. Meta text is `#6b6d72`; the footer uses lighter greys on its dark ground. If you change a colour, keep text at 4.5:1 against its background, then run `npm run build`.

### Fonts

Montserrat (headings) and Muli/Mulish (text) are self-hosted in `scss/_fonts.scss`. To use another font, copy its woff2 files into `fonts/`, write its `@font-face` rules there and change the `font-family` names in `scss/_theme.scss`.

### Grid and Bootstrap

`scss/_bootstrap.scss` compiles Bootstrap 5.3.8 from `vendor/bootstrap/5.3.8/scss/` with the Bootstrap 3 proportions the design was drawn with (14 px base, 30 px gutters, 750/970/1170 px containers); `_bs3-compat.scss` keeps the few Bootstrap 3 behaviours the theme relies on (media objects, tab panes, block rows below 992 px). No page needs Bootstrap's JavaScript.

### Icons

Interface icons are [Lucide](https://lucide.dev/icons) SVGs: write `<svg class="lucide" aria-hidden="true"><use href="#i-NAME"/></svg>` and run `npm run icons`, which writes each page's sprite after `<body>`. Social logos are Font Awesome Brands (`<i class="fa-brands fa-NAME">`); run `npm run icons:fa` after adding one.

### Photos

Replace the files in `img/` and run `npm run images`: it writes the AVIF copies, the `<picture>` markup, real `width`/`height` and the `image-set()` banners. If a browser cannot load an AVIF, `js/kit/avif-fallback.js` switches that photo to its JPG. The page banners scroll with a light parallax (Jarallax) from 768 px; below that, and with reduced motion, they are still images.

### Forms

The contact, comment and newsletter forms post to `php/send-email.php`. Set `to` (your address) and `from` (an address on your domain) at the top of that file. The forms are sent with `fetch` and show the result under the button; on a host without PHP they show an error message. The header search opens `category.html?q=...`, which names the query in the page title; connect it to your own search when you add a back end.

### SEO and analytics

Each page has its own title, description, Open Graph tags and `img/og-image.jpg`; the pages carry `WebSite`, `AboutPage`, `ProfilePage`, `BlogPosting`, `CollectionPage` and `ContactPage` structured data with relative URLs. When the site is live, add a canonical link and `og:url` with your real address. To add Google Analytics 4, uncomment the GA4 block in each `<head>` and replace `G-XXXXXXXXXX` with your Measurement ID.

### Demo content

Clara Bennett, the commenters, the address (48 Example Lane, Springfield), the phone number and `ayoub.office.services@gmail.com` are fictional. Replace them, the follower counts and the lorem ipsum with your own. The advertising boxes are placeholders.

## Accessibility

Skip link, a `<main>` landmark and one `<h1>` per page, labelled menu, search and close buttons with `aria-expanded`, a focus-trapped side menu that closes with Esc, mega menus that open on keyboard focus, keyboard-operable category tabs, labelled form fields with spoken status messages, named image and social links, visible focus rings, and text colours that meet WCAG AA.

## Browser support

Current Chrome, Edge, Firefox and Safari (desktop and mobile). The build targets Chrome/Edge 109, Firefox 115 and Safari 15.6.

## Credits

- [Bootstrap](https://getbootstrap.com) 5.3.8: MIT
- [Jarallax](https://github.com/nk-o/jarallax) 3.1.0: MIT
- [Lucide](https://lucide.dev) icons (lucide-static 1.49.0, inline SVG): ISC
- [Font Awesome Free](https://fontawesome.com) 7.3.1 Brands (subset): icons CC BY 4.0, font SIL OFL 1.1, code MIT (`vendor/fontawesome/7.3.1/LICENSE.txt`)
- [Montserrat](https://fonts.google.com/specimen/Montserrat) and [Mulish](https://fonts.google.com/specimen/Mulish): SIL OFL 1.1 (`fonts/*/OFL.txt`)
- Kit modules (`js/kit/`, `css/kit/`) and `php/send-email.php`: AOS Tech Store
- Build tools (not part of the pages): Dart Sass, esbuild, sharp
- Photos from [AOS Tech Store](https://aos-tech.store) (AOS Tech Store License):
  - `img/post-1.jpg`: Simon English, https://aos-tech.store/photos/48nerZQCHgo
  - `img/widget-1.jpg`: Simon English, https://aos-tech.store/photos/48nerZQCHgo
  - `img/post-2.jpg`: Dhony Koswara, https://aos-tech.store/photos/uxxGF7g754U
  - `img/widget-2.jpg`: Dhony Koswara, https://aos-tech.store/photos/uxxGF7g754U
  - `img/galery-6.jpg`: Dhony Koswara, https://aos-tech.store/photos/uxxGF7g754U
  - `img/post-3.jpg`: Sage Friedman, https://aos-tech.store/photos/HS5CLnQbCOc
  - `img/hot-post-1.jpg`: Sage Friedman, https://aos-tech.store/photos/HS5CLnQbCOc
  - `img/header-1.jpg`: Sage Friedman, https://aos-tech.store/photos/HS5CLnQbCOc
  - `img/galery-2.jpg`: Sage Friedman, https://aos-tech.store/photos/HS5CLnQbCOc
  - `img/widget-3.jpg`: Sage Friedman, https://aos-tech.store/photos/HS5CLnQbCOc
  - `img/post-4.jpg`: David Whipple, https://aos-tech.store/photos/PktK6GuC3U4
  - `img/widget-4.jpg`: David Whipple, https://aos-tech.store/photos/PktK6GuC3U4
  - `img/post-5.jpg`: Gabriel Gurrola, https://aos-tech.store/photos/2UuhMZEChdc
  - `img/hot-post-2.jpg`: Gabriel Gurrola, https://aos-tech.store/photos/2UuhMZEChdc
  - `img/media-1.jpg`: Gabriel Gurrola, https://aos-tech.store/photos/2UuhMZEChdc
  - `img/galery-3.jpg`: Gabriel Gurrola, https://aos-tech.store/photos/2UuhMZEChdc
  - `img/post-6.jpg`: Maksim Tarasov, https://aos-tech.store/photos/bFTVxTo266E
  - `img/hot-post-3.jpg`: Maksim Tarasov, https://aos-tech.store/photos/bFTVxTo266E
  - `img/post-7.jpg`: Joe Hepburn, https://aos-tech.store/photos/EcWFOYOpkpY
  - `img/header-2.jpg`: Joe Hepburn, https://aos-tech.store/photos/EcWFOYOpkpY
  - `img/widget-5.jpg`: Joe Hepburn, https://aos-tech.store/photos/EcWFOYOpkpY
  - `img/post-8.jpg`: Aviv Rachmadian, https://aos-tech.store/photos/7F7kEHj72MQ
  - `img/widget-6.jpg`: Aviv Rachmadian, https://aos-tech.store/photos/7F7kEHj72MQ
  - `img/post-9.jpg`: Febe Vanermen, https://aos-tech.store/photos/4mluzm805-I
  - `img/post-10.jpg`: Jake Melara, https://aos-tech.store/photos/Yh6K2eTr_FY
  - `img/widget-8.jpg`: Jake Melara, https://aos-tech.store/photos/Yh6K2eTr_FY
  - `img/galery-5.jpg`: Jake Melara, https://aos-tech.store/photos/Yh6K2eTr_FY
  - `img/post-11.jpg`: Florian Olivo, https://aos-tech.store/photos/4hbJ-eymZ1o
  - `img/widget-9.jpg`: Florian Olivo, https://aos-tech.store/photos/4hbJ-eymZ1o
  - `img/post-12.jpg`: Jamie Street, https://aos-tech.store/photos/qWYvQMIJyfE
  - `img/widget-10.jpg`: Jamie Street, https://aos-tech.store/photos/qWYvQMIJyfE
  - `img/galery-4.jpg`: Jamie Street, https://aos-tech.store/photos/qWYvQMIJyfE
  - `img/post-13.jpg`: Jeremy Wong Weddings, https://aos-tech.store/photos/464ps_nOflw
  - `img/media-2.jpg`: Jeremy Wong Weddings, https://aos-tech.store/photos/464ps_nOflw
  - `img/galery-1.jpg`: Jeremy Wong Weddings, https://aos-tech.store/photos/464ps_nOflw
  - `img/avatar-1.jpg`: Giorgio Trovato, https://aos-tech.store/photos/VzusBjHlKM8
  - `img/avatar-3.jpg`: Compagnons, https://aos-tech.store/photos/MQ2xYBHImKM
- `img/avatar-2.jpg`: carried over from the original template (source not recorded). The advertising placeholders and logos are the template's own.

## Licence

Callie (free edition) is a free template by [AOS Tech Store](https://aos-tech.store Keep the visible AOS Tech Store credit link; [`LICENSE.md`](LICENSE.md) has the full terms. To remove the credit, buy a licence: https://aos-tech.store Third-party libraries, fonts, icons and photos keep their own licences.

## Support

For questions or issues, visit [AOS Tech Store](https://aos-tech.store
