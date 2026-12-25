# HAMSA PRO: EARBUDS CUT FROM STONE

Build a scroll-driven 3D film that sells one pair of wireless earbuds. A closed charging case sits in a black cave. It opens, the buds stand up and shoot away past wet rock, turn in a white room, fall back into the case on a dark stage, and the page ends on a buy panel. One product, four worlds, one unbroken scroll.

## STACK
Three.js, GSAP ScrollTrigger, Lenis. Fonts: Host Grotesk 300 to 800 for all text, Anton for the giant words. No stock photos: everything on the canvas is drawn live.

## LOOK
- Cave and flight: near black #03060A, rock and sky in one teal (#5F9DAF mid, #8ED3E8 for eyebrow text), white rim light. Text #EEF4F7, soft text #A9B9C1.
- White room: from #DDE1E6 in the middle to #A5ABB4 at the edges. Text #0D1116, soft text #3F464F.
- Stage: neutral greys on black, light slightly cold. Closing line in pale blue #AFC6CF.
- Headlines are light and calm: weight 400, tracking -0.025em, line height 1.04, about 68 px on a 1440 px screen. Body text 16 px. Buttons are pills.
- Bloom on the rim light only, a very fine grain, a light vignette, a short trail on fast moves.

## MODELS (make them in code, as signed distance fields meshed once and saved)
- Earbud: glossy black. A round body, a straight stem that blends into it, a nozzle at a slight downward angle, a thin chrome ring, a matte silicone tip with a dark opening, and a slim pressure slot.
- Case: a pill-shaped pebble, twice as wide as deep, with a steel plate on top, two wells with stem holes, a small white light on the front, a hollow lid on a hinge at the back and the name inside the lid.
- Materials: near-black shell with a clear coat, lit by a different small studio of glowing panels in each world. Add a fresnel rim whose strength is a uniform.
- Rock: one tileable map with normals in red and green and height in blue: pits in three sizes plus fine grain. Light it at a grazing angle in a shader, with a short march toward the light for shadows and a blurred copy for the large shapes.
- Stage: three round plinths of different heights, a floor, folded drapes left and right, one spotlight from the back left with real shadows.

## MOTION TABLE (seconds of film, all of it follows about 13 screens of scroll)
| Time | What happens |
|---|---|
| 0 to 1.4 | Black cave outline. Behind the opening: teal light and the giant word HAMSA. Everything pans right while the case stays on its ledge. A second soft light passes behind the case |
| 1.4 to 2.0 | The lid lifts to 60 degrees. Headline leaves, four small features appear on the left |
| 2.0 to 3.1 | Camera pushes in until the case is twice as large. Rock lights up left and right. The buds rise until their stems show. A counter runs from 0.0 s to 0.2 s |
| 3.1 to 3.4 | The lid swings back, the buds shoot out of the top, the case drops, the rock smears |
| 3.4 to 3.8 | Rock rushes in as a steep diagonal from the lower left, then settles to a gentler slope. Teal sky opens behind it |
| 3.8 to 5.4 | Two buds hang in the sky with a bright white rim, leaning 30 degrees, growing slowly. Two pill labels with thin lines, headline on the right |
| 5.4 to 6.1 | The sky darkens, the slope falls away, low cloud streaks past |
| 6.1 | Hard cut to white, with a flash that fades in 0.4 s |
| 6.3 to 8.0 | PRO, very large and grey, slides in from the left behind the buds and turns black. 6 and 30 hours appear at the sides |
| 8.0 to 8.8 | One bud flies off to the lower left. The other moves to the centre and grows to two thirds of the height, with three labels |
| 8.9 to 9.8 | It shrinks while the open case tumbles in from behind. Both buds hover over their wells. The case turns to show its plate |
| 9.8 | Hard cut to the dark stage |
| 9.8 to 10.8 | View from 53 degrees above: three plinths in a pool of light, the open case on the tallest, buds floating over it |
| 10.8 to 11.7 | Camera swings down to 16 degrees and closer. The buds drop into the case. Headline on the left |
| 11.7 to 12.8 | Camera reaches eye level at 5 degrees. The lid closes to a small gap that glows. The closing line wipes in behind the case, left to right, large and slanted. The buy panel appears below |

## COPY
Eyebrow: Hamsa Pro, wireless earbuds. Headline: Quiet, cut from stone. Text: Studio drivers, noise cancelling that adapts, and a case shaped like a river pebble.
Features: Sound that follows your head. Adaptive noise cancelling. 30 hours with the case. Light enough to forget. Counter label: Lid to first note.
Flight: Let in only what you choose. Six microphones listen to the room and cancel it, up to 48 dB. Labels: Bluetooth 5.4, 45 ms delay.
White room: 6 hours on one charge, 30 hours with the case. Labels: 11 mm driver, Soft silicone tip, Pressure vent. Music from every side.
Stage: Five minutes buys an hour. Closing line: ONE MORE SONG. Panel: Hamsa Pro, Deep bass, clear voices, and a case you will keep turning in your hand. Buttons: Pre-order, $189 and Compare. Colours: Midnight, Pearl.

## INTERACTION
- Header with the name, four links that scroll to their scene, and a Pre-order button. The active link is underlined. The header turns dark on the white room.
- Moving the pointer leans the view a little. Dragging sideways turns whatever is on show.
- Midnight and Pearl recolour the product in every scene.
- Compare opens a table of Pro against Lite. Pre-order opens a dialog with colour and quantity from 1 to 6, a running total, and a button that copies the order as text.
- A thin progress line runs along the bottom.

## PHONES
Portrait: follow the product with the camera instead of shrinking the whole frame, put the text at the bottom over a dark fade, stack the features in two columns under the case.
