# Ink By Lobo — website

Static site, no build step. Open `index.html` in a browser, or serve the folder:

    npx serve .

## Pages
- `index.html`: home (hero, selected work, styles, process, archive, SIKFEST, studios, academy teaser)
- `academy.html`: courses (dummy content), curriculum, intakes, mentor, kit, FAQ, application form
- `studios.html`: Beat House & Laban, 4-step booking, aftercare, FAQ

## Stack
GSAP 3 (ScrollTrigger, SplitText, Flip, CustomEase) + Lenis, vendored in `assets/vendor/`.
Fonts from Google Fonts: Archivo (variable width), Bodoni Moda, JetBrains Mono, UnifrakturCook.

Forms have no backend. They open WhatsApp (+91 76308 56430) with the message pre-filled.

## Media
- `images/`: original photos & reels (untouched)
- `assets/img/`: web-sized WebP (`sm/` = thumbnails, `posters/` = video frames)
- `assets/video/`: reels used on the site
- `_tools/`: Node scripts used to convert media and screenshot the site (`npm i sharp heic-convert puppeteer-core` to rerun)
