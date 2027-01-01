# SADAF

Scroll-driven 3D studio site, rebuilt from a reference clip with original models, name and projects. `SADAF` and the fourteen projects are placeholders.

Run: `python3 -m http.server 8765` in this folder, then open `localhost:8765`.

- `js/score.js`: every keyframe, in seconds of the clip and pixels of a 960x540 frame. `PACE` maps scroll to seconds. `WORK` holds the project names and texts.
- `js/world.js`: scene parts (feathers, forest, emblem, spine, cards, glass machine, lab wall, jellyfish).
- `js/post.js`: glass refraction and glow. `js/art.js`: painted project pictures and text textures. `js/sound.js`: generated music, off by default.
- `tools/sculpt_vertebra.py` writes `js/bone.js`.
- `?still` exposes `window.sadaf(seconds)` for screenshots.

Fonts: Departure Mono (SIL OFL). Libraries: three.js, GSAP, ScrollTrigger, Lenis.
