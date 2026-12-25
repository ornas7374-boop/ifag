# FIRN

A scroll-driven Three.js film: a snow house draws itself, opens, and gives way to three blocks of ice, a tunnel of rings and a fox made of frost, then rebuilds.

Run: `python3 -m http.server 8790` here, then open `localhost:8790`. No build step.

- `js/score.js` holds the timing: every keyframe, in seconds of the film. 0-5 s plays by itself, 5-16.2 s follows the scroll.
- `tools/` rebuilds the baked terrain and sculpted meshes in `assets/`.
- Add `?still` to the address and call `firn(seconds)` in the console to freeze any moment.

Credits: terrain height maps from Poly Haven (CC0), Geist Mono (OFL), three.js and Lenis (MIT), GSAP (standard licence). All models are original.
