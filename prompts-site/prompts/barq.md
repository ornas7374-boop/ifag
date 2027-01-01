# BARQ: AN OPAL RING, FROM A MOON CRATER TO A HAND

Build a ring shop that opens as a scroll-driven film. An opal ring stands in a moon crater. The camera dives into the stone until its colours fill the screen, and comes back out of the same stone, now on a hand. Below, three rings wait on ledges in a rock cave. Click one and the camera flies to it, then a panel lets the visitor choose a size and add it to the bag.

## STACK
Pre-rendered frames drawn on one canvas, scrubbed by scroll. Lenis for smooth scroll, GSAP for the cave flights. Render the frames in Blender Cycles as 1280x736 WebP: 52 for the crater, 34 for the hand, 1 still of the cave and 14 per ring flight. Fonts: Newsreader 400 for headings, Hanken Grotesk for the rest.

## LOOK
Ink #05080f, cream #f4efe9, deep teal #0a2a2c, one glowing green #19d59b. Headings 38 to 76 px, line height 1.02, tracking -0.022em. Buttons are cream pills 48 px high with a dark round arrow at the right end; the arrow turns 45 degrees on hover. Small dark pills at the top hold the name and the bag.

## MODELS AND LIGHT
- Ring: one large oval opal in four polished claws. The white metal band splits into two strands at the shoulders.
- Opal: a dark glassy dome over a cell pattern. Each cell has its own angle and flashes green, teal or blue when it faces the light, with thin orange lines between some cells. Clear coat on top with one soft window highlight.
- Crater: grey violet moon dust with small stones and a low rim, almost black blue sky above the horizon, long soft shadows, low light from the right.
- Hand: a relaxed hand in warm light against a deep blue, softly painted background, ring on the ring finger.
- Cave: rough grey violet rock with three niches and a small metal lamp hanging in each. Black opal, blue opal, and a pear-shaped white opal. When a niche is lit its rock turns warm pink.

## SMOOTH FRAMES
Export the stone's centre and size for every frame. Between two frames, move and scale both onto the same stone position, then cross-fade. Nothing doubles, and few frames look like many. If a frame does not cover the screen after this, enlarge both until it does.

## MOTION TABLE (film seconds, tied to scroll; the film section is 660vh tall with a sticky stage)
| Film time | Scroll, in screens | What happens |
|---|---|---|
| 0 to 1.07 | 0 to 1.45 | The camera moves from a wide view of the crater to the ring and circles it slightly. Headline 1 at lower left |
| 1.07 to 1.33 | 1.45 to 2.6 | Fast push at the stone. Headline 2 passes over a dark fade from the left |
| 1.33 to 2.35 | 2.6 to 3.45 | Inside the opal. Colour cells fill the screen and drift slowly, zoomed in by up to 30%. Headline 3 in the centre |
| 2.28 to 2.42 | about 3.4 | Cross-fade between two views of the same stone. The place changes, the stone does not |
| 2.35 to 3.3 | 3.45 to 4.95 | The camera pulls back from the stone and the hand appears around it. Headline 4 in dark ink |
| 3.3 to 3.9 | 4.95 to 5.6 | The hand settles on the right. A dark teal fade enters from the left with headline 5 |
| Every headline | | Each line wipes away from left to right behind a soft mask edge, 0.3 later than the line above |
| Hover in the cave | | That ring lights up in 0.35 s, the others dim in 0.5 s |
| Click a ring | 0.92 s | The camera flies to it, power2.inOut. The size panel then slides in 40 px from the right |
| Back | 0.75 s | The same flight in reverse. Focus returns to the ring's button |

## COPY
1 "Some stones keep their own storm." Black, blue or white opal. No two flash alike. Button: Choose yours.
2 "The flash. The frame." One oval opal, four polished claws, a band that splits to hold it. Button: See the rings.
3 "This is the inside." Button: Find your colour.
4 "Now see it on a hand." Button: Find your size.
5 "Which one is yours?" Black, blue or white. They are waiting below. Button: Go to the rings.
Cave: "Pick your stone." Black opal SAR 1,850, blue opal SAR 1,690, white opal SAR 1,520 (sample prices).
Size: "Find your size with a strip of paper." Wrap it around the finger, mark where it meets, and measure to the mark. Do it in the evening, when fingers are at their widest.
Care: "An opal holds a little water. Treat it kindly." Wash with lukewarm water, mild soap and a soft cloth. Skip steam, ultrasonic cleaners and sudden heat. Take it off for the gym, the garden and the washing up.

## LAYOUT
The header floats: name at left, "Shop rings" and "Bag 0" at right. After the cave comes a teal to blue section (#04352c to #062a4a) with a round gauge at left and the size slider at right, then a cream care section with three lines, then a small footer. On portrait screens the camera follows the stone sideways so it stays in view, the cave is swiped from ring to ring, and an opened ring keeps the top of the screen while the panel becomes a sheet below it.

## INTERACTION
- Panel: sizes 5 to 9, a button that reads "Choose a size first" until one is chosen and then "Add size 7 to bag", and three facts about the stone.
- Size gauge: a slider from 48 to 61 mm. The drawn ring grows with it and the US size is (mm / pi - 11.63) / 0.8128, rounded.
- Bag: a dialog with thumbnails, plus and minus, remove and total, kept in localStorage. "Copy my order" copies the order as text.
- Scrolling is locked while a ring is open. Escape goes back.
