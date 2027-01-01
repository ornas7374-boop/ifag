# ضباب اللافندر

One-page Arabic scroll film for a French perfume house (working name): a bottle in a lavender field, a dive into the perfume, Paris under mist, a laboratory, a row of six perfumes and a gift box. Plain HTML, CSS and ES modules; open it from any static server.

- `js/score.js`: all timing (camera, mist, sets, moves, texts, jumps).
- `js/bottle.js`: bottle, and the shader that follows light through glass and perfume, from outside and from inside.
- `js/field.js`: lavender, ground, hills, the name, mist sheets. `js/sets.js`: Paris, laboratory, night floor, gift box. `js/scents.js`: ingredients and bubbles.
- `js/stage.js`: draws one moment of the film. `js/main.js`: page, perfumes, order.

**Before real use:** names, prices and ingredients are examples. Set `ORDER` at the top of `js/main.js` (shop link or WhatsApp number); while it is empty the visitor only copies the order.

`?nogl` shows the version without 3D. Reduced motion shows one still view per scene.

Sources: three.js (MIT), GSAP, Lenis (MIT), El Messiri and IBM Plex Sans Arabic (OFL), soil and plaster scans from Poly Haven (CC0). Lavender, metal, Paris and every model are made in code.
