# DAYLOG: THE TRENCH COAT THAT UNPICKS ITSELF

Build a 3D scroll website for a clothes shop around one beige trench coat hanging in a dark studio with a warm beam behind it. The visitor approaches the lapels, circles the whole coat, watches it come apart into its cut panels, passes between them into the lining, then sees gold thread sew it together again. It should feel quiet, close and expensive. The journey ends where it began, with the coat ready to be put in the bag.

## THE BIG MOMENT
- After a still pause at 42-45%, the seams release and the coat separates into panels in the air (45-53%).
- The camera flies between the front panels into the coat (53-61%) and leaves past the back panel (61-68%).
- At 75-82% gold threads pull every piece home and the coat closes.

## STACK
- Three.js, one pinned full-screen canvas, film length 1200vh. GSAP ScrollTrigger with scrub 1. Lenis for smooth scrolling.
- Plain HTML text above the canvas, then normal HTML shop sections.
- Ban 1: no photo of the hero on a flat plane.
- Ban 2: no cut-out layers sliding over each other as the main effect.
- Ban 3: no zooming into a still image.
- Ban 4: no slideshow that turns each part of the picture into its own section.
- Limits: under 150 draw calls and 400,000 triangles, half of that on phones.

## HERO MODEL

Model file. 1 unit = 0.25 m. The vertical axis of the coat is x 0, z 0. The coat spans y 1.05 to 5.50 and stays within 1.35 units of its axis. Positions below are for the closed coat at rotation.y = 0, front towards +z, left and right as the viewer sees them.

| Part | Shape and size | Position | Material and colour |
|---|---|---|---|
| front_left, front_right | Curved panels, 1.1 wide, 3.85 high, 0.04 thick, double-breasted overlap, flared skirt | x -0.5 and 0.5, y 1.05 to 4.9, z 0.5 | Cotton gabardine #b48d65, roughness 0.82, metalness 0 |
| back | Curved panel, 1.9 wide, 4.05 high, centre vent 1.3 high | y 1.05 to 5.1, z -0.5 | Same gabardine |
| sleeve_left, sleeve_right | Hollow bent tubes, 0.7 wide, 3.0 long | x -1.0 and 1.0, y 2.0 to 5.0 | Same gabardine, open cuffs |
| collar | Raised collar with wide notched lapels, 1.2 wide, 0.8 high | y 4.7 to 5.5 | Same gabardine, edge stitching #9a7550 |
| belt | Flat band 0.24 high, front knot, two hanging ends 0.8 long | y 3.1 | Same gabardine, #a87f58 |
| epaulettes, cuff straps | Two shoulder tabs; two straps 0.16 high with small buckles | Shoulders y 5.0; cuffs y 2.25 | Gabardine; buckles #4a3526, roughness 0.4 |
| buttons | 6 discs, radius 0.07, two columns of three | Front panels, y 2.4 to 4.2 | Horn #3b2a1e, roughness 0.35 |
| storm_flap | Loose shoulder flap on the chest, 0.6 wide, 0.95 high, 0.03 thick, free lower edge | Viewer's left only, on front_left, x -0.95 to -0.35, y 3.55 to 4.5; moves with front_left | Same gabardine, edge stitching #9a7550 |
| pocket welts | Two slanted welts, 0.1 wide, 0.6 long  | On the front panels below the belt, x -0.65 and 0.65, y 2.3 to 2.9; move with their panel | Same gabardine, edge stitching #9a7550 |
| lining | Inner shell, offset 0.03 from each panel | Inside all panels | Satin #6d5036, roughness 0.45 |
| neck label | Box 0.3 x 0.1 x 0.01 | Inside back collar | #1a1512 |

Texture: a CC0 fine cotton twill set (colour, normal, roughness) from ambientCG or Poly Haven, tile size 0.5 units, tint #b48d65. Save the files in the project. Fallback: a 512 px procedural diagonal twill canvas used as colour and bump.

File path: assets/hero.glb, at most 60,000 triangles, with the part names above.

If you have a text- or image-to-3D tool, ask for: "A single empty beige trench coat with no person, hanger or background. Double-breasted knee-length gabardine, raised collar, wide notched lapels, one loose storm flap on the chest at the viewer's left, slanted welt pockets below the belt, shoulder tabs, long sleeves with buckled cuff straps, belt tied in a front knot with two hanging ends, dark horn buttons, slightly flared skirt with soft folds. Hollow, with visible lining, open neck and open cuffs, centre vent at the back. Clean quads, neutral lighting, no baked shadows."

Loading:
- Scale to a height of 4.45, centre on x and z, set the lowest point to y 1.05. Replace its materials with those above and discard imported lights.
- If the file is one mesh, split it once in Blender into the named parts, or assign triangles to parts by the boxes in the table. Close cut edges with a 0.04 thick rim and add the lining.

Stand-in until the file exists: build the same named parts in code. Panels are subdivided curved sheets with sine folds, sleeves are bent hollow tubes, the collar is an extruded bevelled shape, the belt is a flat ribbon on a curve. All animation addresses part names, so both versions behave the same.

## WORLD
- Round studio, radius 24, height 14, centred on the coat. Inner wall #141415, roughness 0.95, fine plaster normal map (CC0, 4 unit tile).
- Floor at y 0: dark satin stone #111112, roughness 0.38, CC0 honed stone set, 3 unit tile, with a faint blurred reflection of the coat at 12%.
- Behind the coat a wide diagonal beam runs from (7, 11, -6) to (-3, 0, -3), colour #b8935f fading to nothing.
- Brushed gold clothes rail: radius 0.05, x -11 to 11, z 0, colour #c9975a, metalness 1, roughness 0.3. It is parked at y 12 until 82%. The rail and the two coats hanging on it have visible = false from 0 to 82%, because the wide orbits at 24-42% and 68-75% would otherwise show their hems (about y 6.9) on the far side of the room. They fade in over 82-83% while the rail descends.
- Two lighter copies of the coat (18,000 triangles each) in grey #6b6c70 and black #1b1b1d wait on the rail at x -9 and 9. They are the other two colour swatches, hung as real garments.
- Nothing else stands in the room.

## LIVING WORLD

Story: still studio air begins to stir, a warm draught and a passing light loosen the coat, hold its pieces aloft, then settle as the thread closes it.

| What moves | When | How it is built | Numbers |
|---|---|---|---|
| Calm beam | 0-16% | Two crossed additive shader cones with noise | Opacity 0.22, noise drift 0.03 units/s |
| First draught | 16-42% | Shared uniform wind, bends vertices by height below the belt | Wind 0.1 to 0.35, hem moves up to 0.08 units to the left |
| Seams release | 45-53% | Parts move on curved paths, the draught and beam rise together | Wind 0.35 to 0.8, beam opacity 0.22 to 0.38, stagger 0.06 |
| Full strength | 53-75% | Parts hover; 24 gold tube threads draw between matching edges | Hover 0.05 units, thread radius 0.008, colour #e0a95f |
| Release | 75-100% | Threads shorten to seams, wind and beam fall | Wind to 0.08, beam opacity to 0.25 |
| Dust in the beam | Always | One instanced point cloud, lit only inside the beam | 900 grains, 0.04 units/s upward, sideways with wind |
| Coat sway | Always | Slow sine on the coat group | 0.02 rad, period 7 s |
| Belt ends | Always | Two-joint spring driven by wind | Up to 0.12 rad, period 3.1 s |
| Highlight sweep | Always | Narrow light panel crossing the environment | One pass every 11 s, 15% strength |

Phones: 300 grains, 10 threads, one beam cone, no floor reflection.
Reduced motion: no wind, sway or sweep; still dust.

## LIGHT
- Key: warm spotlight #ffe2bd at (-5, 9, 7), intensity ratio 1, soft shadow map 2048 (1024 on phones), penumbra 0.8.
- Fill: wide cool-neutral panel #aeb4bd from (6, 4, 7), ratio 0.18.
- Rim: warm strip #f0b873 from (5, 8, -6), ratio 0.7, drawing the right shoulder and sleeve.
- Environment: generated from three light panels, no downloaded photo. Soft contact shadow under the coat.
- Fog #0f0f10 from 14 to 34 units; on tall screens from 24 to 44 units, because the camera stands up to 20 units away and the coat must not fade. ACES tone mapping. Bloom only on threads and beam core, strength 0.25. Every hard edge has a 0.01 bevel.
- Change: first frame neutral-warm; key falls 25% by 42%; inside the coat a soft lamp #ffcf94 at (0, 4.6, -0.6) glows through the lining at 53-68%; from 82% the key returns to full.

## CAMERA AND MOTION TABLE

Orbit centre is always the axis x 0, z 0. Angle 0 is the front (+z), 90 is +x, 180 is the back. Position = (radius x sin angle, height, radius x cos angle).

Load, 2 s by itself: the coat is complete from the first painted frame. The light sweep crosses it once and the text rises 14 px line by line, 0.05 s apart.

| Scroll | Camera position and target | What the hero does | Weather and light | Text | Easing |
|---|---|---|---|---|---|
| 0-6% | (-1.1, 3.2, 9.2), target (-1.1, 3.2, 0), fov 30 | Complete, rotation.y -0.35, faces slightly to the viewer's left | Calm beam | First group | Still |
| 6-16% | To (-2.2, 4.3, 4.2), target (0, 4.4, 0.3), fov 32 | Lapels, collar and stitching fill the view | Key grazes the twill | Lapel label | power2.inOut |
| 16-24% | To (0.9, 3.0, 3.0), target (0, 3.1, 0.6), fov 32 | Belt knot moves in the first draught | Wind begins | Belt label | sine.inOut |
| 24-33% | Orbit 17 to 180 degrees, radius 3.1 to 9, height 3.0 to 3.6, target (0, 3.2, 0), fov 34 | Side, sleeve, then the full back | Rim traces the edge | Back label | power1.inOut |
| 33-42% | Orbit 180 to 360 degrees, radius 9 to 11, height 3.6 to 3.4, target (0, 3.4, 0), fov 36 | Turns to rotation.y 0 during 38-42% | Key falls 25% | None | sine.inOut |
| 42-45% | Hold (0, 3.4, 11), target (0, 3.4, 0), fov 36 | Hangs closed; only the slow sway and the belt ends move | Wind steady at 0.35, no gusts | Pause line | Still |
| 45-53% | Same hold | Comes apart to the positions below | Draught and beam rise | None | power3.inOut |
| 53-61% | Straight to (0, 3.3, 0.9), target (0, 3.3, -2.6), fov 44 | Front panels pass on both sides, back lining ahead | Lining lamp on | Inside label at 58% | power2.inOut |
| 61-68% | Straight to (4.0, 3.3, -3.6), target (0, 3.3, -0.5), fov 44 | Panel edges show cloth, lining and first threads | Full strength | None | sine.inOut |
| 68-75% | Orbit 132 to 325 degrees, radius 5.4 to 12, height 3.3 to 3.4, target (0, 3.4, 0), fov 36 | All parts hover, threads cross between them | Beam at 0.38 | None | power1.inOut |
| 75-82% | Hold (-6.88, 3.4, 9.83), same target, fov 36 | Threads shorten, parts return, buttons last | Wind drops | Sewn line at 80% | power3.inOut |
| 82-89% | Orbit 325 to 360 degrees, radius 12, height 3.4 to 5.0, target (0, 3.6, 0), fov 36 | Rail descends to y 6.2, a hanger fades in; grey and black coats slide in to x -3.2 and 3.2, still swinging | Key at full | None | power3.out |
| 89-94% | To (-1.1, 3.2, 9.2), target (-1.1, 3.2, 0), fov 30 | Other coats slide back to x -9 and 9 and dim; coat returns to rotation.y -0.35 | Calm | None | power2.inOut |
| 94-100% | Hold | Waits to be turned, coloured and bought | Calm warm beam | Buying group | Still |

Separated positions, moved from the closed state:
- front_left and front_right: centres x -2.4 and 2.4, z 2.6. Buttons sit 0.35 further forward.
- back: z -2.6.
- sleeves: centres x -3.4 and 3.4, z 0, with their straps and shoulder tabs.
- collar: up 1.0. Belt: an open ring at y 0.9.

The gap between the front panels is 3.7 units and stays open until the camera has left.

First frame points, as percent of a 16:10 frame:

| Point | x, y, z in the scene | Left % | Top % |
|---|---|---|---|
| Top of collar | 0.18, 5.50, -0.25 | 67 | 4.5 |
| Left shoulder end | -0.72, 4.98, -0.29 | 55 | 15 |
| Right shoulder end | 0.90, 4.98, 0.29 | 77 | 13 |
| Right cuff, lowest point | 0.98, 2.00, 0.45 | 77.5 | 75.5 |
| Hem, left end | -0.95, 1.05, -0.25 | 51 | 94 |
| Hem, right end | 0.95, 1.05, 0.30 | 76 | 93 |

Adjust the camera until all six points meet within 3 percent. On other wide screens keep the vertical framing.

Tall screens: for every row outside the hero, move the camera back along its line of sight, or widen the view to 60 degrees at most, until the whole hero fits in 92 percent of the width. Place text above or below it. First and last frames on phones: camera (0, 2.3, 14.5), target (0, 2.3, 0), fov 30, so the coat stands between about 9% and 66% of the height. During 42-53% and 68-89% every part, and all three coats, must be inside the frame; use fov 60 and never go beyond radius 20. Rows 6-24% and 53-68% may crop.

## LAYOUT

Fonts:
- Instrument Serif 400 for brand, headlines and price: narrow letters with strong thick-thin contrast.
- Inter 300, 400 and 500 for everything else: plain, open, light letters.

Colours: page #0f0f10, panels #1a1a1b, lines #343230, text #f3efe9, soft text #b9b4ad, gold #e0a95f, text on gold #1c150c.

1440x900:
- Transparent header, 72 px: menu icon and brand left, search pill from 24% to 46%, heart and bag at 90% to 96%. Keep 50% to 79% empty for the collar.
- First group at left 7%, from top 20%: label 16 px gold; headline 84 px, line height 1, two lines; description 17 px, 340 px wide; price 36 px gold.
- Scene labels: left 7%, vertically centred, 40 px serif, at most 230 px wide. On wide screens, ease in a view shift (camera.setViewOffset) at 6-10% that places the coat 14% of the width further right, and ease it out at 24-28%, so the lapels and belt knot stay clear of the labels. In the belt close-up the sleeve still reaches the left side, so put a soft dark gradient (#0f0f10, 70% to 0) behind the label, from the left edge to 30% of the width.
- Inside label: lower centre, 32 px serif on a soft dark gradient.
- Buying group: left 7%, from top 18%: headline 56 px, price, three swatches 28 px, size row with 44 px tiles, both buttons 56 px high. At the right edge two round 48 px buttons stand one above the other, right 4%, from top 70%: share (dark #1a1a1b, gold icon) and below it heart (gold #e0a95f, light icon). On phones they sit at the right edge just above the bottom panel.

390 px:
- Header 56 px, search becomes an icon. First group starts at 67% of the height, headline 40 px, description 14 px, price 24 px.
- Scene labels sit at bottom 8%, 28 px. The buying group is a bottom panel, with its main button always reachable.

Sections after the film:
1. Women: eight category pills in a wrapping row, Outerwear active with a gold outline.
2. You May Also Like: four cards with picture, name, price and heart; horizontal scrolling with an arrow on phones.
3. Spring Collection 2024: dark banner, large serif text left, cropped photo of a model in the trench coat right.
4. Service row with three line icons, then a footer with the brand.

Pictures (the shop's own photos, under these names):
- Categories, 48 px round: cat-new-in, cat-dresses, cat-tops, cat-outerwear, cat-pants, cat-shoes, cat-bags, cat-accessories.
- Cards, 180 px wide: wool-coat, blazer, sweater, skirt.
- Spring banner, right: spring-coat, a model in the trench coat, head to chest.
- product-panel: the coat from the front, for devices without WebGL.

Ask for these photos if they are missing. Never use stock photos.

## COPY

Header, always visible:
- Daylog
- Search for products...
- Bag count: 2

First group, 0-6%:
- New Arrival
- Beige / Trench Coat (two lines)
- Timeless and elegant trench coat with a flattering fit. Perfect for any season and occasion.
- $129.99

Scene labels:
- 6-16%: Wide lapels, clean edges.
- 16-24%: Tied at the waist.
- 24-33%: Made to be seen from every side.
- 42-45%: Now look inside.
- 58-61%: The side only you see.
- 80-82%: Sewn back together.

Buying group, 94-100%:
- Beige Trench Coat
- $129.99
- Size
- S, M, L, XL
- ADD TO BAG
- BUY NOW

Women section:
- Women
- New In, Dresses, Tops, Outerwear, Pants, Shoes, Bags, Accessories

Cards section:
- You May Also Like
- Wool Blend Coat, $158.99
- Oversized Blazer, $89.99
- Knit Sweater, $49.99
- Pleated Skirt, $59.99

Spring banner:
- Spring Collection 2024
- EXPLORE NOW

Service row:
- Free Shipping: On orders over $100
- Easy Returns: 30-day return policy
- Secure Payment: 100% protected

## INTERACTION
- In the first and last scenes, dragging turns the coat all the way round with momentum. It eases back to rotation.y -0.35 when scrolling resumes. Elsewhere the pointer turns it by up to 0.1 rad, smoothed at 0.1 per frame.
- Swatches: beige #b48d65, grey #6b6c70, black #1b1b1d. The cloth fades to the new colour in 0.6 s. Beige is selected at first and restored when the visitor scrolls back above 89%.
- Sizes: M is selected. Selected tile: gold with dark text.
- ADD TO BAG: the coat lifts 0.4 units, shrinks and flies to the bag icon in 0.62 s, the count jumps by one, and a fresh coat slides in along the rail in 1.5 s and settles with a swing.
- BUY NOW adds the coat and opens the bag drawer.
- Bag drawer: picture, name, colour, size, quantity, remove and total. It starts with Knit Sweater and Pleated Skirt so the count is 2. Save it on the device. "Copy order" copies the order as text; no payment is taken.
- The share button opens the device share sheet, or copies the page link where there is none.
- Hearts toggle and are remembered. Search filters the product names. Category pills scroll to the cards and filter them; an empty category says "Coming soon". EXPLORE NOW goes to the cards.
- All controls work by keyboard with a visible gold focus ring. Arrow keys turn the coat in the last scene, Escape closes the drawer.
- Phones: horizontal drag turns the coat, vertical drag always scrolls. Pixel ratio at most 1.5. Pause rendering when the canvas is off screen.
- Reduced motion: no pinned film. Show four still 3D views with short fades: front, back, separated parts, final buying view.
- Without WebGL: show all text, the buying controls, the shop sections and the product panel photo as a plain product image. The bag still works.
