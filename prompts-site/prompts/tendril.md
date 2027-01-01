# TENDRIL: SPARKLING BOTANICAL SODA

Build a one-screen product site for a botanical soda called "tendril". There is no page scroll. A real 3D can falls out of the air, splashes into a sheet of water and floats there. The visitor can grab it, throw it and shake it until it bursts. Changing flavour floods the whole screen with liquid in the new colour. A drawer called "Your fridge" sells it by the 12-pack.

## STACK
Three.js (WebGL2), GSAP 3, one 2D canvas for the flood, Web Audio for generated sound. Fonts: Fraunces variable (opsz 144, SOFT 100, weight 900) for display, Inter for text, JetBrains Mono for small labels.

## ASSETS TO GENERATE FIRST
1. Four can labels, flat, 2:1. Cream oval in the middle holding a botanical ink-and-watercolour illustration, fine leaf border, wordmark "tendril" in heavy soft serif under the oval, flavour name in italic below. Same layout, four colourways.
2. Four sets of cut-outs on transparent background, top-down, glossy, separated: cucumber slices, elderflower and mint / rhubarb chunks, pink grapefruit and pink peppercorns / passionfruit halves, lime leaves and lime slices / butterfly pea flowers, lemon slices and blue petals.
3. One empty kraft tray for 12 cans, 6 by 2 cells, top-down.

## THE FOUR FLAVOURS (exact)
| Flavour | Background | Ink | Accent | Water | Deep | Light | Facts | Can tilt |
|---|---|---|---|---|---|---|---|---|
| Cucumber & elderflower | #E2ECE6 to #F2F6F3 | #16382A | #3F7C5C | #2F6B50 | #1C4433 | #9CCBB0 | 7 kcal, 0 g sugar, No. 404, Crisp, 3.2 vol | 0.20 |
| Rhubarb & pink pepper | #F2DDE3 to #F9EEF1 | #3C0E20 | #C23F5E | #8C3052 | #561A31 | #EBA3B8 | 21 kcal, 4 g, No. 112, Lively, 3.4 vol | 0 |
| Passionfruit & lime leaf | #F3EBD3 to #FAF6EA | #2C1B0B | #C8862A | #C49A3C | #8A6420 | #F1D38A | 26 kcal, 5 g, No. 207, Round, 3.0 vol | -0.14 |
| Butterfly pea & lemon | #E3E3F2 to #F1F1F9 | #13134A | #4343D2 | #3838C4 | #1F1F80 | #A9A9F0 | 9 kcal, 1 g, No. 318, Electric, 3.8 vol | 0.15 |

## LAYOUT
- Behind everything: the flavour name as one giant word, Fraunces 900, size min(24vw, 40vh), centred at 40vh, accent colour at 20% opacity. The can stands in front of it.
- Top left: wordmark with a small tendril curl. Top right: Flavours, Stockists, a "Sound off" pill, a "Bag" pill with a count.
- Left: tiny mono line "No 01 / 04 - sparkling botanical soda", the flavour name in huge Fraunces, its second half in italic, then a white fact card with three hairline rows (botanicals, sugar and size, batch and fizz).
- Right: the calorie number very large with an italic "kcal", and under it a half-circle CO2 gauge from FLAT to BOLD with a needle.
- Bottom left: two lines of tasting notes and a white pill "Add a Cucumber 12-pack, EUR 24". Bottom centre: previous arrow, four mini cans, next arrow.

## 3D
- Camera fov 26 at (0, 1.55, 11), looking at y 0.32. Portrait phones use fov 36 to 44. Neutral tone mapping. Room environment at 0.85, warm key light 1.6 from (-4, 6, 6), rim light 1.1 from (5, 3, -4).
- Can: lathe profile, radius 0.69, height 2.4, brushed metal rim and lid with a pull tab. Label is a physical material with clearcoat 0.9 and a normal map of condensation droplets.
- Water: a 44 by 17.6 plane at y -0.62. Three sine waves (amplitudes 0.034, 0.024, 0.012) plus a pool of 10 circular ripples (speed 2.5, decay 1.05). Fresnel to the 5th power, sharp sun glint (specular 220). In front, a flat translucent wall of water in the flavour colour fills the bottom of the screen. The can is mirrored, clipped at the water line and wobbled by the waves.
- A pool of 900 water drops for splashes. Nine floating ingredient cut-outs that bob, drift and get pushed by the pointer and by ripples.

## MOTION TABLE
| Moment | What happens |
|---|---|
| Load, 0 to 0.5 s | Green liquid fills the screen, bubbles rise, then the surface drops out through the bottom |
| 0.5 to 1.3 s | Can falls in from top right under gravity 13, spinning on two axes, hits the water: 90 or more drops fly, two ripples start, the can dips, pops up and settles at its tilt |
| 1.0 to 1.6 s | Text enters by word, stagger 0.035 s, blur 6 px to 0 |
| Change flavour | A wavy front of the new colour rises over the screen in 0.8 s (power2.in), holds 0.22 s with the new name in the middle, drains in 1.0 s (power3.inOut). The passionfruit liquid carries black seeds. The new can then falls in with its own splash |
| Idle | Can bobs and rolls about 2 degrees, water keeps moving |

## INTERACTION
- Drag the can: it follows the pointer with a spring. Let go and it keeps its speed, falls and splashes.
- Shaking raises the CO2 needle from -90 to 90 degrees. At the top the can bursts: foam jet, screen shake of 6 px, then a fresh can drops in.
- Moving the pointer over water makes ripples. Left and right arrow keys change flavour, S bursts the can.
- "Your fridge" drawer slides in over 0.6 s (expo.out): a fridge shelf fills with mini cans, then a 12-pack tray of 6 by 2 cells. Tap a flavour to drop a can into the next cell, or "Surprise me" to fill it at random. Packs cost EUR 24, a mixed tray EUR 26, and a deposit of EUR 0.15 per can is shown on its own line. Checkout ends on a full-screen "Cheers." in the current flavour colour.
- All sound is generated (splash, fizz, whoosh) and off until the visitor turns it on.
