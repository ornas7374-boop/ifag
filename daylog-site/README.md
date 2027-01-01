# Daylog

A 3D scroll film and shop page for one beige trench coat. Plain HTML, CSS and ES modules, no build step. Serve the folder with any static server and open `index.html`.

- `js/config.js`: names, prices, pictures, colours, the sample bag. Edit this first.
- `js/score.js`: every timing of the film (camera, parts, wind, light, words).
- `js/coat.js`: the coat and its cloth. `js/stage.js`: studio, beam, threads, rail, camera. `js/main.js`: words, shop, bag.
- `assets/hero.glb`: the coat, hollow, in named parts (front_left, front_right, back, sleeves, collar, belt, belt ends, buttons). The page reads the same files as text (`hero.txt`, `hero-lite.txt`, base64), so export both after a change. `tools/` holds the scripts that cut it from `images/product-panel.webp`; they need OpenCV, SciPy and a 4x upscaler, and are kept for reference.
- `index.html?nogl` shows the page without 3D. Reduced motion shows four still views.

Prices, products and the order flow are samples. No payment is taken; "Copy order" copies the order as text.

Textures: plaster and stone from Poly Haven (CC0). Fonts: Instrument Serif and Inter (OFL). Libraries: three.js, GSAP, Lenis.
