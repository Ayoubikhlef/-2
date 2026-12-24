# TimeZone: Watch Shop Website Template

TimeZone is an online watch shop template: a home page with a hero watch, new arrivals, a photo gallery, popular items, a video band and two featured watches, plus a shop page with sorted tabs, a product page with a photo slider, cart, checkout, order confirmation, sign-in, about, blog, blog post and contact pages, and an Elements page with every UI component. Version 3.0.0 is built on Bootstrap 5.3.9 and vanilla JavaScript (no jQuery).

## What is included

- 12 pages: `index.html`, `shop.html`, `product_details.html`, `cart.html`, `checkout.html`, `confirmation.html`, `login.html`, `about.html`, `blog.html`, `blog-details.html`, `contact.html`, `elements.html` (+ `main.html`, a thank-you page).
- `assets/scss/`: the theme Sass. `assets/scss/style.scss` compiles Bootstrap 5.3.9 (from `vendor/bootstrap/5.3.9/scss`, only the parts the pages use), the kit CSS, the self-hosted fonts and the theme into `assets/css/style.css` and `assets/css/style.min.css`.
- `assets/js/main.js`: the template's own scripts (header search, back-to-top link, product slider, the shop, cart and checkout). `assets/js/index.js` bundles it with the kit modules in `assets/js/kit/` into `assets/js/main.min.js`.
- `php/send-email.php`: the mail handler the contact and checkout forms post to.
- `Doc/index.html`: this README as a page.

## Edit and build

The pages load the built files, so you can edit HTML and open the pages straight from disk. To change styles or scripts, install [Node.js](https://nodejs.org) 20.19 or newer, then:

```
npm install
npm run css      # assets/scss/style.scss -> assets/css/style.css + style.min.css
npm run js       # assets/js/index.js -> assets/js/main.min.js
npm run icons    # rebuild the inline Lucide icon sprite in every page after adding an icon
npm run images   # AVIF copies, <picture> fallbacks and width/height for new images
npm run build    # all of the above + version stamp
```

Edit the Sass partials, never `assets/css/style.css`. Colours live in `assets/scss/_color.scss` and `_variables.scss` (brand red `$theme-color` `#d40d0d`, text grey `$font_color1` `#6b6b6b`); Bootstrap settings in `assets/scss/_bootstrap-settings.scss`. Fonts: Josefin Sans (headings), Roboto (text) and Playfair Display (cart and checkout table headings, product titles), self-hosted in `assets/fonts/`.

Icons are [Lucide](https://lucide.dev/icons): write `<svg class="lucide" aria-hidden="true"><use href="#i-NAME"/></svg>` and run `npm run icons`. Social logos use the Font Awesome Brands subset in `vendor/fontawesome/7.3.1/` (`npm run icons:fa` rebuilds it).

## Shop behaviour

The shop runs in the browser without a server, so you can demo it and then connect your own store backend:

- **Shop page**: three tabs (newest, price high to low, most popular). The header search opens `shop.html?q=…` and shows the watches whose name matches. Each card carries `data-name` and `data-tags`.
- **Add to cart / wishlist**: "Add to cart" counts items for the visitor (stored in `localStorage`, read out to screen readers on the header cart link); hearts are wishlist toggles. On the product page the quantity stepper updates the price.
- **Cart**: quantities, line totals, remove, shipping options, a shipping estimate and a demo coupon (`TIMEZONE10`, 10% off). The cart rows are static sample rows: replace them from your store.
- **Checkout**: sends an order request by email (the order lines go in a hidden `order` field). Payment is "bank transfer" or "card payment link": connect your payment provider there.
- **Sign in, newsletter and blog comments**: front-end demos that check the fields and show a status message.

## Forms

The contact and checkout forms post to `php/send-email.php` with `fetch` (kit `assets/js/kit/form.js`) and show a status message; without JavaScript they post normally. Open `php/send-email.php` and set `to` (your inbox) and `from` (an address on your own domain). The handler needs PHP's `mail()` on your host; field names are listed in its `$config['fields']`. A hidden `cl_hp_url` field traps spam bots. Connect the newsletter forms to your mailing-list service.

## Maps, analytics and SEO

- **Map**: the contact page shows a placeholder; the OpenStreetMap embed loads only when the visitor clicks "Show map". Change `data-map-src` and the address in `contact.html`. No API key is needed.
- **Analytics**: each page has a commented Google Analytics 4 block in `<head>`; replace `G-XXXXXXXXXX` with your measurement ID and uncomment it.
- **SEO**: every page has its own title, description, Open Graph tags (`assets/img/og-image.jpg`) and, where it fits, JSON-LD (Store, Product). Uncomment the canonical link with your own domain. Cart, checkout, confirmation and sign-in are `noindex`.

## Sample content

Watch names, prices, people, the address (27 Clockmaker Lane, Fairview, CA 91000), phone (+1 555 014 2365) and email (ayoub.office.services@gmail.com) are fictional. Replace them with your own.

## Credits

- [Bootstrap](https://getbootstrap.com) 5.3.9: MIT
- [Swiper](https://swiperjs.com) 14.3.0: MIT (product photo slider)
- [PhotoSwipe](https://photoswipe.com) 5.4.4: MIT (Elements gallery)
- [Lucide](https://lucide.dev) icons (lucide-static 1.49.0, inline SVG): ISC
- [Font Awesome Free](https://fontawesome.com) 7.3.1 Brands (social logos): icons CC BY 4.0, font SIL OFL 1.1, code MIT (`vendor/fontawesome/7.3.1/LICENSE.txt`)
- Josefin Sans, Roboto and Playfair Display via [Fontsource](https://fontsource.org) 5.3.0: SIL Open Font License 1.1 (`assets/fonts/*/OFL.txt`)
- Kit modules (`assets/js/kit/`, `assets/css/kit/`) and `php/send-email.php`: AOS Tech Store
- Photos from [AOS Tech Store](https://aos-tech.store) (AOS Tech Store License):
  - `assets/img/elements/d.jpg`: Craig Manners, https://aos-tech.store/photos/IzXz9B_gUfs
  - `assets/img/elements/g1.jpg`: Jake Willett, https://aos-tech.store/photos/H2idXYemvik
  - `assets/img/elements/g3.jpg`: Johannes Plenio, https://aos-tech.store/photos/EOIToTneyZ4
  - `assets/img/elements/g4.jpg`: Henry Lai, https://aos-tech.store/photos/klMk70RskNc
  - `assets/img/elements/g5.jpg`: MeadowZ, https://aos-tech.store/photos/wKxeTomwnto
  - `assets/img/elements/g6.jpg`: Karo K., https://aos-tech.store/photos/CBZRLDR-E2Q
  - `assets/img/elements/g7.jpg`: Craig Manners, https://aos-tech.store/photos/IzXz9B_gUfs
  - `assets/img/hero/watch.png`: Clément ROY, https://aos-tech.store/photos/1MIgXQyYZWM
  - `assets/img/gallery/popular1.jpg`: Tyler Clemmensen, https://aos-tech.store/photos/WCbHuYngg44
  - `assets/img/gallery/popular2.jpg`: Faraz Fayaz, https://aos-tech.store/photos/3weffxf3mdk
  - `assets/img/gallery/popular3.jpg`: Clarissa Carbungco, https://aos-tech.store/photos/sW_n1a4eS7U
  - `assets/img/gallery/popular4.jpg`: Puru Raj, https://aos-tech.store/photos/jmhVnGRB834
  - `assets/img/gallery/popular5.jpg`: Jozsef Hocza, https://aos-tech.store/photos/sxoNM96axSY
  - `assets/img/gallery/popular6.jpg`: Fabian Heimann, https://aos-tech.store/photos/4R_WEmhx8og
  - `assets/img/gallery/choce_watch1.jpg`: Fabian Heimann, https://aos-tech.store/photos/4R_WEmhx8og
  - `assets/img/gallery/choce_watch2.jpg`: Jozsef Hocza, https://aos-tech.store/photos/sxoNM96axSY
  - `assets/img/gallery/card1.jpg`: Fabian Heimann, https://aos-tech.store/photos/4R_WEmhx8og
  - `assets/img/gallery/card2.jpg`: Puru Raj, https://aos-tech.store/photos/jmhVnGRB834
  - `assets/img/gallery/new_product1.jpg`: Dextar Studio, https://aos-tech.store/photos/PliIzOHcBLo
  - `assets/img/gallery/new_product2.jpg`: Dextar Studio, https://aos-tech.store/photos/443sENz0HxQ
  - `assets/img/gallery/new_product3.jpg`: Wandering Tales, https://aos-tech.store/photos/RUEIRoACu6A
  - `assets/img/gallery/gallery1.jpg`: Suhas Hanjar, https://aos-tech.store/photos/tn25MOv-_tk
  - `assets/img/gallery/gallery2.jpg`: Suhas Hanjar, https://aos-tech.store/photos/djZqlWZWt7Y
  - `assets/img/gallery/gallery3.jpg`: Suhas Hanjar, https://aos-tech.store/photos/TIj2AYIzSHA
  - `assets/img/gallery/gallery4.jpg`: Jenn Lopez, https://aos-tech.store/photos/XDnXJqC3_hk
  - `assets/img/product/slide1.jpg`: Clarissa Carbungco, https://aos-tech.store/photos/sW_n1a4eS7U
  - `assets/img/product/slide2.jpg`: Clarissa Carbungco, https://aos-tech.store/photos/sW_n1a4eS7U
  - `assets/img/product/slide3.jpg`: Magnus Jonasson, https://aos-tech.store/photos/zKvMYhhg45M
  - `assets/img/blog/single_blog_1.jpg`: Wandering Tales, https://aos-tech.store/photos/RUEIRoACu6A
  - `assets/img/blog/single_blog_2.jpg`: Magnus Jonasson, https://aos-tech.store/photos/zKvMYhhg45M
  - `assets/img/blog/single_blog_3.jpg`: Suhas Hanjar, https://aos-tech.store/photos/DKA1rCpcC0Q
  - `assets/img/blog/single_blog_4.jpg`: Fabian Heimann, https://aos-tech.store/photos/4R_WEmhx8og
  - `assets/img/blog/single_blog_5.jpg`: Suhas Hanjar, https://aos-tech.store/photos/4V98PZx0VO0
  - The blog sidebar and post-navigation thumbnails in `assets/img/post/` are crops of the photos above.
  - Product shots were cut out of the photos above, their dial logos retouched, and set on the original template's topographic background (`assets/img/hero/about_hero.png`, carried over from 1.0 with the red `video_more.png` texture and the `section_bg1.png` video backdrop).
- Demo videos: "Fashion Stock Videos 2" by Video For Need-Royalty Free Videos and "City Lights in Night Urban View" by Finding Footage (YouTube), opened on click.
- Build tools (not part of the pages): Dart Sass, esbuild, sharp

## Licence

TimeZone (free edition) is a free template by [AOS Tech Store](https://aos-tech.store Keep the visible AOS Tech Store credit link; [`LICENSE.md`](LICENSE.md) has the full terms. To remove the credit, buy a licence: https://aos-tech.store Third-party libraries, fonts, icons and photos keep their own licences.

## Support

Questions and bug reports: https://aos-tech.store
