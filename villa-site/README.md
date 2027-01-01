# Marsa — villa walkthrough site

A scroll-driven walk through a modern villa: front pool, lounge, fireside, dining, kitchen, hall, two bedrooms, terrace, infinity pool at sunset. Then a word-by-word headline, a wide photo, four villas, a visit section and a tour form.

Everything is original: the house was modelled in Blender for this site, with CC0 furniture, plants and materials from Poly Haven. The brand, villas and details are examples.

## Run
```bash
python3 -m http.server 8080
```

## Files
| Path | What |
|---|---|
| `index.html`, `styles.css` | Page and layout |
| `js/data.js` | Villas and room names: edit these first |
| `js/main.js` | Canvas walk, scroll, menu, tour form |
| `js/frames.js` | Clip time of every frame (made by the render script) |
| `walk/` | Rendered frames, evenly spaced along the walk |
| `tools/house.py` | The house, its lights and the camera path (`KEY`) |
| `tools/seq.py`, `tools/stills.py`, `tools/day.py` | Render the walk, the listing photos and the garden villa |
| `tools/build_artifact.py` | Same site with the frames packed into 12 files, for hosts with a file limit |
| `tools/grade.py`, `tools/pack.py` | Warm colour grade and webp export |

## Notes
- The page opens at the first frame and loads the rest coarse to fine, so a fast scroll always has a frame to show. Neighbouring frames are blended.
- With reduced motion on, the walk shows one still per room and nothing moves on its own.
- The tour form copies the request to the clipboard. It sends nothing.
- To render again: `pip install bpy`, fetch the models and textures with `tools/get.py`, then run `seq.py`. A frame takes about 35 s on 4 cores.
- `?still` turns smooth scrolling off for screenshots; `marsa.seek(t)` jumps to a clip time from 22 to 95.
