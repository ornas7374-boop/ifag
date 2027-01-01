# SADIM ONE: A PERFUME SPRAYER THAT BREAKS OUT OF STONE

Build a scroll film that sells one refillable pocket perfume sprayer. A name is cut out of a stone slab with fire, the leftover pieces fall away, and the sprayer rises in front of the letters. It wakes, comes apart into nine pieces, changes finish while the whole world burns from one valley into the next, is seen through a round lens on plain paper, and ends in three worlds at once where you choose yours. One product, one unbroken scroll of about 26 screens.

## STACK
Three.js for the product, the letters and the worlds, GSAP for the opening, CSS sticky for the pinned words. Fonts: Mona Sans (variable width and weight) for everything, DM Mono for small technical text. No video.

## LOOK
- Night: near black #050608, cold grey fog, white text #F4F5F7. Paper: neutral grey, about #DADADC on screen, text #0C0D10, soft text #55575E. One accent, lime #B9F500, only for the rubber seal, the sticker and small labels.
- Headlines: weight 590, tracking -0.032em, line height 1.0, 4.7vw. World names: weight 640, width 92%, 16.6vw, tracking -0.045em. The weight in grams: weight 640, width 78%, 26vw. Body 15 px. Buttons are white, radius 7 px.
- The light line in the seam is the brightest thing on every dark screen: white core, warm orange glow into the liquid above and the metal below. Glow only on that line. Fine grain, a slight colour fringe during fast scroll.

## MODELS
- Sprayer, 110 x 25 x 12 mm, soft corners. A clear vial on top, a metal shell below, and between them a gap that follows one S curve: left end low, right end high. The top edge of the vial follows the same curve.
- Nine parts that really come apart: base, shell, frame, battery, circuit board, seal, light ring, nozzle with a steel riser, vial. The board has one large black chip with the logo, gold traces that fan out from it, a white connector and a red wire.
- Three finishes: Slate (bare aluminium, amber liquid), Petal (satin rose, pink liquid), Fern (matte olive, green liquid). The name runs up the front in black.
- Five thick stone letters with rounded edges and real rock relief, plus the slab they were cut from, already divided into about 18 broken pieces.
- Loose dark rocks, a low pile of stones, a bed of white and pink flowers, a mossy spire and a mossy bank.
- Three pictures of the SAME valley, cliffs left and right and fog in the middle: grey at night, rose at dusk with blossom, pale daylight with bright moss. Paint or generate the first one, then recolour it for the other two so the shapes line up when one burns into the next.

## OPENING (plays by itself, 4 seconds)
| Seconds | What happens |
|---|---|
| 0 to 1.0 | A dark slab fades in. Sparks run along the outline of each letter and leave glowing orange lines. A huge counter goes from 0 to 100 and travels from the left edge to the right |
| 1.0 to 2.1 | The leftover pieces crack loose, tumble and fall out of the screen. The letters stay |
| 1.75 to 2.8 | The letters grow until they span the whole width |
| 1.9 to 2.65 | The night valley and its fog fade in behind them |
| 1.95 to 3.55 | The sprayer rises from below, spinning once and slowing down, and stops in front of the middle letter |
| 2.05 to 3.35 | Loose rocks drift in from the sides and hang there. Then the header, headline and buttons appear |

## SCROLL FILM (positions in screens from the top)
| Screens | What happens |
|---|---|
| 0 to 1 | Letters sink and fade. The camera pushes into the fog. The sprayer drops to the bottom edge and grows |
| 1.1 to 2 | "It wakes when you lift it." The light line gets brighter. A round button sprays while you hold it |
| 2 to 2.8 | The valley goes dark. The sprayer tips over until it lies almost flat |
| 2.8 to 4.4 | It pulls apart along its length into nine pieces with even gaps. A thin line and a two-line label for each, alternating above and below |
| 4.4 to 6.7 | The camera flies along the parts to the circuit board until the board fills half the screen, then the traces light up |
| 7 to 8.2 | The camera backs away and everything slides together again |
| 9.8 | "Slate", very large on the left, sprayer upright on the right, valley back |
| 10.1 to 10.7 | The world burns. A ragged glowing edge spreads outward from the sprayer. Outside it is grey, inside it is rose. The sprayer changes finish at the same edge |
| 11.1 | "Petal". Petals fall, flowers stand along the bottom |
| 11.5 to 12.1 | It burns again, from rose to pale green |
| 12.5 | "Fern", now in black text |
| 13 to 15.4 | The sprayer leaves through the top. Paper. It comes back from below, leaning 37 degrees to the left, and passes slowly upward. A round lens sits on it and shows the inside. Three small labels light up as the lens reaches each part |
| 15.5 to 17.5 | Four round close-up photos of different sizes, scattered, each with a lime label and one sentence. They grow a little as they arrive |
| 17.6 | "58 g" fills the left half and counts up. A lime sticker leans over its corner. A small table in mono on the right |
| 18.3 | Fern again on the right, its vial lifted off. A card with three scents on the left |
| 19.3 to 20.6 | Paper turns to rose. "Yours." drops in letter by letter |
| 20.7 to 21.3 | Two glowing S-shaped lines sweep in from the sides and split the screen into three worlds, each with its own sprayer |
| 23 | A black panel with round corners slides over everything with six questions |
| 24 to 25 | The panel leaves. The stone letters fly back together in rose, the sprayer rises in front of them |

## COPY
Hero: Mist, kept in stone. Sadim One is a pocket perfume sprayer in one solid aluminium shell. No cap and no pump, only a line of light that wakes when you lift it. Buttons: Reserve yours, See inside.
Wake: It wakes when you lift it. There is no button to find. A sensor feels it leave the table, the seam lights up, and the pump is ready in 0.2 seconds. Button: Hold to spray. Counters: Mist 0.00 ml, Left 8.0 ml.
Parts: Nine parts. Nothing glued. Every piece unclips. When the battery gets old you change the battery, not the sprayer.
Chip: It knows when to stop. One chip counts every spray. Too close, too long or too many, and it closes the nozzle before the scent gets loud.
Slate: Bare aluminium, blasted until it shines like wet rock. Petal: Satin rose over a copper base. Fern: Deep olive, matte, with a pale steel foot. The quiet one.
Lens: See through it. Move across the sprayer. The lens shows what the shell hides. Labels: Mesh nozzle, Motion sensor, 350 mAh cell.
Weight: 58 g. About the same as an egg. Sticker: Battery inside. Keep it out of the bin.
Scents: Three scents. No sugar. Wet Stone (rain, iris, cold iron), Night Tea (smoked leaf, a little bergamot), Dry Cedar (wood, salt, warm paper). 4 or 8 ml, €15 or €24 for two vials.
Choose: Yours. Choose your stone. Each finish €89. Questions: Straight answers. End: One line of light. One breath.

## INTERACTION
- Hold the spray button (mouse, finger, or Space): mist leaves the top, the light flares, the two counters run. Let go and it stops.
- The finish switch at the bottom right scrolls to that world. The active one is highlighted.
- The lens follows the pointer along the sprayer. Without a pointer it moves by itself with the scroll.
- Picking a scent changes the liquid in the vial. Picking a size changes the price.
- Clicking one of the three worlds names the button: Reserve Fern, €89.
- Every Reserve button opens a side panel with the finish and scent already chosen, a name field, a total and a button that copies the reservation as text.
- The header hides while scrolling down, returns while scrolling up, and turns black on paper. Sound is off until its button is pressed.
- The pointer turns the sprayer a few degrees.

## PHONES
The sprayer stands upright when it comes apart, with labels left and right of it. Words go on top, sprayer below. The three worlds stay side by side as narrow strips. If WebGL is missing, show one still of the hero and keep every word, button and the reservation panel working.
