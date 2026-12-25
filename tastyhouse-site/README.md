# Tasty House

A restaurant page built from the owner's design picture, with the motion of a written film brief played with the picture's own plates. Static files, no build step.

- `img/`: every dish, the table and the plates are cut from the picture and enlarged. The parts of the plates and table that text covered were filled in.
- `js/timing.js`: every number of the film, in seconds. 0 to 5 plays by itself, 5 to 16.2 follows the scroll.
- `js/film.js`, `js/glsl.js`: the film (table of bricks, dish slabs, rings, grains, the plate that lands in the page).
- `js/data.js`: dishes and prices from the picture. `js/main.js`: menu, order phones, booking.
- Orders and bookings are copied, not sent.
- Reduced motion shows still scenes; without WebGL the page shows alone.
