# TACTILE
A 3D studio landing page: 0-3.7 s opening, then vertical scroll drives a sideways pan from white to red.

Run: `python3 -m http.server 8791` in this folder, then open `localhost:8791`.

| File | What it holds |
|---|---|
| `js/layout.js` | Card positions, chain path, background colours, service texts |
| `js/main.js` | Opening timing, key sphere, scroll, pointer, buttons |
| `js/cards.js` | The seven small 3D scenes shown in the cards |
| `js/parts.js`, `chain.js`, `badge.js` | Keys, star, chain and memory-card models |
| `js/post.js` | Glow, cyan grade, scroll smear |
| `tools/bake_star.py` | Sculpts the star into `assets/star.js` |

`?still` stops the clock and exposes `tac(seconds, position)` for screenshots.

Change the name: `index.html`, the `TACTILE` string in `js/main.js`, and `tactile` in `js/badge.js`.

All models are made in code. Libraries: Three.js, GSAP, Lenis. Font: Montserrat (OFL). The project cards are samples, not real clients.
