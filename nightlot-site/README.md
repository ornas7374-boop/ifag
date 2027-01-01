# Nightlot

A used car lot at dusk, rebuilt from a reference clip as an original site. The name, the cars, the prices and the times are all made up.

- Scroll flies from above the road into the lot, walks round three cars and sits in three cabins. "Watch the walk-round" plays it.
- Below the film: a vault that finds a car from three dials, a drag race, a payment estimate and the rest of the row.
- Requests are copied to the clipboard. Nothing is sent anywhere.

Run it: `python3 -m http.server 8765` in this folder, then open `localhost:8765`.

## Files
- `js/score.js` holds every timing, in seconds of the film. `js/film.js` plays it, `js/main.js` runs the tools, `js/cars.js` is the car list.
- `film/NNN.webp` are the rendered frames; `js/frames.js` lists the second each one belongs to.
- `tools/blender/` holds the scene: `world.py` (lot), `hero.py` (loads the cars), `film.py` (camera as a function of time), `thumbs.py` (car pictures), `grade.py` (colour). Paths inside point at a scratch folder.
- `tools/build_artifact.py` packs a copy for hosting with a file limit.

## Credits
Models from Objaverse / Sketchfab, licensed CC BY 4.0, repainted and with badges, plates and lettering removed:
- "Land Rover Defender 110" by meeww: body of the blue off-roader (roof rack and bull bar removed; grille, spare wheel cover and paint are ours)
- "Asian Aesthet Luxury SUV" by ming_he: the white car
- "Gourami - Luxury Saloon" by ministephen: the blue saloon
- "Autonomous GT Car Interior Design - Manual Mode" by benlockett: all three cabins (leather, trim, dials and screens are ours)

Parked cars: mint.gg models marked CC0 in the wnselin/carRent repository. Ground textures and trees: Poly Haven, CC0. Fonts: Montserrat, Hanken Grotesk, Geist Mono (OFL).
