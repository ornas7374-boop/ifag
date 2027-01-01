# مطر باريس (Matar Paris)

One-page Arabic scroll film for a house of French perfumes: a bottle in the Paris rain, built from the owner's prompt.
Plain HTML, CSS and ES modules; runs from any static server (`python3 -m http.server`).

- `js/config.js`: brand name, WhatsApp number (empty: the order is copied, never "sent"), the four perfumes. Names, sizes and prices are samples.
- `js/score.js`: all timing (cameras, curves, words, labels, still views).
- `js/glass.js`: the bottle, one shader that follows each ray through glass, liquid, tube and label.
- `js/street.js`, `rain.js`, `notes.js`: street, sky, tower and name; rain, drops and light stream; rose, jasmine, cedar and shelf.
- `js/stage.js`: lights, camera and drawing. `js/main.js`: page, choice, form, scrolling.
- `?nogl` shows the page without 3D. Reduced motion shows seven still scenes.
- Changing the name: the 3D letters are outlines in `media/name.json`, made by `tools/name.mjs`.

Sources: three.js and Lenis (MIT), GSAP (standard licence), Cairo and IBM Plex Sans Arabic (OFL, in `fonts/`),
street, stone and wood textures from Poly Haven (CC0). The pictures in `images/` were made in code.
