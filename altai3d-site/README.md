# Altai Ridge, in 3D

One picture (the owner's nine-slide presentation) turned into a 3D scroll site. No picture from outside is used.

- `js/house.js`: the house as a real model. The camera of the picture was solved from the roof lines (`tools/cal.json`); roof, slab, walls, boards, rooms and slope were measured with it, and the picture is thrown back on them from the place it was taken. The boards, roof, chimney and glass come apart and go back.
- `js/film.js`: camera path and every timing of the film, as keyframes. `js/timing.js`: the slides below.
- `js/scene.js`: relief for the photos of the other slides. `js/main.js`: scroll, captions, drag, buttons.
- `img/`: layers cut from the picture (`tools/pack.py`). Behind the house and the lettering the picture shows nothing, so those parts of sky, hill and grass were filled from what surrounds them.

Serve the folder with any static server. Without WebGL the flat picture shows; with reduced motion everything stands still.
Fonts: see `fonts/`. The name, photos, phone, email and links belong to the presentation: replace them or get permission before going public.
