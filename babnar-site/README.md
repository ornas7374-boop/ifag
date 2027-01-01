# باب النار (Bab Al Nar)

One-page Arabic site for a burger restaurant: one continuous 3D shot from the street, through the door, to the grill and into a paper bag. Built from the owner's prompt.
Plain HTML, CSS and ES modules; runs from any static server (`python3 -m http.server`), no build step.

- `js/config.js`: name, WhatsApp number or delivery link (both empty: the page says the link is coming), the four burgers, story, branch. All samples.
- `js/score.js`: all timing (camera, fire, layers, words, still views).
- `js/burger.js`: bun, cheese, patty, lettuce, peppers, mushrooms. `js/fire.js`: flames, coals, sparks, smoke, dust. `js/room.js`: street, sign, room, grill. `js/bag.js`: the folding bag.
- `js/stage.js`: lights, camera and drawing. `js/main.js`: page, row, order, scrolling.
- `?nogl` shows the page without 3D. Reduced motion shows seven still scenes.
- `tools/pictures.js` retakes `story-kitchen.webp` and `fallback-burger.webp` from the page's own scene.

Sources: three.js and Lenis (MIT), GSAP (standard licence), Cairo and IBM Plex Sans Arabic (OFL, in `fonts/`),
plaster, paving, oak and concrete from Poly Haven (CC0). The wall tile, paper, bun surfaces and everything in `images/` were made in code.
