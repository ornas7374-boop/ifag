# Hara

Scroll site for a neighbourhood coffee house: one 3D cup travels through the whole page, turns to glass over the statement and lands on its saucer at the end. Plain HTML, CSS and ES modules, no build step; serve the folder from any static server.

- `js/config.js`: name, city, prices, hours, links (all samples). Empty links show a note instead.
- `js/score.js`: the cup's path, the colours of the day, all timing.
- `js/stage.js`: the cup, glass, steam and light. `js/art.js`: the name mark and the latte art. `js/main.js`: page logic.
- `?nogl` shows the page without 3D. Reduced motion stacks the day section and drops smoothing.

The name mark in `art.js` is a drawn path; a new name needs a new path. Fonts: Archivo, Instrument Serif, Space Mono (OFL). Libraries: three.js, GSAP, Lenis.
