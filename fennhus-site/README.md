# Fennhus

Scroll film of a house being built, from a glowing blueprint to a lit porch, then its floor plan, the five stages and a request form.

- `js/score.js`: every film timing, in seconds.
- `js/main.js`: frame player, captions, "Watch the build", plan, form.
- `film/`: frames rendered from an original Blender model; `js/frames.js` holds the time of each one.
- `tools/blender/`: the model (`house.py`, `lot.py`), the line drawing (`lines.py`, `ink.py`), the desk (`desk.py`).
- `tools/build_artifact.py OUT`: copy with the frames packed into a few files.

Woodland, textures and sky are from Poly Haven (CC0). Open with any static server.
