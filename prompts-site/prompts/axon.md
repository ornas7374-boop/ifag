# AXON: A PARTICLE RING YOU CAN STIR

Build one full-screen black page for a motion research studio. A cloud of 262,144 glowing points holds the shape of a twisted, hollow ring. The cursor stirs it like smoke in water and it heals back within two seconds. Over it sits a thin layer of monospace text: name, filter chips, a column of video cards and a text column. The page itself never scrolls.

## STACK
Three.js (WebGL 2) and plain JavaScript. No animation library, no web font. Type is the system monospace: "SF Mono", Menlo, Consolas, "Liberation Mono", monospace.

## LOOK
- Background pure black #000. Text #DDDDDD, muted #8A8A8A, chips #1C1C1C, lines #2A2A2A, one accent #AA88FF for the headings.
- All text uppercase, 13 px, line height 1.35, tracking 0.02em.
- The name and the text column use mix-blend-mode: plus-lighter, so they glow where points pass behind them. The video cards stay opaque.
- Points are grey-white. A few sparse ones are lavender (0.6, 0.45, 1.0). No bloom pass, no gradient, no rounded cards.

## LAYOUT (desktop)
- Canvas fixed, full screen, behind everything.
- Name: top 24, left 24. A 40 px circle with an eight-point star, AXON at 20 px, Motion research at 11 px below.
- Counter: top 24, right 24. A 44 px circle with a thin line and the number 07.
- Chips: top 120, left 24, 320 wide, 6 px gaps, 11 px text. All, Light, Physics, Fluids, Grid, Audio, Volumes, Particles, Capture, Render. The active one is #E6E6E6 with black text.
- Cards: top 250 down to the bottom edge, left 24, 320 wide, their own hidden scroll. Each has a 160 px video, then a name on the left and a type on the right, over two lines, with a thin line above.
- Text column: right 90, centred vertically, 380 wide, blocks 2.2em apart.

## THE RING
- Perspective camera, 30 degrees, at (-1.17, 0, 6), looking at the centre. The group sits at (0.343, 0.16, -1), turned (-28.4, 390, 4.92) degrees, scaled (5, 5, 6).
- Shape: a signed distance function about 0.7 across. A bent, twisted ring with one large hole and softer lobes, the same front and back with a soft seam.
- Positions live in a 512 x 512 float texture, updated by one full-screen pass per frame, swapping two targets. Each point starts at a random place in a cube.
- Each frame, for every point: drift with a slow curl noise; slide along the surface with cross(position, normal) * 0.0005; pull to the surface with -normal * distance * 0.5; spring gently back to its start; add the fluid's velocity at its place on the screen, only where the cursor has been.
- Drawing: additive round sprites, depth write off, each shaded with a small grey sphere picture that turns slowly. Sizes vary. A few points sparkle: 0.5 + (0.4 + sin(time * 4 + random * 20)) on the brightest ones.

## THE FLUID
A classic GPU fluid at 256 x 256, dye at 512 x 512: curl, vorticity, divergence, 5 pressure passes, advection. Velocity fades by 0.98 a frame, dye by 0.97, curl strength 30. The faster the cursor moves, the wider and stronger the splat. Draw each splat as a line from the last point to the new one. The dye is the mask that limits the push.

## MOTION TABLE
| When | What happens |
|---|---|
| 0 to 3 s | Points rush in from a loose cube of dust and settle into the ring |
| Always | The surface crawls slowly along itself. Bright points twinkle |
| Cursor crosses the ring | Points tear off along the stroke, curl into eddies and thin out where the stroke was fast |
| 1 to 2 s after | They flow back and the ring closes |
| Cursor anywhere | The camera leans the other way, up to 1 unit sideways and 2 up or down, easing 5% a frame |
| Chip pressed | The cards that do not match leave the column at once |
| Link hover | Fades to 70% in 0.3 s |

## COPY
[info] Studies are published as they are built and may not run on every device.
[aims] An open logbook of real-time rendering research: surfaces, fluids, fields, and the little tools we build to shape them. It is here to keep the work in view and to give each new project a place to grow.
[exploring] Signed surfaces. Cursor turbulence. Compute passes. Type in 3D space.
[connect] Index -> AXON. Mail -> hello@axonlab.dev
Cards: Lattices / zone, Ambient light / study. Prism / shell, Dispersion hero / render. Nebular / loop, Procedural hero / sequence. Fall / forward, Dolly track / study.

## PICTURES AND CLIPS
Four short muted loops for the cards, dark and abstract: glowing lattice, glass prism, dust nebula, a camera falling through a tunnel. Use your own clips. Play only the ones in view.

## PHONES
- Under 1100 px: the text column moves to right 24 and becomes 320 wide.
- Under 760 px: hide chips and cards, scale the ring to the width and lift it to the top half, put the text at the bottom, left aligned.
- On touch phones use 128 x 128 points. Touch stirs the ring the same way.
- If float textures are missing, show a still picture of the ring.
