# Changelog

## 3.0.1 (November 2026)

### Changed

- The two testimonial photos on About Us are replaced with initials avatars (HL, CN) in the brand orange; the unsourced photos are removed. Names and layout are unchanged.

## 3.0.0 (October 2026)

### Changed

- Bootstrap 4.4.1 → 5.3.8, compiled from Sass with the theme (Bootstrap 4 grid proportions kept). The original Sass source (`sass/style.scss` in the 1.0 `Source/sass.zip`) is now `scss/_theme.scss`.
- jQuery 3.3.1 removed. Owl Carousel → Swiper 14 (kit sliders, same options), Magnific Popup → PhotoSwipe 5 (gallery) and a native video dialog, SlickNav → the off-canvas menu list in the markup, Masonry → a wrapping flex grid, Barfiller → CSS skill bars, all scripts rewritten in vanilla JavaScript.
- Font Awesome 4.7 and Flaticon → Lucide inline SVG icons; social logos from a Font Awesome 7.3.1 Brands subset (Twitter → X; Google+ removed).
- Google Fonts → self-hosted Mulish (Muli's current name) and Oswald variable fonts.
- Images served as AVIF with JPG fallbacks; real `width`/`height`, lazy loading below the fold, hero preload. Low-resolution blog, class and about photos replaced with sharper ones.
- Contact and comment forms post to `php/send-email.php` with validation and in-page results; search goes to `blog.html?q=`; the BMI calculator now works.
- The contact map loads OpenStreetMap only on request; the video is a stock clip loaded on click.
- Minified CSS and JS, one script bundle, `?v=` cache stamps.

### Accessibility

- Skip link, `<main>`, one `<h1>` per page, buttons for every control, labelled fields and icon links, visible focus, keyboard-openable dropdown, text contrast of 4.5:1 or more (darker orange behind white text, scrims on photos).

### SEO

- Unique titles and descriptions, Open Graph and Twitter tags, favicon, `ExerciseGym` JSON-LD, commented Google Analytics 4 block.

### Removed

- Page preloader, jQuery plugins, icon fonts, the `Source/` folder of plugin archives, `readme.txt` (see README.md and LICENSE.md).
- Demo content tied to real people, places or brands (names, address, gmail address, logos on photos).

## 1.0 (April 2020)

- First release.
