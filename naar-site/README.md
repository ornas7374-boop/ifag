# NAAR Energy (temporary name)

Scroll-driven 3D site for an energy drink. No build step: `python3 -m http.server 8000` in this folder.

- `js/score.js`: timing and positions of every scene, flavours and copy. Seconds are those of the reference clip, positions are pixels in a 960x600 frame.
- `js/can.js`: can model, labels drawn on a canvas, studio light, the dark back label with its lit band.
- `js/bg.js`: one shader for the studio, the spotlight, the smoke and the finale.
- `js/main.js`: scroll, flavour picker, pointer, sound, pack builder, frame loop.
- `?still` exposes `naar(second, flavour)` for screenshots.

Three.js, GSAP, ScrollTrigger and Lenis are in `vendor/`. Archivo is under the SIL Open Font License.
