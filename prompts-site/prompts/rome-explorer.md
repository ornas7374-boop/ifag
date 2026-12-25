# ROME EXPLORER: GLASS CARDS IN A ROOM AT DUSK

Build a one-screen landmark browser that feels like a spatial headset interface. Tall photo cards of Rome float in a dim living room at sunset. The front card is flat and sharp, the others turn away behind it on both sides like a fan. Glass bars hold the controls. The page never scrolls: the visitor turns the fan, opens a photo to full screen, and saves favourites.

## STACK
Plain ES modules and CSS 3D transforms on real DOM cards. No canvas, no 3D library. One requestAnimationFrame loop writes every transform. Font: Inter variable.

## LOOK
Warm and dark. Page #0f0c0a, text #f5f1ea, secondary text #d6cfc4, quiet dots #a89f93, one accent #f6c27a used only for hover, focus and saved hearts. Glass is rgba(74,64,56,.46) with a 24 px blur, 140% saturation, shadow 0 30px 60px rgba(0,0,0,.45) and a 1 px gradient rim that is brightest at the upper left (white 72%), dips to 25% and returns at the lower right (56%). Card radius 28 px. Titles weight 500, 25 to 36 px. Body 14 to 15.5 px. Line icons 1.5 px thick.

## ASSETS
- Room: a dark living room at dusk with shelves on the left, two warm table lamps, the arms of sofas and a low table in the middle. Wide, softly out of focus, no people.
- Seven landmark photos, each about 1600 px tall for full screen plus a card crop: Colosseum, Pantheon, Spanish Steps, Castel Sant'Angelo, Piazza Navona, St. Peter's Basilica, Trevi Fountain. Give all of them the same light: orange sky low on the horizon, blue above, warm lamps on stone. Use openly licensed photos and show photographer and licence in the full-screen view.
- A small round thumbnail of Rome for the lower pill.

## LAYOUT at 1440x900
- Top glass bar, centred, 66% of the width (760 to 950 px), 56 px high, top 66 px. Left: grid, back, forward. Middle: a dark search field with "Rome Explorer" and a small lock. Right: plus, share, copy. Round 44 px buttons.
- Side glass pill at left 28 px, 54 by 150 px: saved links, favourites, profile.
- Front card centred, about 420 by 585 px, top 150 px. On it: an "Expand" chip at top centre, a three-dot button at top right, and over a dark fade at the bottom the name with "1 / 7", a two-line text, the address and the coordinates.
- Side cards show only the name and the street at their lower edge.
- Below the card a glass pill, 430 by 88 px: previous, thumbnail, "Rome / Eternal City / Timeless Beauty", heart, next. Under it one dot per card; the current dot is an 18 px bar with an orange glow.
- Under 720 px of height everything tightens so the card still fits. Under 1000 px of width the side pill joins the bar row. On a 390 px phone the front card is 340 px wide and the neighbours peek in at both edges.

## CAROUSEL GEOMETRY
Perspective is 3.33 card widths. Read this table with a monotone cubic by distance from the front. Offsets are in card widths, mirrored on the left.
| Distance | x | z | Turn | Scale | Opacity | Shade | Drop |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 deg | 1.00 | 1 | 0 | 0 |
| 1 | 0.533 | -0.286 | 28 deg | 0.80 | 1 | 0.04 | 0.062 |
| 2 | 1.00 | -0.60 | 40 deg | 0.745 | 1 | 0.08 | 0.075 |
| 3 | 1.06 | -1.10 | 48 deg | 0.64 | 0 | 0.50 | 0.08 |

Side cards turn inward, towards the front one. Inside each card the photo is 130% wide and slides 11.5% against the turn, which gives depth.

## MOTION TABLE
| Time | What happens |
|---|---|
| 0 to 400 ms | The room fades in from black |
| 200 to 700 ms | The top bar drops 20 px into place and fades in |
| 400 to 1000 ms | The front card appears, growing from 92% to 100% |
| 600 to 1200 ms | The side cards slide out from behind it and open like a fan |
| 900 to 1300 ms | Side pill, lower pill and dots rise 16 px and fade in |
| Turning a card, 500 ms | All cards move together along the table. Easing cubic-bezier(.22,.8,.24,1). The long text fades out in the first half, the short caption fades in after the middle |
| Always | The fan floats up and down 4 px every 8 s |
| Pointer move | The fan tilts up to 3 degrees and follows at 7% per frame. The room shifts a few px the other way |
| Expand, 480 ms | The photo opens from the exact outline of the card to the full screen with a clip-path inset. Closing takes 360 ms and returns to the card |

## COPY
Colosseum: "An iconic symbol of Rome and architectural marvel of the ancient world. Built in 80 AD, it once hosted gladiator battles and grand spectacles." Piazza del Colosseo, 1, 00184 Roma RM, Italy. 41.8902 N, 12.4922 E.
Pantheon: "A Roman temple finished around 126 AD and in use ever since. Daylight enters through one round opening at the top of its concrete dome."
Spanish Steps: "A wide baroque stairway from the 1720s. It climbs from the square to the twin towers of the Trinità dei Monti church."
Write the other four in the same plain, factual tone, each with its real address and coordinates.

## INTERACTION
- Turn with drag, arrow keys, the two arrows, the dots, or a click on a side card. The ring has no end.
- Back and forward follow the visitor's own history and are dimmed when there is none.
- The search field finds a landmark by name or nickname. The microphone uses the browser's speech recognition and says so when it is missing.
- The heart saves to localStorage. The side heart shows favourites only. The grid button lists all seven. The three dots open the map link, copy the coordinates, or share.
- Escape closes any panel and returns focus to the button that opened it.
