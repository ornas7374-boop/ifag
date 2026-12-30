# Dolab

A clothes shop that is one rail: drag it, the garment in the middle turns to face you, take it off the hanger, turn it, pick colour and size, and copy the order. Arabic, right to left. Brand, prices and descriptions are placeholders.
The idea of a 3D rail across the screen comes from a gallery reference in `../refs/3d-sites`; its pictures were never seen, and every garment, pattern, colour and line of code here is original.

- `js/data.js` garments, prices, colours, sizes, the stage colour of each piece.
- `js/clothes.js` loads the garments, fabric shader, fur. `js/stage.js` light, rail, floor. `js/main.js` rail movement, garment view, bag.
- Models: `tools/garments.py WORK <id>` cuts and hangs one garment with Blender's cloth solver (`bpy`), `node tools/art.js WORK` paints the fabrics, `python tools/pack.py WORK assets` packs them, then put the size of `clothes.txt` in `total` in `js/clothes.js`. `node tools/thumbs.js URL assets` redraws the bag pictures.
- Any static server works. three.js 0.180 (MIT), GSAP, Rakkas and IBM Plex Sans Arabic (OFL) are vendored.
