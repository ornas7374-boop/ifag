# 43 COFFEE CO.: BEAN TO CUP SCROLL

Build a landing page for a small coffee roaster. One pinned scene tells how a cup is made: beans fall into a glass grinder, the grinder splits open to show its burrs, a kettle pours over a dripper, dark coffee fills the screen, and the menu rises out of it. Bright studio photography, huge wide black type.

## STACK
GSAP ScrollTrigger with one scrubbed timeline, Lenis, one 2D canvas for particles. No WebGL. Fonts: Archivo at weight 900 and width 125% for headlines, a loose handwritten script for accents, Inter for text.

## ASSETS TO GENERATE FIRST
Photoreal cut-outs on transparent background, front view, soft studio light from the left, all shot with the same lens:
- Electric grinder in separate layers: glass hopper, empty; hopper glass front reflection; black cylindrical body cut exactly in two halves; steel conical burr set
- White ribbed ceramic dripper on a cup, matte black gooseneck kettle, jar of beans, wooden board, glass server with coffee
- Cup of espresso seen from slightly above, and six product shots: house blend beans, burr grinder, gooseneck kettle, pour-over set, espresso cup, single-origin bag
- Two backgrounds: warm plaster wall with window light and leaf shadows; terracotta wall with leaf shadows
- One wide close-up of a dark coffee surface with amber light at its edge
- A sprite sheet of 12 single beans at different angles

## LOOK
Background #e7e5e1, ink #121110, terracotta #c9654b, menu wall #d8bfa3. Headlines in tight stacked caps. Script words sit at an angle on top of the headline and never replace it. A white pill navigation in the centre, terracotta "Order" pill with a white round arrow on the right, "43 COFFEE CO." small on the left. Five dots on the right edge show the scene.

## STRUCTURE
A 1000svh section with a sticky 100svh stage and one 10-second timeline scrubbed at 0.7. After it, a dark footer (#121110) with "43 COFFEE CO." set across the screen, address, hours, and a script "see you soon".

## MOTION TABLE (seconds on the 10 s timeline)
| Time | What happens |
|---|---|
| 0 | "ORDER" and "COFFEE" in white, one on each side of the empty glass hopper. Script "43 blend" under the right word. One short line and an "Order now" pill bottom left |
| 0.15 | The two words fly out to -42vw and +42vw with 16 px blur |
| 0.2 to 1.05 | Beans rain in and pile up inside the hopper, from the bottom up, each with its own bounce |
| 0.8 to 1.6 | The grinder moves to the right third, "PRECISION BURRS" enters left with the script "freshly" |
| 1.9 to 2.5 | Hopper lifts by 1.85 units, the black body splits into two halves that slide 26 units apart, the steel burr set is revealed and turns |
| 2.5 to 3.75 | Ground coffee falls from the burrs as fine dust, the bean level drops |
| 3.3 to 4.2 | The plaster wall and counter rise from below, dripper and jar in place. "SLOW POUR" enters |
| 4.2 to 4.6 | Kettle slides in from the right and tilts to -32 degrees |
| 4.62 to 5.08 | A thin stream of water falls into the dripper. Counters run up to 92 C, 18 g, 3:30 |
| 5.1 to 7.9 | Camera dives: the coffee surface fills the lower half, the server pours one thick stream into it, ripples spread, splash drops fly. "EVERY DROP" stands on the surface, dark on the light half |
| 7.9 to 8.8 | The terracotta wall slides up with the espresso cup in its middle |
| 8.8 to 10 | Six white product cards fly in from below: y 46 to 0, rotate 7 degrees, rotateY -28 to 0, stagger 0.11 |

## DETAILS
- Particles share one canvas: beans have rotation, size and gravity, grounds are 1 to 2 px specks, splash drops are stretched along their speed, ripples are thin ellipses, bubbles sit at the edge of the coffee.
- Cards: photo on white, name, small grey note, price, a round plus button. Prices: House Blend $14, Burr Grinder $189, Gooseneck Kettle $72, Pour-over Set $42, Espresso $4, Single Origin $18. Plus adds to a small order tray that opens from the "Order" pill and shows the total.
- Hovering a card lifts it 8 px and turns it 2 degrees to the pointer.
- On phones the grinder stays centred, headlines sit above it, and the cards become a swipe row.
