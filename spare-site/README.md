# Spare Time (temporary name)

A watch repair page around a live 3D skeleton movement. Plain ES modules, no build step.

- `index.html`, `css/site.css`: words, booking note, layout for wide, short, tablet and phone screens.
- `js/score.js`: every pose, distance, label and fault with its price. Change timing here.
- `js/watch.js`: loads the 24 parts, metals and studio light.
- `js/main.js`: opening circle, faults, scroll film, part names, booking note, drag to turn.
- `js/post.js`: glow, highlight curve and grain.
- `tools/models.py`: builds all parts with Blender (`bpy`) into `assets/watch.json` and `assets/watch.txt`. After a run, put the new size of `watch.txt` in `total` in `js/watch.js`.
- `assets/still.webp`: shown when the browser has no WebGL.

Run: `python3 -m http.server 8765` in this folder, then open `localhost:8765`.

Prices, opening hours and names are examples. The note is copied to the clipboard, it is not sent anywhere.

Fonts: Noto Serif Display and Instrument Sans, SIL Open Font License (texts in `fonts/`). Libraries: three.js and GSAP in `vendor/`.
