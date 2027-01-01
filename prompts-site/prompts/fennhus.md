# FENNHUS: ONE HOUSE, BUILT AS YOU SCROLL

Build a website for a custom home builder whose first screen is a film of one house going up. A glowing blueprint on a desk turns into a wooded lot, the drawing sinks into the ground, and the house rises out of it: foundation, frame, wrap, roof, stone, garden, lit porch. The camera never cuts. Scroll drives every second of it. Under the film come a floor plan, the building stages and a request form.

## STACK
One HTML page, GSAP ScrollTrigger, Lenis. The film is a sequence of about 156 rendered pictures (1440 x 900, webp) drawn on one full-screen canvas. Fonts: Newsreader 500 with a real italic for headlines, Hanken Grotesk for text, Geist Mono 500 for labels, buttons and the ruler.

## LOOK
- Night ink #0A0E15, gold #F4C653, blueprint blue #12305F, drawing lines #A9C6F2, paper #E8EAE8, text on paper #1A1F27.
- The film: warm late sun from the front left, golden pine timber, white board and batten, slate roof, red-brown earth, tall green trees behind, a pale sky that turns peach toward the end.
- Headlines are calm: weight 500, line height 1.02, tracking -0.028em, about 66 px on a 1440 px screen. One word of the first headline is gold italic.
- Captions sit at the lower left over a soft dark pool. Buttons are pills, 44 px high, 12 px mono capitals. No cards, no glass.

## THE HOUSE (model it once, render it at every stage from the same camera)
- Two-storey farmhouse: a main block with two front gables and a porch across its whole width, a lower wing on the right with one large gable, a single garage set back at the far right. About 26 m wide.
- Parts are separate so each can arrive on its own: slab, ground floor walls, first floor joists, upper walls, roof trusses, sheathing panels, house wrap strips, roof felt, shingles in rows, windows, siding in rows, porch posts with curved braces, stone base, garage door, front door, lanterns, steps, path, beds, lawn, shrubs.
- The lot: churned earth with loose planks, grass at the edge, a real forest behind.
- The drawing: render the finished house as white-blue outlines with a soft glow on black, and lay it over a dark walnut desk with a curling blueprint sheet, a pencil and a cup.
- Render in Blender Cycles. If you have no renderer, build the same parts in Three.js and drive them with the same table.

## MOTION TABLE (seconds of film, 16.8 in total, over about 11 screens of scroll)
| Time | What happens |
|---|---|
| 0 to 0.12 | The glowing drawing hangs over the desk. Headline and one gold button |
| 0.12 to 1.0 | The desk fades into the wooded lot. The drawing stays exactly where it was, now standing on the earth |
| 1.0 to 2.0 | Hold. The house is a ghost of light in the forest |
| 2.0 to 3.45 | The drawing drops straight down into the ground, cut off cleanly at ground level. The slab is left behind |
| 3.9 to 5.0 | Ground floor walls stand up one after another from left to right, then the porch frame and upper joists |
| 5.0 to 6.3 | Upper walls, then roof trusses land in quick order, the large gable of the wing first |
| 6.6 to 7.3 | Wall panels fly in from the left and right edges and click onto the frame |
| 7.2 to 7.8 | Roof panels drop in from above the frame, turning as they fall |
| 8.4 to 9.4 | White wrap rolls round the walls from the bottom up |
| 9.6 to 10.6 | Slate shingles run up the roof in rows, windows appear one by one |
| 10.8 to 12.2 | White siding climbs the gables, the temporary props become timber posts |
| 12.2 to 13.3 | Front door, garage door, wrap disappears under siding, a pale path pours across the earth |
| 13.3 to 14.2 | Stone climbs the base, lawn and planting beds spread, shrubs pop up |
| 14.2 to 14.6 | Window lights come on, warm amber. The sky turns peach |
| 14.6 to 16.6 | The camera glides forward and down to the porch, straight at the double front door, and stops between two posts |
| 16.55 | Closing line fades in over the steps |

Every caption fades up as its stage starts and leaves before the next: stage number in gold mono, name in the serif, one sentence.

Between two pictures, cross-fade them while the scroll moves (it reads as motion blur) and settle on one sharp picture when it stops.

## COPY
Label: Custom homes, built on your land. Headline: Built from the *blueprint* up. Text: Every home starts as lines on paper. Scroll to watch this one come to life. Button: Watch the build.
Stage 01 Foundation: Poured, cured and squared before a single stud goes up. Stage 02 Framing: Every wall, joist and truss exactly where the plan says it goes. Stage 03 Dried in: Sheathed, wrapped and sealed before the weather gets a vote. Stage 04 Exterior: Slate-grey shingles, board and batten, and stone laid by hand. Stage 05 Home: 3,060 sq ft. Three bedrooms. Exactly how you pictured it. End: Welcome home. Link: Step inside.

## BELOW THE FILM
1. The drawing you just watched: a full-width blueprint blue band with a faint grid. The real floor plan of the house as thin lines, with dimensions. Two tabs, ground floor and upper floor. Picking a room fills it gold and shows its size in metres and square feet. The lines draw themselves the first time.
2. Forty weeks, five walkthroughs: on paper, five ruled rows with stage name, weeks, one sentence and a picture from the film. Clicking a row scrolls back to that moment.
3. Bring a sketch, or just an address: the finished porch at dusk, full width, with one gold button.
4. Footer in one line.

## INTERACTION
- Watch the build plays the film by scrolling the page for 22 seconds. Any wheel, touch or key hands the scroll back at once.
- A measuring ruler runs along the bottom of the film with six marks: Plan, Found., Frame, Dry-in, Ext., Home. A gold bar fills it. A counter at the top right reads 00 / 06 to 06 / 06.
- The header hides on the way down below the film and returns on the way up. It turns dark on paper.
- Start your build opens a dialog: land or no land, bedrooms 2 to 5, a size slider from 1,600 to 6,000 sq ft, name and contact, and a button that copies the request as text. Never say it was sent.
- Load the first picture at once, then every eighth picture, then the rest, so the film can be scrolled early.

## PHONES
Portrait: the picture is wider than the screen, so pan along it to follow the work (left at 3.3 s, right at 4.6 s, centre at 6.3 s, right at 7.6 s, centre on the door at 16.6 s). Put the captions under the house on dark ink. Turn the floor plan a quarter so that it fills the width.
