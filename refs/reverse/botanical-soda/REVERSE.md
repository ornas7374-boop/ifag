# Reverse engineering — botanical sparkling soda 3D site (screen recording, 39 s, 1280x592)

Source: owner's screen recording `ScreenRecording_12-20-2026_18-23-56_1.mp4`.
Ignore in the clip: the "3D WEBSITE" pill and the big round X (recording overlay), and the iOS control centre at 38.5 s.
Brand: the clip shows a real brand's wordmark. Our build uses an original name: **tendril** (replace everywhere if the owner picks another).

## Timeline (0.5 s steps)

| Time | What happens |
|---|---|
| 0.0 – 0.5 | Full-screen green liquid, slow bubbles, surface line rising out of frame (transition into Cucumber) |
| 0.5 – 1.0 | Cucumber page revealed: pale mint bg, giant faded word "Cucumber" behind, water plane at 75% height, cucumber slices floating |
| 1.0 – 1.5 | Can drops in from top right, rotating ~25 deg, motion blur |
| 1.5 – 2.0 | Can hits water: burst of green droplet particles, splash ring |
| 2.0 – 3.0 | Can bobs and settles tilted ~15 deg, reflection in water, kcal gauge needle swings |
| 3.0 – 3.5 | "Your fridge" drawer slides in from right (~40% width), page behind blurs and dims |
| 3.5 – 7.0 | User clicks cans (rhubarb, passion, indigo, cucumber) into a kraft "Mix a 12-pack" crate, cells fill one by one |
| 7.5 – 8.0 | Mixed 12-pack added as cart line, fridge shelf fills with cans |
| 8.0 – 10.0 | Fridge shows 24 cans on 2 lit shelves; scroll to summary, Total €53.60 |
| 10.0 – 12.5 | Checkout → "Cheers." screen: 3 cans fanned, bubbles rising, order no., "Back to the drink" |
| 13.0 – 14.0 | Rhubarb page (blush pink, wine-red water, rhubarb pieces + grapefruit slice floating) |
| 14.5 – 15.0 | Transition: orange liquid floods the screen with black seed particles (passionfruit pulp) |
| 15.0 – 15.5 | Cream fill drains, Passionfruit page appears (cream + mustard) |
| 16.0 – 18.0 | Passion can drops, splash, settles; passionfruit halves + lime leaves float |
| 18.5 – 19.5 | Indigo water rises from bottom with a wavy surface and bubbles, covers screen |
| 19.5 – 22.0 | Butterfly pea page (lavender, indigo water), can splash with blue petal droplets |
| 22.5 – 23.5 | Green water rises → back to Cucumber (loop) |
| 24.0 – 32.0 | Cucumber splash again, then the same cart flow |
| 32.0 – 36.0 | Totals → Cheers. |
| 36.0 – 37.5 | Rhubarb page, then orange seed transition |

## Fixed UI on every flavour page
- Top bar: wordmark left; "Flavours", "Stockists", pill "Sound off", "Bag 0" right.
- Left: small mono eyebrow "SPARKLING BOTANICAL SODA", serif title (heavy, e.g. Recoleta/Cooper-style) + italic subtitle "& elderflower".
- Glass spec card: BOTANICALS / SUGAR / PER CAN 330 ml / BATCH No. / FIZZ.
- Right: big "7 kcal", semicircle CO2 gauge "FLAT — WILD", "3.2 vol", hint "Shake the can in the air, then".
- Bottom centre: 4 small cans as flavour switcher.
- Giant flavour word behind the can, low opacity, reflected in the water.

| Flavour | Bg | Water | Title | kcal | Batch | Fizz | CO2 |
|---|---|---|---|---|---|---|---|
| Cucumber & elderflower | #E6EFEA | #2F6B4F | Cucumber | 7 | 404 | Crisp | 3.2 |
| Rhubarb & pink peppercorn | #F1DDE3 | #8E3354 | Rhubarb | 21 | 112 | Lively | 3.4 |
| Passionfruit & lime leaf | #F3EBD3 | #C99A2E | Passion | 26 | 207 | Round | 3.0 |
| Butterfly pea & lemon | #E3E3F3 | #3B3BC4 | Indigo | 9 | 318 | Electric | 3.8 |

## Images to generate (one prompt each)

### 1–4. Label wraps (flat, for the 3D can texture)
Unwrapped can label, 2.2:1, flat, no can shape, no perspective. Vintage botanical engraving + watercolour illustration inside an oval frame on the front panel, wordmark "tendril" in chunky rounded serif under the illustration, small text "SPARKLING BOTANICAL SODA · 330 ML", subtle embossed paper texture, a small barcode and nutrition block on the back panel (right third). Edges must tile seamlessly.
1. Cucumber — mint green base, illustration of cucumber slices, elderflower sprigs and mint leaves.
2. Rhubarb — raspberry pink base, rhubarb stalks, pink grapefruit half, pink peppercorns.
3. Passionfruit — warm amber/cream base, halved passionfruit with seeds, kaffir lime leaves.
4. Butterfly pea — royal indigo base, butterfly pea flowers, lemon wedge, lemon verbena.

### 5–8. Can product shots (for cart, fridge, cheers)
Same four labels on a 330 ml slim aluminium can, brushed silver top, condensation droplets, front view, centred, pure white background, soft studio light, sharp, 1:2 vertical.

### 9–12. Floating ingredient props (cut-outs)
Pure white background, top-down, sharp, separated pieces (for background removal):
9. Cucumber: 6 thin cucumber slices, 3 elderflower sprigs, 2 mint leaves.
10. Rhubarb: 4 short rhubarb chunks, 2 pink grapefruit slices, a pinch of pink peppercorns, 2 leaves.
11. Passionfruit: 3 passionfruit halves, 4 kaffir lime leaves, 2 lime slices.
12. Butterfly pea: 6 butterfly pea flowers, 3 lemon slices, 3 blue petals.

### 13. Kraft 12-pack crate
Top-down, empty 6x2 kraft cardboard can tray, rounded cells, white background.

### 14. Can back
Cucumber can rotated to its back panel: barcode + nutrition block, white background.
