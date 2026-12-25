# KAAB

Basketball sock site rebuilt from a 14 s reference clip, with our own brand, models and copy.

- `js/score.js`: every move, keyed in tenths of a second of the clip, plus the scroll map.
- `js/main.js`: page sections, type, stripes, name stitching, shot clock, forms, sound.
- `js/pair.js`: the live 3D sock, its particle scatter and the photo cards around it (Three.js).
- `img/`: renders of our own leg, sock and sneaker (Blender). `hero/` and `step/` are scroll sequences; `hero/mNN` hold the legs alone so the headline can sit behind them.
- `data/sock.txt`: the sock mesh, 260 x 144 points as float32, base64 (artifacts refuse `.bin`).

Run: `python3 -m http.server 8765`, then open `localhost:8765`. `?still` turns motion off, `?lite` lowers the resolution.

KAAB, prices and quotes are placeholders. The quote form copies a brief and sends nothing.
Floor textures: Poly Haven (CC0). Fonts: Anton, Inter, Caveat Brush, Silkscreen (OFL).
