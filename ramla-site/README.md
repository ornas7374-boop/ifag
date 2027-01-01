# Ramla

A small desert world you drive through in a jeep: six stops, three times of day, a trip request. Arabic, right to left.
Brand, prices and stops are placeholders. The idea of a driveable little world and a ring that reveals it comes from the reference in `../refs/3d-sites`; every model, sound, colour and line of code here is original.

- `js/data.js` stops: words, prices, where the jeep parks, how the camera looks.
- `js/world.js` sand height field, solid things, route finding.
- `js/scene.js` sky, sand shader, props, fire, tyre tracks, the three times of day (`TIMES`).
- `js/drive.js` jeep handling, self-driving, barrels. `js/sound.js` generated sound. `js/main.js` interface and camera.
- `tools/models.py OUT` builds `assets/models.txt` with Blender's Python (`bpy`). After a rebuild put the new file size in `total` in `js/scene.js`.
- Serve the folder with any static server. three.js 0.180 (MIT), GSAP, Readex Pro and Lalezar (OFL) are vendored.
