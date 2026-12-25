# SAANJH MAHAL: DESERT PALACE SCROLL

Build a cinematic one-page site for an 18th-century desert palace hotel in Rajasthan. The first part is a single camera move: scrolling flies from an aerial view at dusk, down to the gate, through the courtyard and arcade, and out onto a terrace at sunrise. It must read as one unbroken shot, never as a slideshow.

## STACK
Three.js with one full-screen shader quad, GSAP ScrollTrigger, Lenis (lerp 0.085). Fonts: Cormorant 300 for headlines, Jost for small text.

## ASSETS TO GENERATE FIRST
Six photoreal 16:9 stills, at least 2560 px wide, same building, same warm lantern light, deep dusk sky, sandstone, no people. In each one the way forward sits near the centre, because the camera flies into it.
1. Aerial three-quarter view of the palace at dusk with domes, a lit pool court and hills behind
2. The gate from the front: a tall carved arch, wooden double doors, lanterns, two trees
3. The court inside: long still pool, lit arches, domed pavilions left and right
4. The arcade behind the pool: daybeds, brass lanterns, floating diyas
5. Looking out through a row of scalloped arches to desert hills in pale light
6. The terrace at sunrise: arches on both sides, low sun over misty hills
Focal points for the zoom (x, y from top left, 0 to 1): (.53,.45) (.50,.62) (.50,.56) (.50,.52) (.50,.43) (.51,.44).

## LOOK
Ink #0d0906, umber #17100b, ivory #f1e6d3, gold #d2ab72. Thin letterspaced caps for navigation, light Cormorant headlines at clamp(40px, 5.4vw, 84px) with line height 1.02. No boxes around text. A soft dark scrim sits only behind the copy.

## LAYOUT
- Fixed top bar: "The Palace", "The Gate" on the left, "SAANJH MAHAL" centred between two thin lines, "The Court" and an outlined "Reserve" on the right.
- The journey is 720vh tall with a sticky full-screen canvas. A thin rail on the right edge lists I to V and marks the current chapter.
- Copy alternates between lower left and lower right so it never covers the building.
- After the journey: a short text section, then a reservation section on ivory with arrival and departure dates, guests, a two-night minimum and a clear confirmation.

## COPY
I, Thar edge, Rajasthan: "Gold is kept here after dark." Nine suites, one water court, three hours past the last town.
II, The gate: "One door, carved for a century." The teak gate opens at five for tea and closes again at seven.
III, The water court: "Still water, slow evenings." Every lantern is lit by hand at dusk, and the pool holds them all night.
IV, The colonnade: "Forty arches, one horizon." The west hall runs the full width of the house, open to the fields.
V, The terrace: "Wait here for the first light." Breakfast is served on the terrace while the fields turn gold.
Reservations: "Nine suites. Booked by the night, kept by the season." Open October to March. Two nights at least, breakfast on the terrace and dinner in the water court included. Fields: Arrive, Leave, Guests. Button: "Hold these dates".

## SHADER
Progress p runs 0 to 5.6. Between still A and still B with local time t:
- A scales 1.04 + 0.08 t + 1.75 e around its focal point, with e = t*t*(0.55 + 0.45 t).
- B grows out of A's focal point from scale 0.30 to 1.04 (smoothstep), masked by a soft rectangle with a feather of 0.24, so the next place appears inside the doorway of the last one.
- 8-tap radial blur whose strength follows the zoom speed. Bloom on luminance above 0.62. Grade: multiply by 0.86, warm the mids, vignette, film grain 0.045. On the last still the sun blooms and lifts the whole frame.
- 220 floating dust points that speed up and streak during each push. Lanterns flicker very slightly. Pointer moves the picture by at most 1.2%.

## MOTION TABLE (progress p)
| p | What happens |
|---|---|
| 0 to 0.56 | Aerial holds, chapter I is on screen, slow drift in |
| 0.56 to 0.86 | Push into the palace, blur peaks |
| 0.86 to 1.56 | Gate, chapter II |
| 1.56 to 1.86 | Through the doors |
| 1.86 to 3.56 | Court, then arcade, chapter III |
| 3.56 to 3.86 | Through the arcade |
| 3.86 to 4.56 | Row of arches, chapter IV |
| 4.56 to 5.6 | Out to the terrace, sun blooms, chapter V |

Text enters word by word: blur 14 px to 0, y 18 px to 0, stagger 0.07 s, and leaves faster than it came. Top links scroll to their chapter. The page opens with a 1.6 s fade up from black while the camera drifts in.
