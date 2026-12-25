# NAAR ENERGY: CANS IN THE DARK

Build a scroll-driven launch site for an energy drink with six flavours. It opens on a row of dark cans with only the middle one under a lamp. Scroll pushes into that can, turns it round, and its black back label lights up one paragraph at a time. A cloud of coloured smoke bursts, then the whole range lines up on a diagonal.

## STACK
Three.js, GSAP ScrollTrigger, Lenis. Labels are drawn on a canvas at runtime. Everything behind the cans is one full-screen shader. Font: Archivo variable, italic, weight 900, width 125%, uppercase, line height 0.9.

## FLAVOURS
| Name | Can | Dark end | Accent | Light on the floor |
|---|---|---|---|---|
| Night Berry | #123a86 | #0a1f55 | #4f9bff | #2f63c9 |
| Lime Mint | #0f4a3f | #07302b | #35c08a | #2fa688 |
| Mango Chili | #ee5316 | #b9330a | #ffb14a | #e0702a |
| Pink Guava | #c81fb4 | #8d0f86 | #ff8df0 | #bb3fae |
| Red Pome | #b3164a | #6d0b33 | #ff6a92 | #b52a55 |
| Black Grape | #37299b | #1e1560 | #9d86ff | #5a46c4 |

Each has one sentence of tasting notes, for example Lime Mint: "The freshest NAAR in the range. Lime brings the bite, garden mint cools it right back down."

## THE CAN
Slim 250 ml can, lathe profile with neck, rim, lid and pull tab. Front label: the four letters N, A, A, R stacked top to bottom, white, slanted, cut from hard polygons, filling the height. Under them "ENERGY" in the accent colour on a slope and "250 ml | Zero nonsense". Flavour name runs up both sides. Faint slanted bars in the accent at 13%. Back label: "THE RIGHT KICK." and four blocks with a line icon, a heading and small text. Metal is dark and glossy with two tall softbox reflections.

## LOOK
Page #0d0b1c. The studio is a warm grey floor (0.70, 0.68, 0.67) that fades up into navy (0.066, 0.054, 0.125) along a slightly tilted horizon, with a coloured glow on the floor under the lit can. Fine noise hides banding.

## MOTION TABLE (seconds of film; scroll rests at whole stages)
| Time | What happens |
|---|---|
| 0 to 1.4 | Lamp flickers on over the middle can. The others stay almost black in a curved row, each turned at a different angle. Flavour name and notes enter |
| 1.4 to 1.8 | Side cans slide away, the middle can turns from 12 to 20 degrees |
| 1.8 to 2.6 | Push in: can height goes from 290 to 590 px on a 600 px screen, roll 17 degrees. Background becomes a pool of the flavour colour |
| 2.6 to 3.5 | The can spins to its back. The front lights go out |
| 3.5 to 5.3 | A band of light moves down the dark label and stops on each block: Less sugar, Natural flavours, Caffeine from coffee beans, Stevia. The same heading and text appear large on the left |
| 5.3 to 6.1 | The band goes out, the can drops back |
| 6.1 to 7.4 | Smoke in two tones of the flavour bursts from the centre and rolls outward. The words "Zero nonsense" stand inside the smoke, wiped in from right to left and dissolved by it |
| 7.5 to 8.0 | All cans rush in along a diagonal, first 640 px apart, then 97 |
| 8.0 to 9.4 | "Line-up": the row slides on its slope, pointer or drag moves it. "Pick your spark." |
| 9.4 to 10 | Floor lights up in the flavour colour. "Build a pack" |

Smoke: domain-warped fbm (q = 1.55 p, warp strength 2.1), dark at the top, slightly brighter where it is dense.

## INTERACTION
- Pick a flavour with arrows, a drag, the keyboard or the thin strip at the bottom. The row turns like a wheel, the lamp dips and comes back, and all page colours follow.
- A hairline at the top with small dots shows progress. The menu jumps to each stage.
- "Build a pack": a tray of 12. Tap flavours to fill it, "Mix it for me" fills it at random, "Copy my pack" copies the order as text.
- Sound (hum, lamp click, can hiss) is generated and off by default.
- Phones: the lit can is centred and larger, neighbours peek in from the sides, copy sits below.
