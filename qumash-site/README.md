# Qumash

Pictures printed on cloth. Each one is a real cloth simulation hanging from clips over a wet floor: it swings when the line moves, answers the pointer, can be pulled by hand, and takes a gust of wind. Visitors can hang their own pictures (kept in their browser only) and save a five second film. Arabic, right to left.
The idea of a soft cloth carousel with reflections comes from a title in a gallery listed in `../refs/3d-sites`; the work itself was never seen and nothing was copied.

- `js/cloth.js` solver (threads, clips, wind, pointer). `js/room.js` wall, mirror floor, fabric. `js/main.js` line, near view, own pictures, film. `js/data.js` pictures, titles, room colours.
- `tools/shots.js` photographs `../ramla-site` for the default pictures.
- Any static server works. three.js 0.180 (MIT), GSAP, Alexandria (OFL) are vendored.
