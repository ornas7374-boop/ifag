# ZAMHAR: puffer jacket shop

One page: a live 3D jacket that follows the pointer, five feature cards, a jacket grid, a pinned fabric stack and a question list.

Run it from this folder with `python3 -m http.server 8796`, then open http://localhost:8796.

- `js/data.js`: names, prices, texts, questions
- `js/jacket.js`: 3D jacket and studio lights; `models/jacket.json` holds its panels
- `js/main.js`: scroll poses (`target()`), fabric stack, cart
- `js/art.js`: thorn arch and wordmark
- `tools/`: `jacket.py` builds the model (numpy, scipy, numba), `pack.py` packs it, `cards.py`, `pad.py` and `layers.py` render the pictures (Blender `bpy`; output paths are set inside)

`?still` turns motion off for screenshots, `?lite` uses the lighter model that phones get.
The cart copies the order as text. It is not connected to a payment service.
