# QUMASH: PICTURES THAT MOVE LIKE CLOTH

Build a one-screen Arabic gallery where every picture is printed on a real piece of cloth. The cloths hang from small clips over a wet floor, swing when the line moves, answer the pointer, can be pulled by hand and take a gust of wind. Visitors can hang their own pictures and save a five-second film. lang="ar", right to left.

## STACK
Three.js with your own small cloth solver in JavaScript, no physics library. GSAP for the camera and the text. Font: Alexandria, 400 for text, 700 for titles, 800 for the name.

## LOOK
- A bright, quiet, foggy room: pale blue-grey #DFE7E6, dark green-black text #14272B, soft text #3A5257. No frames, no cards, no shadows on the interface. The only strong colours are the pictures.
- The room takes a pale tint of the picture in the middle, for example #E3CFC4, #DDC9CB, #BFCBDC, #C9DCDF.
- The floor is a wet mirror: a blurred reflection of the cloths that fades with distance, with very fine ripples.
- Fabric: visible weave up close, light shining slightly through it, a plain pale back side.
- Title large at the lower right with one short line under it, two arrows in the centre, actions at the lower left, the name upper right, the button "حط صورتك" upper left.

## CLOTH
- A grid of about 34 threads on the long side, points joined to their neighbours, stiff along the threads, softer diagonally, weak over two threads. 120 steps per second, 7 passes each. Gravity 9.8, very little damping.
- Clips every 24 cm. The cloth is a touch wider than the space between them, so the top edge sags between clips.
- Wind comes in patches that travel across the cloth, never the same push everywhere. The cloth's own movement through the air slows it down.
- On fast jumps carry the cloth along with the line, so it swings about 40 degrees and never flies up to the rail.

## MOTION TABLE
| Moment | What happens |
|---|---|
| Opening | The cloths slide in from the sides and settle |
| Rest | A slow breeze, every cloth a little different |
| Next picture | The line moves with a soft stop. Cloths lag behind, swing past and settle. The text fades out upward in 0.16 s, the new one rises in 0.5 s, the room tint follows |
| Pointer over a cloth | It presses a soft dent into the fabric and drags it along |
| "قرّبها" | 1.2 s: the camera moves in until the picture fills the height, the neighbours slide away |
| Pulling | Grab any point of the cloth. It stretches to your finger, up to 42 cm, and springs back when released |
| "هبّة هوا" | A gust: 0.35 s to full strength, 2.2 s to fade, from a different side every time |
| "رجّعها" | 1 s back to the line |

## COPY (Arabic)
Buttons: حط صورتك، هبّة هوا، قرّبها، رجّعها، نزّلها فيديو، شيلها. Hint: اسحب يمين ويسار، ومرّر على القماش. In the near view: اسحب القماش من أي مكان. Messages: انطبعت صورتك على القماش. نصوّر 5 ثواني.
Every picture has a title of one to three words and one line, for example: بيت الشعر، السراج مولّع والمجلس جاهز.

## INTERACTION
- Drag, wheel, arrow keys, the two arrows, or a click on a neighbour.
- Own pictures: button, drag and drop, or paste. Up to eight at once, scaled to 1200 px, printed on cloth in their own proportions, the room tint taken from the picture. Kept only in the browser. If the storage is full, say so. Own pictures can be removed.
- Film: records the canvas for five seconds with one gust in the middle and saves it as MP4, or WebM where MP4 is not possible.
- If the device is slow, lower the resolution first.

## PICTURES
Eight pictures that belong together, in different proportions: some portrait, some square, some wide. Use your own, or ask me for them. Never fill the line with random stock.

## PHONES
One cloth in the middle with the edges of its neighbours visible. Title above the buttons, buttons in one row. Reduced motion: no wind and no swinging, the cloths hang still in natural folds. Without WebGL: a plain gallery of the pictures with their titles.
