# DOLAB: A CLOTHES SHOP THAT IS ONE RAIL

Build a one-screen Arabic clothes shop. A chrome rail runs across the window with 24 real 3D garments on hangers. Drag it, the garment in the middle turns to face you, take it down, turn it, choose colour and size, and it flies into the bag. No product grid. lang="ar", right to left.

## STACK
Three.js, GSAP. Garments cut and hung with a cloth simulation (Blender) so the folds are real, saved as plain meshes. Fonts: Rakkas for the brand and the giant word, IBM Plex Sans Arabic for everything else.

## LOOK
- A dark wardrobe. Behind the clothes stands ONE giant word, the short name of the garment in the middle, 44vw, in a slightly lighter tone of the room colour.
- The room takes a new colour with every garment and changes over one second. When a garment is open the room gets lighter.
- Text #F7F1E6, soft text #CDC3B4, yellow #FFCF5C for the main button. The opened garment hangs left of the middle, its text stands on the right, straight on the coloured room, no card.
- One warm key light from the upper left with soft shadows on the floor, one cool rim light from behind. Fabrics look different from each other: denim twill, knit, plain weave, jersey, heavy wool with a fur lining.

| Garment | Room | Colours | Price |
|---|---|---|---|
| فروة برّ | #5E2A18 | camel, olive, navy | 890 |
| ثوب ياقة واقفة | #1F4B57 | white, sky, sand | 320 |
| بشت بزري ذهبي | #6D4310 | black, brown, beige | 1450 |
| سويتر بنقشة سدو | #8C3521 | navy, olive, burgundy | 280 |
| جاكيت جينز | #99461C | indigo, black, ice | 340 |
| تيشيرت الطعس | #17523F | white, grey, mustard | 120 |
| بنطلون قطن | #2C4763 | sand, black, olive | 210 |
| شماغ قطن | #571720 | red, black, brown | 150 |

## MOTION TABLE
| Moment | What happens |
|---|---|
| Loading | "نعلّق الملابس" with a thin line that fills |
| Opening | The garments slide in along the rail one after the other, 0.035 s apart, 1.5 s each, still swinging when they stop |
| Dragging | Garments hang 19 cm apart and are seen from the side. The one that reaches the middle turns 90 degrees to face you and its neighbours make room. Every garment swings from its hook with the speed of the rail. Letting go keeps the momentum and snaps to a garment |
| New garment in the middle | The giant word leaves upward in 0.35 s, the new one rises in 0.8 s, the room changes colour |
| Pointer over the rail | It pushes the garments it passes |
| Taking one down | 1.15 s: the others slide apart and dim, the camera moves in, the garment turns once and stops. The text comes in line by line, 0.05 s apart |
| Changing colour | The fabric fades to the new colour in 0.6 s |
| Adding to the bag | The garment lifts 10 cm, then shrinks and flies to the bag button in 0.62 s. The number on the bag jumps. If that colour hangs on the rail, only its empty hanger stays |

## COPY (Arabic)
Sections: الكل، شتوي، رسمي، يومي. Hint: اسحب العلّاقة يمين ويسار. Buttons: طلّع القطعة، رجّعها للعلّاقة، حطها في السلة، انسخ الطلب. Example lines: صوف ثقيل ومبطنة فرو صناعي. تدفيك من أول الليل لين الفجر. / نسيج خفيف ينسدل، وزري ذهبي عريض على الصدر. Under the size: ما أعرف مقاسي.

## INTERACTION
- Drag, mouse wheel, arrow keys, the two arrows, or the coloured strip at the bottom that shows all 24 garments as small colour ticks.
- Section buttons filter the rail. The garments that do not belong slide off.
- Open garment: drag or arrow keys turn it all the way round, Escape puts it back.
- Sizes: S to XXL, 54 to 62 for the thobe and bisht, 55 to 59 for the shemagh. "ما أعرف مقاسي" takes height and weight and suggests one, clearly as a suggestion.
- Adding without a size shakes the size row and says: اختر المقاس أول.
- The bag lists each garment with its picture, colour, size and quantity, a total in SAR, name and city, and copies the order as text. Nothing is sent. The bag is remembered on the device.

## PHONES
The rail stays, about three garments are visible. The opened garment takes the upper 44% of the screen, the text scrolls below it with the button always reachable. Without 3D, show the 24 garments as pictures in a simple grid with the same panel and bag.
