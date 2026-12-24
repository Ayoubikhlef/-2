# GymLife: Gym and Fitness Website Template

A gym and fitness club template by AOS Tech Store: a full-screen hero slider, "why choose us" features, class cards, pricing plans, a photo gallery, a trainer carousel, testimonials, a class timetable with a type filter, a working BMI calculator, services, team, blog and contact pages. Built with Bootstrap 5.3.8 and vanilla JavaScript (no jQuery).

## Pages

- `index.html`: home (hero slider, features, classes, banner, pricing, gallery, trainers, contact strip)
- `about-us.html`: features, video, skill bars, trainer carousel, banner, testimonials
- `class-details.html`: a class with its coach, schedule and sidebar
- `class-timetable.html`: weekly timetable; the buttons highlight one kind of class
- `services.html`: services, pricing plans and video banner
- `team.html`: the coaches
- `bmi-calculator.html`: BMI chart and a calculator that works in the page
- `gallery.html`: photo grid with a lightbox
- `blog.html`, `blog-details.html`: post list with sidebar (`blog.html?q=word` filters the posts) and a post with comments
- `contact.html`: contact details, contact form and a click-to-load map
- `404.html`: not-found page over the hero photo
- `main.html`: thank-you page

## Files

```text
css/style.css            compiled Sass (readable); css/style.min.css is what the pages load
css/kit/                 kit module styles (imported into the bundle)
fonts/mulish/, oswald/   Mulish and Oswald variable fonts (Latin + Latin Extended) + OFL licences
img/                     JPG/PNG originals with AVIF copies, favicon.svg, og-image.jpg
php/send-email.php       mail handler for the contact and comment forms
js/main.js               template script (menu, search, sliders, skill bars, timetable, BMI, year)
js/kit/                  kit modules (sliders, gallery, video dialog, form, map, AVIF fallback)
js/main.min.js           bundle the pages load (kit modules + main.js), built from js/index.js
scss/                    Sass source: style.scss imports Bootstrap, the fonts, the kit styles and the partials
tools/                   build scripts (icon sprites, Font Awesome subset, images, version stamp)
vendor/                  Bootstrap 5.3.8 (Sass), Swiper 14.3.0, PhotoSwipe 5.4.4, Font Awesome 7.3.1 Brands subset
```

## Build

Requires Node.js 20.19 or newer.

```bash
npm install
npm run build     # Sass + esbuild CSS, esbuild JS, icon sprites, ?v= stamps
npm run watch     # recompile css/style.css while you edit scss/ (run npm run build before publishing)
npm run images    # write an .avif for new JPG/PNG images and update the <picture> / image-set() markup
npm run icons     # rebuild the per-page icon sprites after adding or removing an icon
npm run icons:fa  # rebuild the Font Awesome Brands subset (needs Python fontTools + brotli)
```

`npm run build` compiles `scss/style.scss` with Dart Sass into `css/style.css` (Bootstrap 5.3.8 from `vendor/bootstrap/5.3.8/scss`, the fonts, Lucide and kit styles, the theme in `scss/_theme.scss` and the 3.0 additions in `scss/_upgrade.scss`), minifies it with esbuild into `css/style.min.css`, bundles `js/index.js` into `js/main.min.js`, writes each page's icon sprite and stamps the version (`?v=` on local CSS/JS and the generator meta) from `package.json`. Swiper loads on the pages with sliders and PhotoSwipe on the pages with the gallery; no page needs Bootstrap's JavaScript. The pages also work straight from the files: open `index.html` in a browser.

Bootstrap is compiled with the Bootstrap 4 proportions the design was drawn with (1140 px container, 30 px gutters) and a few compatibility rules (`scss/_compat.scss`).

## Customising

### Colours

The palette is at the top of `scss/_theme.scss`: `$primary-color` orange `#f36100` (headings accents, icons, links on dark), `$primary-fill` `#bf4b00` (buttons, table headers and other fills behind white text, so white labels reach 4.5:1), `$heading-color` `#151515` and the greys. If you change a colour, check that text on it still reaches 4.5:1 (3:1 for large headings).

### Fonts

Mulish (the current name of the original "Muli") for text and Oswald for headings are self-hosted variable fonts from [Fontsource](https://fontsource.org) 5.3.0 (`scss/_fonts.scss`), one Latin and one Latin Extended file each, with `unicode-range`. To change a font, replace the files, the `@font-face` rules and the `font-family` rules in `scss/_theme.scss`.

### Icons

Icons are [Lucide](https://lucide.dev/icons) SVGs drawn from a small sprite in each page: `<svg class="lucide" aria-hidden="true"><use href="#i-ICON-NAME"/></svg>`. To add one, write the markup with any Lucide name and run `npm run icons`. The social logos (Facebook, X, YouTube, Instagram) are a 4-glyph subset of Font Awesome 7.3.1 Brands in `vendor/fontawesome/`; add a logo by name to `BRANDS` in `tools/fontawesome.mjs` and run `npm run icons:fa`.

### Photos

Section and slide backgrounds use inline `background-image: image-set(...)` with the AVIF first and the JPG as fallback; other photos use `<picture>`. Put JPG or PNG files in `img/`, reference them, and run `npm run images`: it writes the AVIF copy, updates the markup and sets `width`/`height` on `<img>`. The home page preloads the first hero image (`<link rel="preload">` in the head): change it with the image. `js/kit/avif-fallback.js` swaps in the JPG when a browser or proxy blocks AVIF.

### Sliders, skill bars, timetable, BMI

- The sliders keep their original Owl Carousel options in `initSliders()` in `js/main.js` (`Kit.sliders.fromOwl(...)`), running on Swiper 14.
- Skill bars (about page): the percentage is the `--fill` style and the label on each `.barfiller`.
- Timetable filter: each cell's `data-tsmeta` matches a button's `data-tsfilter`.
- BMI calculator: `initBmi()` uses the height and weight fields; the bands follow the chart next to it.

### Forms

The **contact** form (`contact.html`) and the **comment** form (`blog-details.html`) post to `php/send-email.php` through `js/kit/form.js`, which validates the fields and shows the result in the page. Open `php/send-email.php` and set `to` (your address) and `from` (an address on your own domain, or many hosts drop the mail). Each form has an off-screen spam trap (`cl_hp_url`). The handler needs PHP; on a static host the forms show an error message instead. The search overlay and the 404 search send `?q=` to `blog.html`, which filters the posts in the page.

### Map

The contact page shows a placeholder with the address and a "Show map" button; the OpenStreetMap embed loads only when it is pressed (no API key, nothing loads before). Change `data-map-src` in `contact.html` to your own OpenStreetMap "Share > HTML" link (or a Google Maps embed URL), and the address and "Open in maps" link next to it.

### Video

The play buttons on the about and services pages open a stock gym clip from YouTube (`youtube-nocookie.com`) in a dialog, loaded only on click. Change the link's `href` to your own video.

### SEO and analytics

Each page has its own title, description, Open Graph and Twitter tags, and a favicon (`img/favicon.svg`); the 404 page is `noindex`. Image URLs in `og:image` / `twitter:image` and in the JSON-LD are relative: once the site is live, make them absolute (`https://your-site.com/img/og-image.jpg`) and add `<link rel="canonical">` and `og:url` with your real address (a comment in each head marks the place). The home page carries `ExerciseGym` JSON-LD: update the name, address and phone.

Google Analytics 4 is a commented block in each `<head>`: replace `G-XXXXXXXXXX` with your measurement ID and remove the comment markers. Nothing loads until you do.

### Demo content

Coaches, members, commenters, prices, posts, the address (`48 Foundry Street`), phones (`555` numbers) and email (`example.com`) are fictional placeholders: replace them with your own. Social links point to the networks' home pages.

## Accessibility

Skip link, a `<main>` landmark and one `<h1>` per page, real buttons for the menu, search, submenu and timetable filter, a keyboard-openable Pages dropdown, labelled icon links and form fields, validation messages, a visible focus ring, and text contrast of at least 4.5:1 (3:1 for large headings) on every page. The menu and search overlays close on Esc. Sliders pause on keyboard focus and stop under "reduce motion"; the skill bars fill without animation there.

## Browser support

Current Chrome, Edge, Firefox and Safari (desktop and mobile). The build targets Chrome/Edge 109, Firefox 115 and Safari 15.6. Browsers without AVIF get the JPG/PNG images.

## Credits

- [Bootstrap](https://getbootstrap.com) 5.3.8: MIT
- [Swiper](https://swiperjs.com) 14.3.0: MIT
- [PhotoSwipe](https://photoswipe.com) 5.4.4: MIT
- [Lucide](https://lucide.dev) icons (lucide-static 1.49.0, inline SVG): ISC
- [Font Awesome Free](https://fontawesome.com) 7.3.1 Brands (subset): icons CC BY 4.0, font SIL OFL 1.1, code MIT (`vendor/fontawesome/7.3.1/LICENSE.txt`)
- [Mulish](https://github.com/googlefonts/mulish) and [Oswald](https://github.com/googlefonts/OswaldFont) via Fontsource 5.3.0: SIL OFL 1.1 (`fonts/*/LICENSE`)
- [OpenStreetMap](https://www.openstreetmap.org/copyright) map embed (loaded on request): © OpenStreetMap contributors, ODbL
- Slider, gallery, video, map, form and AVIF-fallback modules and the PHP mail handler: AOS Tech Store
- Photos from [AOS Tech Store](https://aos-tech.store) (AOS Tech Store License):
  - `img/blog/blog-1.jpg`: Kelly Sikkema, https://aos-tech.store/photos/IZOAOjvwhaM
  - `img/blog/blog-3.jpg`: Tino Rischawy, https://aos-tech.store/photos/Mzbe_2BJwMI
  - `img/blog/blog-4.jpg`: Danielle Cerullo, https://aos-tech.store/photos/CQfNt66ttZM
  - `img/blog/blog-5.jpg`: Louis Hansel, https://aos-tech.store/photos/ZFKARB5DJvs
  - `img/classes/class-5.jpg`: Sven Mieke, https://aos-tech.store/photos/Lx_GDv7VA9M
  - `img/letest-blog/latest-1.jpg`: Scott Webb, https://aos-tech.store/photos/U5kQvbQWoG0
  - `img/about-us.jpg`: kike vega, https://aos-tech.store/photos/F2qh3yjz6Jk
- Other demo photos (studio portraits, gym and food shots): carried over from the original template; logos on a tank top and dumbbell plates were retouched out. They are for the preview: replace them with your own photography before you publish.
- Build tools (not part of the pages): Dart Sass, esbuild, sharp

## Licence

GymLife (free edition) is a free template by [AOS Tech Store](https://aos-tech.store Keep the visible AOS Tech Store credit link; [`LICENSE.md`](LICENSE.md) has the full terms. To remove the credit, buy a licence: https://aos-tech.store Third-party libraries, fonts, icons and photos keep their own licences.

