# Shionhouse - Fashion and Clothing Shop HTML Template

A website template for fashion labels, clothing boutiques and accessory shops: nine pages built with Bootstrap 5.3.8 and vanilla JavaScript. No jQuery, no third-party requests at runtime (the maps load only when a visitor clicks "Show map").

## Pages

| Page | File | Sections |
|------|------|----------|
| Home | `index.html` | Hero slider, category cards, new arrivals, collection banner, promo cards, services |
| Shop | `shop.html` | Filters (category, type, size, colour, price), product grid, header search results |
| Product details | `product_details.html` | Description, product gallery, studio map, question form, promo cards |
| About | `about.html` | Story, photos, category cards, services |
| Blog | `blog.html` | Post list, sidebar (search, categories, recent posts, tags, Instagram, newsletter) |
| Blog details | `blog_details.html` | Article, author, comments, comment form, sidebar |
| Contact | `contact.html` | Map, contact form, contact details |
| Elements | `elements.html` | Typography, buttons, lists, tables, forms, image gallery with lightbox |
| Thank you | `main.html` | Template information page |

## Quick start

Open `index.html` in a browser, or upload the folder to any web host. Edit the HTML files to change the content. Everything the pages need is in the folder; nothing loads from a CDN.

The forms need PHP to send email (see [Forms](#forms)). Everything else is static.

## File structure

```
shionhouse/
├── *.html                  the pages
├── assets/
│   ├── css/
│   │   ├── style.min.css   the theme stylesheet the pages load (built from assets/scss/)
│   │   ├── bootstrap.min.css  Bootstrap 5.3.8, compiled with the template's settings
│   │   ├── style.css, bootstrap.css  the same, not minified
│   │   └── kit/            styles of the kit modules (compiled into style.min.css)
│   ├── scss/               the source of both stylesheets
│   │   ├── style.scss      entry: kit styles, fonts, theme partials
│   │   ├── bootstrap.scss  entry for bootstrap.min.css: only the Bootstrap parts the pages use
│   │   ├── _color.scss     colours
│   │   ├── _variables.scss fonts and breakpoints
│   │   ├── _fonts.scss     self-hosted Cinzel and Poppins
│   │   ├── _a11y.scss      skip link, scrims behind text on photos, keyboard-visible card overlays
│   │   └── _*.scss         the theme, one partial per area (header, hero, products, blog…)
│   ├── js/
│   │   ├── main.min.js     the script the pages load (built from the files below)
│   │   ├── index.js        build entry: kit settings, kit modules, main.js
│   │   ├── main.js         the template's own code (hero slider, search overlay, submenu, ?q= search, back to top)
│   │   └── kit/            mobile menu and sticky header, sliders, scroll reveals, lightbox, forms, map, AVIF fallback
│   ├── fonts/              Cinzel and Poppins (woff2)
│   └── img/                photos: JPG/PNG originals plus AVIF copies
├── vendor/                 Bootstrap 5.3.8 (Sass), Swiper 14.3.0, PhotoSwipe 5.4.4, Font Awesome Free 7.3.1 (brand logos subset)
├── php/send-email.php      mail handler for every form
├── tools/                  images.mjs (AVIF + markup), icons.mjs (Lucide sprites), fontawesome.mjs (logo subset), version.mjs (version stamp)
└── package.json            build scripts
```

## Build

You only need this to change the styles, scripts, icons or images. Install [Node.js](https://nodejs.org) 20.19 or newer, then in this folder:

```bash
npm install          # once: Dart Sass, esbuild, sharp, Lucide, Font Awesome (for the logo subset)
npm run build        # assets/scss -> assets/css/*.min.css, assets/js -> main.min.js, icon sprites, version stamp
npm run watch        # recompiles assets/css/style.css and bootstrap.css while you edit (run npm run build before publishing)
npm run images       # after adding or replacing photos (below)
npm run icons        # after adding a Lucide icon (below)
npm run icons:fa     # after adding a social logo (Font Awesome Brands subset; needs Python fontTools)
```

`npm run build` runs `css` (Dart Sass, then esbuild), `js` (esbuild), `icons` and `stamp` (`tools/version.mjs`: `?v=` on every local CSS/JS link, the generator meta tag and the version banner). The pages load the `.min` files, so edits to `assets/scss/` or `assets/js/` show only after a build.

Bootstrap is compiled from its own Sass in `vendor/bootstrap/5.3.8/scss/`, with only the parts the pages use and the template's grid settings (30 px gutters, a 1200 px container). To add a component, add its `@import` line to `assets/scss/bootstrap.scss` and run `npm run css`. The pages do not load Bootstrap's JavaScript, because no page needs it.

## Customising

### Colours

`assets/scss/_color.scss`:

```scss
$theme-color: #7346E0;          // brand purple: buttons, links, the hamburger, the bag button
$theme-color-on-dark: #AB8BFF;  // the same purple, lighter: links and icons on the dark footer
$theme-color2: #1f2b7b;         // navy: skip link, map pin, links in notes
$heading-color: #140C40;
```

3.0 darkened the brand purple from `#9F78FF` (3.2:1 behind white text) to `#7346E0` (5.7:1) so button labels and purple text meet WCAG AA. If you change it, keep text colours at 4.5:1, then run `npm run css`.

### Fonts

Cinzel (headings, 400 and 700) and Poppins (body, 300-700) are self-hosted in `assets/fonts/` and declared in `assets/scss/_fonts.scss`. To use another font, download its woff2 files (for example from [Fontsource](https://fontsource.org)), add `@font-face` blocks like the ones there, and change `$font_1` (headings) and `$font_2` (body) in `assets/scss/_variables.scss`.

### Icons

- **Lucide** icons are inline SVG: `<svg class="lucide" aria-hidden="true"><use href="#i-search"/></svg>`. Each page carries a small sprite with only the icons it uses. To add one, pick a name at [lucide.dev/icons](https://lucide.dev/icons), write the markup and run `npm run icons`.
- **Font Awesome Free 7.3.1 Brands** draws the social logos (X, Facebook, Pinterest, Dribbble, Behance), subset to those five in `vendor/fontawesome/7.3.1/`. To add a logo, use its class (`fa-brands fa-instagram`) and run `npm run icons:fa` (needs `pip install fonttools brotli`).

### Images

Photos are `<picture>` elements or CSS backgrounds (the hero slides and the collection banner). Each has a JPG or PNG original in `assets/img/` and an AVIF copy that browsers use when they can; `assets/js/kit/avif-fallback.js` switches back to the original if an AVIF fails to load. To replace a photo, save the new file under the same name and run `npm run images`: it writes the AVIF and updates the markup (`<picture>` sources, `width`/`height`, the lightbox sizes, the hero backgrounds).

The product photos in the shop cards are 1100 x 1375 px (4:5) on the card colour `#F6F8FA`.

## Forms

Every form posts to `php/send-email.php`: the contact page, the product question form, the blog newsletter box and the blog comment form. The elements page's demo form only shows a confirmation and sends nothing.

- Open `php/send-email.php` and set `'to'` (where messages go) and `'from'` (an address on your own domain; many hosts refuse mail from other domains). The `'fields'` list there matches the forms' field names; a hidden `subject` field in some forms names the form in the email ("Newsletter signup", "New blog comment"…).
- The script strips line breaks from single-line fields (no header injection), validates the email, escapes the message and has a hidden honeypot field against bots. It needs a host with PHP and working `mail()`; on a static host the forms show their error message.
- `assets/js/kit/form.js` checks the required fields, sends the form without reloading the page and shows the result under the form.
- **Search**: the header search sends `?q=` to `shop.html`, which lists the matching products; the blog sidebar search sends `?q=` to `blog.html`, which lists the matching posts. The shop filters send their choices as `?category=…&size=…` to `shop.html`. Wire them to your shop's search and catalogue when you connect a back end.

## Map

The contact and product pages show a placeholder with the address, a "Show map" button and an "Open in maps" link. The OpenStreetMap map loads only after the click (`assets/js/kit/map.js`), so the pages make no third-party request until then. No API key is needed. To show your location, open [openstreetmap.org](https://www.openstreetmap.org), choose Share, then HTML, and put the iframe's `src` into the `data-map-src` attribute of each `.kit-map`; change the address text and the "Open in maps" link too.

## SEO and analytics

- Each page has its own `<title>`, meta description, Open Graph and Twitter tags. `og:image` uses a relative path: make it absolute (`https://your-domain/...`) when you publish.
- Structured data (JSON-LD): `ClothingStore` on `index.html`, `Product` on `product_details.html`, `BlogPosting` on `blog_details.html`, `WebPage` elsewhere. Replace the example name, address, phone and email with yours.
- **Analytics:** every page has a commented-out Google Analytics 4 block in its `<head>`. To use it, remove the comment markers and replace `G-XXXXXXXXXX` with your Measurement ID. Nothing is sent until you do.

## Accessibility

Skip link and `<main>` landmark, one `<h1>` per page, names on all icon-only links and buttons, labelled form fields, visible keyboard focus, text colours at WCAG AA contrast (scrims behind text on photos), category-card buttons that appear on keyboard focus, a keyboard-operable mobile menu, submenu and search overlay (Esc closes them and focus returns to their button), and `prefers-reduced-motion` respected by the slider and reveals.

## Browser support

Current Chrome, Edge, Firefox and Safari. Browsers without AVIF get the JPG/PNG.

## Credits

- [Bootstrap](https://getbootstrap.com) 5.3.8: MIT
- [Swiper](https://swiperjs.com) 14.3.0 (hero slider): MIT
- [PhotoSwipe](https://photoswipe.com) 5.4.4 (lightbox on the elements page): MIT
- AOS Tech Store kit modules (`assets/js/kit/`, `assets/css/kit/`, `php/send-email.php`): MIT
- [Lucide](https://lucide.dev) 1.49.0 icons: ISC
- [Font Awesome Free](https://fontawesome.com) 7.3.1 Brands: icons CC BY 4.0, fonts SIL OFL 1.1, code MIT (`vendor/fontawesome/7.3.1/LICENSE.txt`)
- [Cinzel](https://fonts.google.com/specimen/Cinzel) by Natanael Gama and [Poppins](https://fonts.google.com/specimen/Poppins) by Indian Type Foundry: SIL OFL 1.1 (`assets/fonts/*/OFL.txt`)
- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (shown after the visitor clicks "Show map")
- Build tools (not shipped in the pages): Dart Sass, esbuild, sharp

### Photos

- Photos from [AOS Tech Store](https://aos-tech.store) (AOS Tech Store License):
  - `assets/img/hero/h1_hero2.jpg`: Mahdi Bafande, https://aos-tech.store/photos/HOTWXfbII6k
  - `assets/img/blog/single_blog_1.jpg`: Aviv Rachmadian, https://aos-tech.store/photos/7F7kEHj72MQ
  - `assets/img/blog/single_blog_2.jpg`: Fujiphilm, https://aos-tech.store/photos/ojZ4wJNUM5w
  - `assets/img/blog/single_blog_3.jpg`: Priscilla Du Preez, https://aos-tech.store/photos/my5cwTzhmNI
  - `assets/img/blog/single_blog_4.jpg`: Max Harlynking, https://aos-tech.store/photos/CDLBz2lPpLM
  - `assets/img/blog/single_blog_5.jpg`: Alyssa Strohmann, https://aos-tech.store/photos/TS--uNw-JqE
  - `assets/img/blog/author.jpg`: Ludovic Migneault, https://aos-tech.store/photos/EZ4TYgXPNWk
  - `assets/img/blog/comment_1.jpg`: Josias Garibay, https://aos-tech.store/photos/rifCUO-4X8k
  - `assets/img/blog/comment_2.jpg`: Alex Suprun, https://aos-tech.store/photos/ZHvM3XIOHoE
  - `assets/img/blog/comment_3.jpg`: Alex Suprun, https://aos-tech.store/photos/Rvu_XqWgp80
  - `assets/img/gallery/popular3.jpg`: DAVOD, https://aos-tech.store/photos/s2jKggobI0g
  - `assets/img/elements/d.jpg`: Craig Manners, https://aos-tech.store/photos/IzXz9B_gUfs
  - `assets/img/elements/g1.jpg`: Jake Willett, https://aos-tech.store/photos/H2idXYemvik
  - `assets/img/elements/g3.jpg`: Johannes Plenio, https://aos-tech.store/photos/EOIToTneyZ4
  - `assets/img/elements/g4.jpg`: Henry Lai, https://aos-tech.store/photos/klMk70RskNc
  - `assets/img/elements/g5.jpg`: MeadowZ, https://aos-tech.store/photos/wKxeTomwnto
  - `assets/img/elements/g6.jpg`: Karo K., https://aos-tech.store/photos/CBZRLDR-E2Q
  - `assets/img/elements/g7.jpg`: Craig Manners, https://aos-tech.store/photos/IzXz9B_gUfs
  - `assets/img/post/post_1.jpg`: Thom Bradley, https://aos-tech.store/photos/mwa_nzFpnJw
  - `assets/img/post/post_3.jpg`: Amanda Vick, https://aos-tech.store/photos/zw_oaDbfzyE
  - `assets/img/post/post_9.jpg`: Marcus Loke, https://aos-tech.store/photos/xXJ6utyoSw0
  - `assets/img/gallery/arrival1.jpg`: TuanAnh Blue, https://aos-tech.store/photos/h6PKsr0wDH4
  - `assets/img/gallery/arrival2.jpg`: vitoandwilly, https://aos-tech.store/photos/dx0Df9VJYfE
  - `assets/img/gallery/arrival3.jpg`: M. Ghufanil Muta Ali, https://aos-tech.store/photos/hT1R6Z5pY5I
  - `assets/img/gallery/arrival4.jpg`: Claire Abdo, https://aos-tech.store/photos/aWLTXw6kbDw
  - `assets/img/gallery/arrival5.jpg`: engin akyurt, https://aos-tech.store/photos/LdekusMFSsA
  - `assets/img/gallery/arrival6.jpg`: Jake, https://aos-tech.store/photos/2wBcRIWGVM8
  - `assets/img/gallery/arrival7.jpg`: tian dayong, https://aos-tech.store/photos/CztYfHeb_Ow
  - `assets/img/gallery/arrival8.jpg`: Aymen Chabani, https://aos-tech.store/photos/IpSk8rGM64Q
  - `assets/img/gallery/popular-imtes1.jpg`: Brooke Cagle, https://aos-tech.store/photos/z1B9f48F5dc

The remaining photos shipped with the original template; the watch dial in `assets/img/gallery/popular2.jpg` had its brand name retouched out in 3.0.

## Licence

Shionhouse (free edition) is a free template by [AOS Tech Store](https://aos-tech.store Keep the visible AOS Tech Store credit link; [`LICENSE.md`](LICENSE.md) has the full terms. To remove the credit, buy a licence: https://aos-tech.store Third-party libraries, fonts, icons and photos keep their own licences.

