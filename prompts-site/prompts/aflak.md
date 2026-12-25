# AFLAK: A STUDIO BEHIND A GLASS TRIANGLE

Build a one-page site for a real-time 3D studio. A big prism of glass, shaped like the letter A of the name, floats in front of a wall of black tiles with moving zebra light. Scrolling turns the wall into a drum of curved screens showing projects, then cuts to a pure white room, where a thin slab opens into a doorway. Behind it is a dark service hall wrapped in giant type, and at the end the wordmark is drawn line by line on a blueprint grid.

## STACK
Three.js with custom shaders, GSAP, Lenis. Fonts: Archivo variable for large text, Geist Mono for all small text.

## LOOK
Ink #f1f0f6 on #05060d. Small mono text in the corners like a control panel. The wordmark AFLAK is geometric: both A letters are plain triangles with a triangular hole. The same polygons are used in 3D and in SVG.

## SCENES
1. Tiled wall. Tiles are 0.54 by 0.56 units with thin gaps, each at its own random depth and brightness, with a finer 5 by 5 grid inside. Over them run thick zebra bands made from a warped distance field, slowly moving. The word AFLAK, 9.3 units wide, is printed across the tiles and broken up by them. A soft light follows the pointer.
2. Glass triangle. Extruded, bevelled, with a triangular hole. The shader refracts the wall behind it 12 times with a rising index (1.16 to 1.46) and splits the samples into rainbow colours, adds streaky ripples as if the glass had been pulled while hot, a soft mist inside, and bright rims.
3. Drum of screens. Curved pictures on a cylinder around the camera. The tiles pick up the colours of the picture in front of them in large blocks. The triangle turns orange or blue with it.
4. White room #e9e9ee with the text "Websites that behave / like places, not pages, / built in real time" and "Move through them, / and they move back".
5. Slab and doorway: a thin black slab seen from its edge opens into a leaning quadrilateral that fills the screen.
6. Service hall: near-black wall with blurred bright shapes, a grid with small plus signs every 1.24 units, and rows of the word SERVICE 3.1 units high sliding past. Strong colour fringing towards the edges. One curved panel at a time swings to the centre, then fills the screen.
7. End: deep blue glow on a blueprint of thin lines, wordmark drawn stroke by stroke, "Start a project".

## MOTION TABLE (frames at 30 per second, mapped to 24.2 screens of scroll)
| Frames | Scroll, screens | What happens |
|---|---|---|
| 0 to 19 | 0 to 1.4 | Zebra wall and glass triangle. The triangle turns slowly and leans to the pointer |
| 19 to 25 | 1.4 to 2.3 | Zebra fades out, the first curved screens swing in from the right |
| 25 to 56 | 2.3 to 8.3 | Six projects pass, one screen of scroll each. Each stops in the centre while title, tags and date type in at the lower left |
| 56 to 62 | 8.3 to 9.6 | The triangle rushes to the camera, everything goes white |
| 62 to 76 | 9.6 to 12.1 | White room, text enters by line |
| 76 to 84 | 12.1 to 13.4 | The slab opens and fills the screen |
| 84 to 116 | 13.4 to 19.2 | Service hall: Scroll films, Real-time 3D, Virtual rooms |
| 116 to 125 | 19.2 to 21.4 | The last panel lifts off like a sheet of paper |
| 125 to 146 | 21.4 to 24.2 | Grid lines run in, wordmark is drawn, footer appears |

## INTERACTION
- "Glass material" panel in the lower left with real controls: roughness 0.10, noiseScale 1.00, colour #ffffff.
- "Glass orientation" in the upper right shows the live quaternion and four dots; "Reset orientation" returns it.
- Drag the triangle to rotate it with inertia.
- A thin ruler on the left edge names the section.
- "All works" opens a full list. A project opens over the scene with picture, text, previous and next.
- "Start a project" collects name, phone or email and type, and copies the brief.
- Phones: triangle at 80% width, panels hidden behind one button, a lighter glass with 6 samples.
