# VERDA (placeholder name)

Scroll-driven 3D site for an energy drink. No build step: `python3 -m http.server 8000` in this folder.

- `js/score.js`: timing and positions of every scene, flavours and copy. Positions are pixels in a 960x600 frame.
- `js/can.js`: can model, labels drawn on a canvas, studio light, the dark back label with its lit band.
- `js/bg.js`: one shader for the studio, the spotlight, the mist and the finale.
- `js/main.js`: scroll, flavour picker, pointer, sound, pack builder, frame loop.
- `?still` exposes `verda(second, flavour)` for screenshots.

Three.js, GSAP, ScrollTrigger and Lenis are in `vendor/`. Archivo is under the SIL Open Font License.

The label painting (`img/art.webp`) and the five plants are cut from the picture supplied with the brief. Price, recipe, notes and name are samples.
