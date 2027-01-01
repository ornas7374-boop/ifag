# ZAMHAR: PUFFER JACKET SHOP

Build a dark online shop for technical puffer jackets around one live 3D jacket. The jacket hangs in the middle of the page, catches blue and orange light, turns towards the pointer, and stays with the visitor through the first sections. Further down, a pinned stack of fabric layers explains what is inside it.

## STACK
Three.js, GSAP ScrollTrigger, Lenis. Font: Kode Mono, weight 700, uppercase, letter spacing 0.055em, for everything.

## THE JACKET
Build it with a cloth simulation, not from a photo: cut front, back, sleeve and collar panels in Python (numpy), sew them, add quilting seams as tight lines, inflate each channel, let it relax on a body shape, then export positions and indices as int16 JSON. Oversized cut, high collar, two flap pockets, central zip, drawstrings at the hem. If you cannot run a simulation, use a CC0 puffer jacket model with the same features.
Material: glossy black nylon, physical material with roughness about 0.28, clearcoat 0.6, fine wrinkle normal map. Lights: one strong cobalt softbox from the left, a thin warm orange strip from the right edge, a weak white top light, nothing else. The black shell must read as deep blue with orange edges.

## LOOK
Background #121214, ink #f1f1f3, dim #a3a3ab, lines #58585f. The page ground is a woven grid: 3 px dark threads every 6 px in both directions over a soft grey glow (radius 420 px) that follows the pointer, so light seems to come through fabric. Behind the jacket stands an arch of pale, sharp thorns, drawn as branching SVG. The wordmark ZAMHAR is drawn in jagged strokes like scratched metal. Small text blocks have corner brackets, not boxes.

## PAGE
1. Bar: wordmark, Shop, Collections, Technology, About, "Cart [ 0 ]".
2. Hero, 100svh: jacket about 516 px wide at 54% / 44% of a 1440x900 screen. Left "Engineered for motion. Built to endure." Right "Designed for the unknown. Ready for anything." Under it "Weather-resistant. Thermal insulation. Oversized fit. Limited quantity." and an outlined "Shop now". Bottom corners: "EST.2026 Built on experience..." and "Worldwide shipping...".
3. "Details matter." The jacket grows to 700 px, slides to the left third and turns 0.66 rad. On the right, five cards with line icons: Weather-resistant shell, Thermal insulation, Reinforced construction, Functional storage, Oversized fit. Button "Explore the jacket".
4. "Collections." Four jackets in a row: Hazard puffer jacket $480 (acid yellow-green), Signal hooded jacket $395 (pink), Thermal bomber jacket $340 (orange), Tech shell jacket $520 (cobalt). Each picture is a render of the same model in another colour and light, on near black. Two tags and a one-line text. "View all jackets" adds three more.
5. "Technology engineered to endure", pinned for five steps. A stack of four floating square fabric sheets seen from above at an angle: woven shell with a glowing weave, ripstop, quilted padding, violet lining. A thin line runs from the active sheet to a call-out box.
6. "Need to know." The jacket returns on the left, cut off below the chest, and a list of five questions sits on the right.
7. Footer: big scratched wordmark, "Jackets for weather that has not made up its mind."

## MOTION TABLE
| Trigger | What happens |
|---|---|
| Load | Jacket fades in over 1.2 s, thorns grow from scale 0.92 over 1.6 s, corner texts rise 14 px |
| Always | Jacket sways by 0.10 rad on a slow sine and turns by up to 0.375 rad to the pointer, smoothed at 0.1 per frame. Highlights slide with it |
| Scroll 0 to 0.62 screens | Jacket goes from 516 to 700 px and moves down and left |
| Scroll 0.5 to 1.12 screens | Turns to 0.66 rad, the lower part is cut off at 72% by a fade |
| Cards | Rise 60 px, stagger 0.08, 0.9 s, power3.out. Hover turns the jacket picture through 12 frames |
| Fabric stack | Sheets spread from 35% to full spacing as the section arrives, bob by 0.6%, and move apart by 3.5% around the active one. The call-out title decodes letter by letter, the line redraws in 0.6 s |

## SHOP
Quick view dialog with sizes XS to XL, "Add to cart", a cart drawer with quantities and total, and "Copy order", which copies the order as text. Drag the hero jacket to spin it. Phones: jacket at 86% of the width, texts below it, cards in one column, lighter model.
