# Layl Paris

A scroll film and order card for a house of niche perfumes, in Arabic, built from a prompt that the "My idea" section of `prompts-site` wrote. The house, the perfume names and the price are placeholders.

- `js/score.js`: every move, as keys of percent, value and easing, in the units of the brief. Also where the bottle sits on wide and upright screens, and when the words come and go. The first 19 percent play by themselves on load.
- `js/bottle.js`: cut crystal from planes. One shader follows each ray through the glass, the perfume and the far wall; in scene 3 it reads the city from a picture taken by the same camera.
- `js/city.js`: Paris at night: 60 blocks, 1,800 lights (900 on phones), the river with its reflections and the iron tower, all from code.
- `js/stage.js`: shelf, beam, lens blur, glow, grain, camera. `js/main.js`: scrolling, progress dots, picking a bottle, the card, stills for reduced motion, a plain page without WebGL.

One unit in the code is four units of the brief.

Where the brief contradicts itself: the city stands behind the first camera, because the last camera looks that way; camera distances were set so that the bottle fills the stated share of the frame; in scene 4 the row moves left, clear of the card; Tajawal is used for text, as the LOOK section says.

Before launch: set `STORE` in `js/main.js` (or a `url` per bottle), and give each bottle its name, line and price in `BOTTLES`.

three.js, GSAP and Lenis are vendored. Fonts: Amiri and Tajawal (OFL).
