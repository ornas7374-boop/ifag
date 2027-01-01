# Altai Ridge: a house that rises in the storm

One page, built from the owner's brief and the picture that came with it. The first eleven screens of scroll are one 3D film,
then the picture's own slides follow with their own photos and words (Russian).

Open `index.html` through any static server. Everything is vendored: three, gsap, ScrollTrigger, lenis, fonts.

- `js/film.js`: every scroll range, ease, caption and camera row. Tables are read with a monotone cubic.
- `js/world.js`: the house, ground, plants, weather, camera, bloom. `js/glsl.js`: shaders.
- `js/house.json`: the model. `img/3d/light-house.webp` and `light-ground.webp`: baked light (red sky, green lamps, blue the low sun).
- `js/scene.js`, `js/timing.js`: the slides after the film. `js/sound.js`: wind and rain made from noise, off at first.
- `tools/geo.py`, `tools/bake.py`, `tools/export.py`: how the model and its light were made (Blender as a Python module).

What is from the picture: sky, far valley and mountains, the title, all photos in the slides, all words.
What is built: the house, its rooms, the near hillside, rain, mist. The back of the house and most of the furniture are not in the picture.

Free assets: surface textures (CC0) and rocks (CC0) from Poly Haven. Fonts: URW Gothic (AGPL with font exception), Comfortaa (OFL).
The name, photos, phone, e-mail and QR code belong to the design in the picture: get permission or replace them before going public.
