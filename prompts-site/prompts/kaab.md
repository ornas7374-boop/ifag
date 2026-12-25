# KAAB: ONE PAIR OF BASKETBALL SOCKS

Build a scroll film that sells one pair of basketball socks. A player's legs stand on a lit wooden court with the headline passing behind them. The sock dissolves into grains and gathers again under a spotlight. The page then moves sideways through a step on the court and four detail cards, stripes of cloth open onto a close shot at an arena, and a long name shrinks into two stitched initials.

## STACK
Blender (Cycles) for the legs, shoes and court, exported as WebP frames. Three.js for the live sock. GSAP ScrollTrigger, Lenis. Fonts: Anton for headlines, Inter for text, Silkscreen for tiny scoreboard labels, Caveat Brush for player quotes.

## LOOK
Ink #0a070d, bone #f4efe8, ember #ff7f55, dim #8d8689. Warm amber court light from behind, dust in the air. Headlines uppercase Anton, line height 1.0, tight. A scoreboard box in the lower right holds a 24-second shot clock that runs down with scroll, the chapter name and a play button.

## ASSETS TO RENDER
- Hero sequence: camera at floor level, two legs in off-white crew socks and off-white high-top sneakers, heel lifting slowly. Render the legs a second time with a transparent background, so the headline can sit between legs and court.
- Step sequence: one bare sock foot pushing off, dark background, warm light.
- Four macro renders: raised yarn under the ball of the foot, thick loops at the heel, ribs at the ankle, open knit at the toe.
- Arena shot: low side view of one leg, orange floor, blurred crowd, plus the leg as its own layer.
- Tileable knit: colour and normal map.

## LIVE SOCK
A tube of 260 by 144 points, wrinkled at the ankle, knit normal map, matte (roughness 0.92), a double chevron mark on the side. Fibre colour and mark colour are uniforms. Warm key light, amber rim, 28 degree lens. 8,000 particles sampled on its surface.

## MOTION TABLE (tenths of a second of film; scroll in screens)
| Film | Scroll | What happens |
|---|---|---|
| 0 to 8 | 0 to 0.12 | "HARDWOOD GRADE SOCKS" fills letter by letter from grey to bone behind the legs, "MADE FOR THE LAST QUARTER" in ember under it |
| 8 to 19 | 0.12 to 1.2 | Hero slides up, the heel lifts. The small sock in the corner grows and breaks into grains |
| 16 to 24 | 0.9 to 2.1 | Grains fly free, then gather into the sock in the middle of a spotlight |
| 20 to 33 | 1.4 to 3.9 | Photo cards circle the sock in depth in front of the words "With you every possession" |
| 31 to 39 | 3.5 to 4.9 | The next section wipes up from below |
| 36 to 66 | 4.5 to 7.6 | Sideways trip: "ONE PAIR OF SOCKS. FOUR QUARTERS OF HARD WORK." and the foot pushing off, frame by frame |
| 52 to 98 | 6.4 to 10.8 | Four cards: Root Grip, Soft Landing, Ankle Hold, Dry Toe, then "NOW AVAILABLE IN YOUR TEAM COLOURS." |
| 98 to 112 | 10.8 to 12.2 | 14 horizontal strips of dark cloth slide apart, every second one the other way |
| 105 to 134 | 11.5 to 14.8 | Arena shot, slow push of 8.5%. "STITCHED." drops in letter by letter. A long player name on the right shrinks to two initials that are sewn stitch by stitch onto the sock |
| 132 to 146 | 14.6 to 16.2 | A dark court drawn in chalk lines, two players' pictures with handwritten quotes |
| 146 to 150 | 16.2 to 16.7 | Bone colour floods up like liquid, "COURT READY." |

## THEN
- "PICK A COLOUR. SIZE THE SQUAD.": the live sock on bone, drag to turn it. Colours: Home white #f4f1ea, Ember #e2572b, Night #1d1a24, Palm #1f6b4a, Sea #2b4f9e. Number of pairs from 1, starting at 24, with a live estimate.
- "BEAT THE BUZZER.": name, team, number of players, and a button that copies the brief.
- Quotes are marked "Sample quote" until real ones exist.

## INTERACTION
- Name field: type any name and watch it being sewn as initials.
- The spotlight sock turns with the pointer. Small crosshair cursor over the hero.
- The play button runs the whole film by itself; any scroll stops it.
- Court sounds are generated and off by default.
- Phones: legs are cropped to one shoe, headlines stay above it, the sideways trip is shorter.
