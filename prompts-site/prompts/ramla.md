# RAMLA: A SMALL DESERT YOU DRIVE THROUGH

Build a one-screen Arabic site for desert camping trips where the page IS a small 3D world. The visitor drives a jeep between six stops, watches each one do something, picks a time of day and collects stops into a trip request. No scrolling page: the canvas fills the window and a thin interface sits on top. lang="ar", right to left.

## STACK
Three.js with bloom, GSAP, sound made in Web Audio. Fonts: Lalezar for the name and headlines, Readex Pro for text. All models original and simple, with slightly too large, toy-like proportions.

## LOOK
- Sand in pink and orange with fine wind ripples drawn in the shader, soft dunes around a flat middle, warm fires, glowing sand edges at night.
- Interface: dark plum panels (#150D1C at 72%), text sand #FFE9C9, orange #FF8A3D for the main button, teal #1D8A86 for "add". Stop cards are light cream with a rust headline. Radius 10 to 14.
- Three times of day that blend in 2.2 seconds:
| Time | Sky top | Middle | Horizon | Mood |
|---|---|---|---|---|
| Asr | #3F7FA6 | #A9C6C0 | #F6D9B4 | bright, long soft shadows |
| Maghrib (start) | #1F2350 | #8D3F6B | #FF9A55 | low sun, fires lit |
| Night | #050817 | #101C3D | #2F3D66 | stars, blue moonlight, fires strongest |

## WORLD (about 90 m across)
A blue jeep with luggage on the roof and working headlights at the centre. Around it: a black goat-hair tent, furnished and lit; a coffee circle with a giant brass dallah over a fire; a palm oasis with water; camels standing and lying down; a high dune for sandboarding; a telescope. Plus rocks, dry bushes, a rock arch, ten barrels stacked to be knocked over, small lamp posts, a wooden sign at every stop.

## MOTION TABLE
| Moment | What happens |
|---|---|
| Loading | Black. A ring of golden light draws itself around the jeep as the files arrive |
| Ready | The ring opens to 9.5 m in 1.9 s. Inside it the desert exists, outside it is night sky. Headline on the right |
| Start pressed | The ring grows to the edge of the world in 5.2 s. Bushes, lamps and stops pop up as it passes them. The headline slides out in 0.45 s |
| Driving | Camera 33 m behind and above, 30 degrees down, always from the same side, leading a little in the driving direction. Dust behind the wheels, tyre tracks stay in the sand, headlights glow |
| Choosing a stop | The jeep finds its own way there. Touch the controls and you drive again |
| Arriving | The camera swings down to the stop in about 1.5 s and the card slides in |
| Pour a cup | The dallah tips 22 degrees, a thin stream falls into the cup, 3.6 s |
| Slide the dune | A rider goes down the dune on a board in curves, the camera beside him, 3.9 s |
| Look up | Night falls, the camera tilts to the sky and seven stars are joined by lines, one every 0.28 s |
| Hitting barrels | They fall with real weight. A counter says how many are down, a button stacks them again |

## COPY (Arabic)
Headline: الكشتة تبدأ من وراء المقود. Text: سق الجيب بين ست محطات في البر، وقف عند اللي يعجبك، وضيفه لكشتتك. Button: شغّل الجيب.
Stops with one line and a price: بيت الشعر 650 for the group, جلسة القهوة 45, واحة النخل 80, جولة الإبل 120, تزلج الرمل 95, رصد النجوم 110, each per person. Example lines: دلة على الجمر، وتمر سكري، وسوالف ما تخلص. / تلسكوب، وسما ما فيها ولا لمبة، وواحد يعرف كل نجمة باسمها.
Each card: three short facts, price, "ضيفه لكشتتي" and, where there is one, its action: صب فنجال, انزل الطعس, ارفع راسك.

## INTERACTION
- Arrows or WASD to drive, Shift for speed. On touch screens a round stick in the lower corner. Drag turns the camera, the wheel zooms.
- A dock at the bottom lists the six stops, marks the current one and the ones already seen.
- Near a stop a button appears: وقف عند …
- "كشتتي" opens a panel: chosen stops, date, number of people from 1 to 40, name, running total, and a button that copies the request as text. Nothing is sent. The trip is remembered on the device.
- Sound off at first: engine, wind, fire, barrels.
- If the device is slow, lower the resolution first, then switch off the bloom.

## PHONES
Cards become a sheet at the bottom and the camera moves the stop into the upper half. The dock scrolls sideways. If 3D is not available, keep the six cards, the panel and the request working.
