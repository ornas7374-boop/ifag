# HARA: ONE COFFEE CUP THAT TRAVELS THROUGH THE WHOLE PAGE

Build a one-page scroll website for a neighbourhood coffee house called Hara. A single 3D cup of coffee stands in front of a giant name. As the visitor scrolls, the same cup leaves the hero, tips forward to show its latte art, crosses a day in four colours, changes its coffee with the menu, turns to glass over a sentence, and lands on its saucer in the footer. The cup never cuts and never reloads: it is one object on one path. The feeling is warm, confident and friendly.

## STACK
- Three.js on one fixed, transparent, full-screen canvas that sits above the page text and below the header, with pointer-events none. The cup passes in front of the words.
- Lenis (lerp 0.1) for smooth scrolling, GSAP for the entrance and the cursor. Normal HTML sections, CSS sticky for the pinned ones.
- Antialias on, ACES tone mapping, no post-processing. Cup position follows the scroll with a soft lag: exponential smoothing, rate 7 per second.

## LOOK
- Colours: page #121010, text #fff1e2, soft text #b9aba0, accent #f2995a, sun #f7aa4b, lines #3b322d. Hero and footer carry one wide radial glow, #45291f to #121010, behind the cup.
- Display: Archivo at width 125 and weight 800, capitals, tracking -0.025em, line height 0.97. One or two words in every headline switch to Instrument Serif italic, lower case, 1.1em, in the accent colour.
- Small text: Instrument Serif 19 px. Labels: Space Mono Bold 11 px, capitals, tracking 0.06em.
- The name is a drawn mark, not a font: H, R and two upright triangles in place of the letter A, stroke 16.5 percent of the height, 391 x 100 units.
- Custom cursor on mouse devices: 44 px ring with a dot, difference blending, grows 1.7 times over links. A 3 px white scroll thumb at the right edge.

## THE CUP
One unit is the rim radius. Lathe profile, 128 segments.

| Part | Shape | Material |
|---|---|---|
| Body | Rim radius 1 at y 1.5, belly 0.935 at 0.78, foot 0.455 at 0.11, wall about 0.055, rounded lip | Porcelain #fdeee2, roughness 0.24, clearcoat 0.5 |
| Foot | Ring radius 0.47, y 0 to 0.11 | Unglazed red #b5351c, roughness 0.55 |
| Handle | Tube radius 0.088 on a curve from (0.93, 1.26) out to x 1.455 and back to (0.84, 0.50), slightly flattened | Same porcelain |
| Coffee | Disc at y 1.385, radius 0.94 | Roughness 0.34, latte art drawn on a 1024 px canvas |
| Name mark | Curved patch on the wall, y 0.60 to 1.14, 104 degrees wide, a quarter turn from the handle | Ink #120c0a |
| Saucer | Lathe, radius 1.575, hidden until the footer | Same porcelain |

- Light: warm key #fff0e0 from upper left with a soft shadow, weak fill from the right, an orange light #ff7a3a from below and in front so the belly glows, and a small environment made from three light cards.
- Steam: three soft noise strands in a shader, always upright, rising from the coffee, thinner on light backgrounds.
- Latte art, all drawn in code: nested heart, leaf, dot, foam with cocoa edge, crema, golden Saudi coffee, ice. Changing it swirls the old one into the new one from the centre out in 0.8 s.
- Glass: one value from 0 to 1 in the same material. Draw the sentence of section 6 on a canvas from its real positions on the page, sample it in the cup shader, bend it by the surface normal, split it slightly by colour at the edges, and invert it: pale grey glass, dark letters. Coffee, mark and steam fade out with it.

## THE PATH
Centre of the cup as percent of the screen, width as percent of the screen width, tilt toward the viewer in degrees, turn in degrees (it only ever grows).

| Where | x, y | Width | Tilt | Turn | Note |
|---|---|---|---|---|---|
| Hero | 51, 53 | 35 | 17 | 0 | Mark to the front left, handle right |
| Leaving the hero | 66, 48 | 36 | 34 | 205 | One full turn on the way |
| Manifesto | 78, 46 | 37 | 53 | 368 | Almost a top view, the heart is readable |
| Word band | 57, 47 | 36 | 33 | 540 | Crosses in front of the moving words |
| Day, start to end | 26, 54 | 36 | 20 | 716 to 1078 | Exactly one turn across the four panels |
| Menu | 80, 53 | 37 | 18 | 1306 | |
| Sentence, entering | 101, 45 | 40 | 9 | 1448 | Leans 18 degrees, still porcelain |
| Sentence, middle | 77 to 45, 46 to 52 | 36 | 14 | 1610 to 1715 | Full glass |
| Sentence, leaving | 17, 53 | 33 | 14 | 1800 | Porcelain again |
| Visit | 80, 50 | 35 | 20 | 2160 | Leans 8 degrees |
| Footer | 51, 42 | 31 | 19 | 2520 | The saucer grows from nothing under it and the cup lands |

On short, wide screens limit the width to 1.85 times the screen height divided by the screen width. Always add a 0.6 percent float with a 5.2 s period and up to 5 degrees of turn toward the pointer.

## SECTIONS
1. Hero, one screen. Giant mark across the full width behind the cup, tagline bottom left, label bottom right, a row of three labels under the header.
2. Manifesto. A large paragraph on the left 56 percent. Each word goes from 16 to 100 percent opacity as it rises through the screen.
3. Word band. Coffee names in 10 vw type move sideways with the scroll, serif italic and capitals in turn, stars between them.
4. Day, 520vh, pinned. Four panels slide sideways. Background and text colour blend between #4a2c25, #f4ecdf (dark text), #dd4526 and #0e1226. Each panel has a giant outlined hour at the lower left, text from the middle, and a shared line at the bottom that fills: 07h, 13h, 18h, 22h. The header turns dark on the light panel.
5. Menu. Three tabs, list with note and price. Picking a drink changes the coffee in the cup. A round text badge turns slowly at the lower right.
6. Sentence, 300vh, pinned and centred, 11.6 vw. The cup crosses it as glass from right to left.
7. Visit. Headline, a round orange sun whose eyes follow the pointer and which greets by the local hour when pressed, then address, hours and follow in three columns.
8. Footer, one screen. Short goodbye top left, links right, the giant mark along the bottom with the cup on its saucer in front of it.

Headlines in 5, 6 and 7 rise line by line from a mask, 1 s, 0.09 s apart, once.

## COPY
- Header: Hara mark, "Riyadh" with a live clock and blinking dot, Manifesto, Day, Menu, Visit (outlined pill)
- Hero: Coffee you remember. People you know. / Your corner in the heart of the hara
- Manifesto: Hara is not an address. Hara is a feeling. A place where morning starts slow, where they know how you take your coffee and every table has its story.
- Under it: Come alone, leave with company. Your order is on its way before you sit down, and there is always one more chair at the table. That is just how it goes here.
- Band: Flat white, freddo, Latte, macchiato
- 07, First espresso: The city is still waking up and the first cup is already on the bar. Short, strong and exactly the way you like it.
- 13, A break in the sun: Terrace, light and a cold glass next to the cup. Half an hour that belongs to nobody but you.
- 18, After work: Friends arrive one by one and the tables move closer. The best talks begin with "just one quick coffee".
- 22, Hara at night: Low light, music a little louder. The day closes in the place where it began.
- Menu: What are you having today? Hot: Espresso 12, Macchiato 14, Cappuccino 18, Flat white 19, Latte 20, Saudi coffee 16. Iced: Freddo 18, Iced latte 21, Cold brew 20, Iced mocha 23. With coffee: Date cake 17, Almond croissant 15, Cardamom bun 14. Prices in SAR, sample menu.
- Sentence: No one is a stranger. / Whether you drop in for a minute or stay until closing, there is always a seat for you at our table.
- Visit: Come over for coffee. Sample street, Riyadh. Sun to Wed 07:00 - 23:00, Thu and Fri 08:00 - 01:00, Saturday 08:00 - 23:00.
- Footer: See you at Hara.

Keep name, city, prices, hours and links in one settings file. A link that is still empty shows "This link is added before launch".

## PHONES AND FALLBACKS
- Screens taller than wide: the cup lives in the upper 45 percent, 50 to 62 percent of the width, and the words sit below it. Manifesto and menu become pinned so the cup and the text stay together. The sentence still gets the glass pass.
- If a frame takes longer than 30 ms for a while, lower the canvas resolution by 20 percent, never below 0.65.
- Reduced motion: the four hours stack as four full screens in their own colours, no smoothing, no float, no steam movement. The cup moves only with the scroll.
- Without WebGL the page stays complete without the cup.
