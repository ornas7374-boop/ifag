# NIGHTLOT: A USED CAR LOT YOU FLY INTO AT DUSK

Build a site for a used car lot that opens with a scroll film. The camera flies in from above the road, walks round three cars, sits in their cabins, and leaves you with four tools that really work: a vault that picks a car for you, a drag race, a payment estimate and a visit request.

## STACK
Blender for the film frames, drawn on one canvas and driven by scroll. GSAP ScrollTrigger and Lenis. Fonts: Montserrat 700 for headlines, Hanken Grotesk for text, Geist Mono for small labels and numbers. If you cannot render frames, build the same scene live in Three.js with the same camera path and say so.

## LOOK
- Dusk: orange horizon, deep blue sky, wet asphalt, warm light from the showroom windows. Page colour #020409, text white, soft text #B7C0CF, one accent blue #6FB2EA for buttons, labels and the winner.
- Headlines tight, tracking -0.025em, line height 1.04. Buttons are full pills. Cards: dark glass at 84% black, radius 14, in the lower right corner, or lower left when you sit in a car.
- No logos of real brands anywhere: not on cars, plates, wheels or signs. Use models whose licence allows it, and credit their makers in the footer.

## SCENE
A low white showroom with the lit name on its wall, a forecourt, tall lamps, about 200 parked cars in rows, dark trees behind, a road with light trails in front. Three hero cars: a boxy blue off-roader, a long low white SUV with a light bar at the back, a deep blue saloon. Three cabins: burgundy leather, black leather with red foot light, white leather with a screen and two red buttons on the wheel.

## MOTION TABLE (9.5 seconds of film on about 10.5 screens of scroll)
| Time | What happens |
|---|---|
| 0 to 1.5 | From high above the road the camera sinks over the rows toward the showroom |
| 1.5 | Clean cut to eye level |
| 1.5 to 3.7 | A slow half circle round the blue off-roader, from its front to its side |
| 3.7 and 3.93 | The view burns out to cream light for a blink, and you are inside: first the front, then the back seats in burgundy |
| 3.9 to 5.1 | The camera drifts across the rear seats |
| 5.13 | Burn-out. The white car, front three-quarter |
| 5.1 to 6.9 | Half circle round it to the red light bar at the back |
| 6.88 to 7.3 | Burn-out, a short look over its steering wheel |
| 7.32 to 8.5 | Burn-out, the blue saloon, front to rear |
| 8.55 to 9.5 | Burn-out, its driver's seat, a slow push toward the wheel. The last frame holds |
The burn-out is a screen-blended cream flash (#FFFDF2 in the middle, #B7AC8C at the edge), 0.26 seconds wide. Frames on either side of a cut never blend. When scrolling stops, settle on a real frame so the picture is sharp.

## COPY
Hero: Open till ten, every night. The lot is open. Scroll to fly in. Two hundred cars out there. These are the ones we would drive home tonight. Button: Watch the walk-round.
Arrival: You made it. Welcome to the lot. Real prices on the windscreen. Keep scrolling to walk the row.
Cards: 2021 Harrat 63, The one everybody turns around for, $104,500. 2024 Marfa Long, Burgundy leather. Quiet money, $95,900. 2023 Sarab RS, A supercar that does the school run, $78,400. 2022 Nafud GT, A boardroom with a V8 in front of it, $71,900. Each with price, miles, 0 to 60 and a button: See it tonight.
Seats: 591 hp. 3.7s to 60. Black leather, a thick wheel and red light down in the footwells. / 617 hp. 3.1s to 60. White leather, two red buttons on the wheel and blue light in the doors. Pick a button and hold on.
Tools: Set the combination. We'll pull the car. / Pick two. Settle it. / What it really costs a month. / Still on the lot.

## TOOLS
- Vault: three dials for budget, body and mood, each with arrows. Every click turns the lock 38 degrees. "Open the vault" spins it 540 degrees in 0.75 s, then two steel doors slide apart in 0.8 s and show the best match with picture, price and miles. Say whether it is an exact or the closest match.
- Race: two menus, three amber lamps 0.28 s apart, then green. Both cars cross the screen on a power curve built from their own 0 to 60 and quarter-mile times, at 2.6 times real speed, with a running clock. The winner's card turns blue: Nafud GT wins by 0.7s.
- Payment: car, down payment 0 to 60%, 36 to 72 months, rate 2.9 to 18%. The monthly figure counts to its new value. State that it is an estimate.
- Visit: car, tonight, tomorrow or weekend, name, phone. The request is copied as text, never sent.
- "Watch the walk-round" plays the film in 24 seconds. Any touch, wheel or key hands the scroll back.

## PHONES
Keep the frames full height and crop sideways. Give every shot its own horizontal focus point and glide between them, so the car always stays in view. Cards span the width at the bottom.
