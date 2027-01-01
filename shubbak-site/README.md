# شبّاك باريس

One-page Arabic scroll film for a perfume house (working name): a bottle at a Paris window from dusk to night, three scent layers, six perfumes on lit shelves, and an order form on the balcony. Plain HTML, CSS and ES modules; open it from any static server.

- `js/score.js`: all timing (camera, wind, light, layers, texts, jumps).
- `js/bottle.js`: bottle, and the shader that follows light through glass and liquid.
- `js/world.js`, `js/paris.js`: room, balcony, layers, shelves, petals, spray; sky, facades, tower.
- `js/stage.js`: draws a moment of the film. `js/main.js`: page, perfumes, order.

**Before real use:** names, prices and ingredients are examples. Set `ORDER` at the top of `js/main.js` (WhatsApp number or email); while it is empty the visitor only copies the order.

`?nogl` shows the version without 3D. Reduced motion shows one still view per scene.

Sources: three.js (MIT), GSAP, Lenis (MIT), El Messiri and IBM Plex Sans Arabic (OFL), floor and plaster scans from Poly Haven (CC0). Marble, metal and all models are made in code.
