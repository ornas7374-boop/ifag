# AFLAK

One-page studio site: a glass triangle over a tiled wall, a drum of curved screens, a white room, a doorway made of glass, a service hall and a drawn wordmark. Three.js, GSAP and Lenis, no build step.

- `js/score.js`: every key moment, in frames of the reference clip; change a number to move a shot
- `js/stage.js`: scenes, shaders and camera
- `js/letters.js`: wordmark and mark as polygons, used in 3D and in SVG
- `js/data.js`: works, services, news
- `?still` freezes time for screenshots (`aflak.at(frame)`), `?lite` uses the lighter render path

Run: `python3 -m http.server` in this folder. The name AFLAK is a placeholder. The contact form copies the brief and sends nothing.
