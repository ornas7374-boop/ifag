# Qaroora

A scroll film and order page for a French perfume, in Arabic. The name on the page (عطور فرنسية), the notes and the prices are placeholders. Built from the prompt that the "My idea" section of `prompts-site` wrote.

- `js/score.js`: every move, as keys of scroll percent, value and easing. Also where the bottle sits on wide screens and phones, and when the words come and go.
- `js/bottle.js`: the bottle as solids made from planes. The shader follows each ray through the crystal and the perfume, so facets, liquid and lit floor bend as in real glass. The ior and tint are those of the brief; it replaces three's own transmission material, which cannot show a liquid inside glass.
- `js/stage.js`: beam, dust, floor light, mist, glow, grain, camera.
- `js/main.js`: scrolling, counter, arrows, sizes, order link, turning the bottle by hand, stills for reduced motion, a drawn bottle without WebGL.

Before launch: put the shop's WhatsApp number in `PHONE_NUMBER` in `js/main.js`, and the real sizes and prices in `SIZES`.

Numerals are set in Amiri, because Cormorant Garamond has no Arabic digits. Run it with any static server. three.js, GSAP and Lenis are vendored. Fonts: Amiri and IBM Plex Sans Arabic (OFL).
