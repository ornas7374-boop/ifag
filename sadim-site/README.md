# Sadim One

A scroll film and shop page for a refillable pocket perfume sprayer. Built from a screen recording of a product site: same order, timing and camera moves, with its own product, name, words, models and pictures. The brand, prices and specifications are placeholders.

- `index.html`, `css/site.css`: the page itself. It reads and works without 3D.
- `js/score.js`: every move, as keys of section + distance scrolled (`DEVICE` for wide screens, `PHONE` for narrow ones, `STAGE` for the world, the fog, the take-apart).
- `js/worlds.js`: the three valleys, the burn from one to the next, the three-way split, petals, spray.
- `js/device.js`: the sprayer, its materials in three finishes, the board, the stone letters.
- `js/post.js`: glow, tone, grain. `js/main.js`: loader, loop, buttons.
- `js/props.js`: where the stones, flowers and moss sit (written by `tools/pack.py`).
- `tools/`: scripts that made the models (`models.py`, `board.py`), stones (`rocks.py`), close views (`macro.py`) and pictures.

Run it with any static server, for example `python3 -m http.server` in this folder.

Sources: stones and rock texture from Poly Haven (CC0). Valleys, flowers and moss were painted with SDXL Lightning over our own block-out. three.js and GSAP are vendored. Fonts: Mona Sans and DM Mono (OFL).
