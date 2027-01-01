# KHATWA

One-screen shoe shop rebuilt from a 7.6 s reference clip, with our own name, mark, words and unbranded shoes.
Six shoes are real 3D models: drag the shoe or the round button to turn it.

- `js/data.js`: shoes, prices, colours, and every timing of the change (read off the clip at 30 fps).
- `js/stage.js`: Three.js stage, model unpacking, studio light, shadow.
- `js/main.js`: the colour flood, shoe swap, sizes, shop, bag, size finder.
- `assets/`: packed models (gzip in base64 text) and textures. `img/`: thumbnails, also used when 3D is not available.
- `tools/bake.py`: repaints and packs the models.

Run any static server and open `index.html`. Name, prices and stock are placeholders. The bag copies an order as text and charges nothing.

## Model credits (keep these when you use the site)
Shoes changed from the originals: repainted, reduced, marks and lettering removed. All Creative Commons Attribution 4.0 (https://creativecommons.org/licenses/by/4.0/).

- Drift 01: "Materials Variants Shoe" by Shopify (Khronos glTF Sample Assets)
- Tower 02: "RTFKT  sneakers" by Xeofrios, https://sketchfab.com/3d-models/02af6a8de3a7493696361ee81650442c
- Alley 03: "Shoe" by RAKIB KHAN, https://sketchfab.com/3d-models/d5a5f0a954f94bcea3168329d1605fe9
- Bloom 04: "Wz01" by sara3dbear, https://sketchfab.com/3d-models/9b5caa6314774a91be5045b91066a709
- Court 05: "Shoe 04 White 01" by acher249, https://sketchfab.com/3d-models/9bdbb414efb94a1e9eefcd07d4b0fea1
- Wadi 06: "Buffalo 2003 - Blue Green *" by Sikozu, https://sketchfab.com/3d-models/545c9ad4d411400f8cf93e97242f3160

Font: Bricolage Grotesque (OFL).
