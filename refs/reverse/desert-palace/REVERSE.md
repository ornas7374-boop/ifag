# Desert palace scroll landing — reverse engineering

Source: screen recording `66b66c66-ScreenRecording_12-21-2026_00-36-10_1.mp4` (15.8 s, 1284x2778, phone).
It shows a template gallery opening a "palace at dusk" landing page: one long camera move cut into 240 frames,
scrubbed by scroll, with five chapters of copy that switch sides so the architecture is never covered.
Original brand for our build: **Saanjh Mahal** (saanjh = dusk). New copy, not the reference's.
Key frames from the video: `keyframes.jpg`.

## Timeline (0.5 s steps)

| Time | What happens |
|---|---|
| 0.0–0.5 | Gallery list, a pink ice-cream card on top, the palace card below it |
| 0.5–1.0 | Tap the palace card, detail sheet slides up |
| 1.0–2.5 | Sheet: "LANDING PAGE" tag, preview still black (frames loading), title, description, tags |
| 2.5–3.5 | Frames ready. Chapter I: aerial of the palace at dusk, mountains, fields, long pool. Headline bottom-left |
| 4.0–4.5 | Chapter II: camera drops into the courtyard toward the great wooden gate. Headline moves to the right |
| 5.0–5.5 | Chapter III: water court at eye level, turquoise pool, lanterns along the edge, arches beyond. Headline left |
| 6.0–6.5 | Chapter IV: the colonnade, scalloped arches, hanging lanterns, glimpse of fields through the middle arch. Headline right |
| 7.0–7.5 | Chapter V: arches go to silhouette, dawn sun low behind the central arch. Headline left |
| 7.5–8.0 | Camera passes through the arch: the sun blooms, frame washes to warm haze over flat fields |
| 8.5–12.5 | Scroll back up: the same frames play in reverse V → I, copy fades back side to side |
| 12.5–13.5 | Sheet closes, back to the gallery |
| 13.5–15.0 | Gallery scroll (other cards) |
| 15.0–15.8 | Recording ends (control centre) |

## Fixed UI over the frames
- Nav: `THE PALACE · THE GATE` left, `— SAANJH MAHAL —` centred with hairlines, `THE COURT` + `RESERVE` pill right. Tiny tracked caps.
- Right edge: chapter rail, roman numerals I–V stacked, the active one brighter, a thin vertical line under them.
- Per chapter: eyebrow in tracked caps (`CHAPTER II · THE GATE`), a light serif headline on two lines (Cormorant style), one small body line under it.
- Copy alternates left / right each chapter, always on the side with empty sky or shadow.
- Heavy dark vignette, warm amber grade, no other UI.

## Copy (ours)
| Ch | Eyebrow | Headline |
|---|---|---|
| I | THAR EDGE · RAJASTHAN | Gold is kept here after dark. |
| II | CHAPTER II · THE GATE | One door, carved for a century. |
| III | CHAPTER III · THE WATER COURT | Still water, slow evenings. |
| IV | CHAPTER IV · THE COLONNADE | Forty arches, one horizon. |
| V | CHAPTER V · THE TERRACE | Wait here for the first light. |

## Images (one camera path, same palace, same light)
Shared style: photoreal cinematic still, Rajasthan sandstone palace, warm amber lantern light, deep brown shadows,
blue-hour turning to dawn, anamorphic 35 mm look, soft film grain, no people, no text, no logos, 16:9.

1. **Aerial** — high drone view of the whole palace: three-storey sandstone wings, lit arched windows, a long narrow pool down the centre, mango trees, a domed chhatri on the right, fields and low mountains behind, dusk sky. Empty dark area bottom-left.
2. **Approach to the gate** — camera lower, over the courtyard trees, heading to a huge carved teak double door in a tall arch, lanterns on both sides, pool reflection in front. Empty area right.
3. **Water court** — eye level beside a turquoise pool, brass lanterns along its edge, a fire bowl in the middle, three scalloped arches behind with cushioned seating, plants in terracotta pots. Darker pool corner bottom-left.
4. **Colonnade** — inside a long hall of scalloped arches and slim columns, brass lanterns hanging from the ceiling, low divans, fields and the first pale light seen through the middle arch. Shadow area right.
5. **Arch silhouette** — the three arches now almost black against a pale dawn sky, the sun just above flat fields behind the central arch, lanterns still glowing. Dark lower-left.
6. **Sunrise through** — camera past the arches: only the edges of the arch frame the image, the sun blooms soft and large over misty fields, warm haze washes most of the frame.

## Merged prompt (one image, grid)

```
Create ONE image: a clean contact sheet of 6 cinematic film stills in a grid, 2 columns x 3 rows, each cell exactly 16:9, thin 8 px black gutters, no labels, no text, no logos, no people anywhere. Overall image ratio 5:4, highest resolution.

The 6 stills are keyframes of ONE continuous drone camera move through the SAME Rajasthan sandstone palace, from dusk into dawn, so the architecture, stone colour, lanterns and grade must match exactly from cell to cell. Read the grid left to right, top to bottom.

Style for every cell: photoreal, cinematic, warm amber lantern light, deep brown shadows, anamorphic 35 mm lens, soft film grain, gentle vignette, rich but quiet colour (honey sandstone, turquoise water, dusty orange sky), sharp architectural detail.

1) Aerial wide: high drone view of the whole palace at dusk, three-storey honey sandstone wings with glowing arched windows, a long narrow pool down the central courtyard, mango trees, a small domed chhatri on the right, flat fields and low hazy mountains behind. Leave the bottom-left quarter calm and dark.
2) Lower, flying over the courtyard trees toward a huge carved teak double door inside a tall pointed arch, brass lanterns on both sides, the pool reflecting the warm light in front. Leave the right third calm and dark.
3) Eye level beside a turquoise pool, brass lanterns lining its edge, a low fire bowl in the middle of the water, three scalloped arches behind it with cushioned seating and potted plants. Leave the bottom-left calm and dark.
4) Inside a long colonnade of scalloped arches on slim carved columns, brass lanterns hanging from the ceiling, low divans, flat fields and the first pale dawn seen through the central arch. Leave the right third in shadow.
5) The same three arches almost in silhouette against a pale dawn sky, the sun just rising above flat fields behind the central arch, lanterns still glowing faintly. Keep the lower-left dark.
6) The camera has passed through the central arch: only the dark edges of the arch frame the picture, a large soft sun blooms over misty flat fields, warm haze fills most of the frame.

Keep the same palace, same time progression, same lens and the same colour grade across all six cells so they read as frames from one shot.
```

Tip: if the grid comes back small, generate each still on its own with the matching numbered paragraph plus the style paragraph.
