# SPARE TIME: A WATCH THAT SHOWS YOU WHAT IS WRONG WITH IT

Build a one-page site for a watch repair shop around one live 3D object: a skeleton watch movement seen from a low angle. The visitor points at a fault, the watch acts it out and the price appears. Scrolling takes the watch apart into seven named groups. Then it closes again beside a short repair note written as a sentence.

## STACK
Three.js for the watch, GSAP for the opening and for moving between sections. Fonts: Noto Serif Display for the name, headlines and faults, Instrument Sans (slightly condensed, 500 to 700) for the rest. No stock photos, no video.

## LOOK
- Almost black #050507. White #F4F4F6, soft grey #A3A4AB. One accent, ember #FFA564, for prices, underlines and the thin label lines.
- The name fills the full width in thin, very high contrast capitals, letters about 16vw, spread to both edges, polished like metal: light in the middle, darker toward the edges. The watch overlaps its lower half, so the letters stand BEHIND the watch.
- Everything else is small and quiet at the lower left. No boxes, no cards, no rounded corners larger than 2 px.
- Light: one long softbox above, a cold strip behind, a warm glow from below, real shadows, soft glow on the brightest metal only, fine grain.

## MODEL
One movement, about 24 separate parts, every one on its own pivot:
- main plate with a fine honeycomb pattern and holes, crown on the right
- three-quarter bridge and barrel bridge with broad polished stripes
- mainspring barrel, two winding wheels with circular graining, wheel train in gold
- balance wheel in gold with a blue hairspring and its own bridge, escape wheel, pallet fork
- dial as a thin ring with twelve marks, hour, minute and seconds hands
- blue screws and red jewels
Teeth, screws and spokes are real geometry. Bake soft contact shadows into the vertices twice, for closed and for open, and blend between them.
The balance beats five times a second, the seconds hand moves with it, and the hands show the visitor's real time.

## OPENING (plays by itself, 3 seconds)
| Seconds | What happens |
|---|---|
| 0 to 1.0 | Black. One long seconds hand turns once and draws a thin white circle, seen at an angle, as an ellipse. The circle is also the loading bar |
| 1.0 to 1.9 | The watch appears from its centre outward, as if light spreads through it, with one bright flash. The name lights up behind it |
| 1.1 to 2.9 | The camera pushes in until the watch fills the right two thirds. The drawn circle fades |
| 2.0 to 3.3 | The words at the lower left slide up line by line |

## FAULTS (pointing at a line, or a first tap on a phone)
The chosen line turns bold, the other four dim, a small lamp moves to the part, a thin line connects them, and the price slides in.
| Line | Price and part | What the watch does |
|---|---|---|
| It won't start | €85, Mainspring, 6 days | The balance swings slower and slower and stops |
| It gains time | €45, Hairspring, while you wait | The hands run nine times too fast |
| It went swimming | €120, Strip, dry, oil, 2 weeks | The watch rocks slowly as if it floats, the light turns cooler |
| The crystal cracked | €60, Crystal, 3 days | A glass dome appears over the dial with cracks in it |
| It was my father's | €290, All 128 parts, 3 weeks | The lamp travels around the whole movement while it turns |
Clicking a line goes to the repair note with that fault already chosen.

## SCROLL FILM (the first part is 5.6 screens tall, one pinned screen)
| Share of the way | What happens |
|---|---|
| 0 to 20% | The words slide away. The watch starts to turn |
| 27 to 40% | The hands lift off first. The name slides up and leaves, a small logo takes its place |
| 40 to 68% | The watch turns until it is seen almost from the side, about 70 degrees, and moves back |
| 55 to 100% | The groups separate along one axis, from the upper left to the lower right: hands, dial ring, balance, wheel train, escapement, barrel, main plate |
| 62 to 97% | Seven labels arrive one after the other along the bottom, each with a thin ember line up to its part |
| Next section | The parts close again and the watch comes to rest on the right, dimmer, beside the note |

## COPY
Small line: We mend watches. A few are still waiting for an owner. Headline: What's the trouble? Under the list: It is 14:05:22. So is ours.
Labels: Hands, All most people ever see. Dial, Twelve marks and a clear view. Balance, The pulse. Five beats a second. Wheel train, Slows the spring down to hours. Escapement, Where the tick comes from. Barrel, Two days of push, coiled up. Main plate, Everything is screwed to this.
Note: Leave it with us. Hello, I'm [your name]. About my watch: [fault]. I'll drop it off on [day].
Under the note: Mainspring, €85. Back on your wrist by Wednesday 6 January. Button: Copy my note.
Footer: Open Tuesday to Saturday, ten till six. Quotes are free. If we can't mend it, you don't pay.

## INTERACTION
- Three links at the top right: What's wrong, Inside, Bring it in. The current one has an ember underline.
- Dragging sideways turns the watch. It swings back slowly when released. Moving the pointer tilts it slightly.
- Pointing at a label lights its group and dims the rest.
- The note is a real form inside a sentence: an underlined name field and two underlined menus. The day menu lists the next eight open days. The price and the ready date follow every change. The button copies the whole note as text, or asks for the name first.

## PHONES
Name in two lines, watch in the upper half, faults as five rows of 44 px with the price at the right end. A first tap plays the fault, a second tap opens the note. The parts separate downward, with labels left and right. In the note the watch sits above the form. If WebGL is missing, show one still of the watch and keep the faults, prices and note working.
