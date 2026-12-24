# Changelog

## 3.0.1 (2026-12-02)

- Cart, checkout and confirmation now match the "free insured delivery over $500" promise: the $1,060 sample order has free shipping preselected and a $1,060.00 total.
- Checkout sign-in fields (username, password, "Lost your password?") use the same Roboto as the rest of the form instead of Playfair Display.

## 3.0.0 (2026-10-23)

- Bootstrap 4.1.3 → 5.3.9, compiled from Sass with the original proportions; jQuery 1.12 and every jQuery plugin removed.
- Slick → one static hero (its two slides were identical); Owl Carousel → Swiper 14.3.0 (product photos); Magnific Popup → PhotoSwipe 5.4.4 (Elements gallery) and a click-to-play video dialog; SlickNav → an accessible mobile menu; Nice Select → native selects; scrollUp, sticky, ajaxChimp, CounterUp, WOW and MixItUp removed.
- Working shop: add-to-cart counter, wishlist toggles, quantity steppers, cart totals, shipping options, a demo coupon and shipping estimate, a checkout that emails an order request, header search into the shop, and sorted shop tabs.
- Working contact and checkout forms (`php/send-email.php`) with labels, validation, status messages and a spam trap; the old mailer sent every message to a third-party address and has been removed. Newsletter, sign-in and comment forms show status messages.
- Click-to-load OpenStreetMap on the contact page (no Google Maps API key).
- Self-hosted Josefin Sans, Roboto and Playfair Display (only the weights the pages use); Lucide icons and a Font Awesome 7 Brands subset replace Flaticon, Themify and Font Awesome 5; Twitter is now X.
- Photos: the branded watch press images and photos with readable brand names are replaced with AOS Tech Store watches (product shots cut out and set on the original background); blog photos and thumbnails replaced; comment avatars are initials.
- AVIF images with JPEG/PNG fallback (also when AVIF is blocked), width/height and lazy loading, minified CSS and JS; unused images and stylesheets removed.
- Accessibility: skip link, `<main>`, one `<h1>` per page, real buttons for every control, labelled fields, keyboard focus and submenus, AA contrast (a deeper brand red `#d40d0d`, darker greys).
- SEO: page titles and descriptions, Open Graph and Twitter tags, Store and Product JSON-LD, commented canonical and GA4 placeholders.
- Demo content: watch names, prices and copy for every page, fictional contact details, 2026 dates, working links.
- Blog sidebar search: removed the stray magnifier icon box beside the field, so the field spans the full width above the single Search button.

## 1.0.0 (2020)

- First release.
