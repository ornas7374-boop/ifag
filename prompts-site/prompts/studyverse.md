# STUDYVERSE: A STUDY ROOM YOU CAN STAND IN

Build a WebXR study room for Meta Quest that also works in a normal desktop browser. The user sits at a walnut desk. A PDF they choose lies open on the desk as a real book. Next to it is a ruled notebook to solve problems in with a pen, a Pomodoro timer on the right and a clock on the wall. The room can be swapped for an ocean balcony, a forest deck, a mountain summit or orbit above the Earth.

## STACK
TypeScript, Vite, Immersive Web SDK (@iwsdk/core 1.2, which brings Three.js as super-three r185, WebXR, an entity component system, UIKit panels and Havok physics), pdfjs-dist 4. HTTPS is required for VR.

## ARCHITECTURE
- src/scene-assets: room, furniture, props and tools as model functions. No logic.
- src/study/components.ts: state only (StudySession, Pomodoro, WallClock, StudyNotebook, Reader, TaskList).
- src/systems: one system per behaviour (clock, pomodoro, reader, draw, planner, places, desktop-look). No input code in the scene files.
- public/scenes: placement, lights, collision shapes and grab settings as data.
- public/ui: spatial panels.

## THE ROOM
Real scale in metres, seated eye height 1.2. Walnut desk 1.6 by 0.8, chair, a full bookshelf, brass lamp (#b48a4e, glow #ffd9a0), ceramic pot with a leafy plant, globe, whiteboard, wall clock with real hands. Wood floor, plaster walls and walnut top use CC0 PBR textures from Poly Haven. A tall window shows a photo of a green alpine valley placed several metres behind the glass, so it shifts correctly when the head moves. Sun #ffe6c2 at 2.6 through the window, fill 0.9, exposure 1.05.

## PLACES (switch from a bar on desktop, from a panel in VR)
| Place | Surroundings | Sun | Exposure |
|---|---|---|---|
| Study room | Valley window | #ffe6c2, 2.6 | 1.05 |
| Ocean balcony | 360 photo of a balcony over the sea | #fff2dc, 2.4 | 0.95 |
| Forest deck | 360 photo, treetops at dusk | #ffe4c4, 1.2 | 1.05 |
| Alpine summit | 360 photo, peaks and a lake | #fff4e2, 2.2 | 1.00 |
| Orbit | Milky Way, Earth with moving clouds, Moon | #fff8ee, 3.4 | 1.10 |
For the three outdoor photos, flatten the lower half of the photo sphere into a floor at the camera height of the photo (1.7 m), so the desk stands on the real ground. Use the same photo for image-based light. Change places with a 0.4 s fade.

## STUDY TOOLS
- Book: "Add a book (PDF)" opens a file picker. The PDF is drawn page by page onto a curved open book, two pages side by side, flat on the desk, with its title and page count. Turn pages with arrows or by touching a page edge. The file never leaves the device.
- Notebook: ruled paper drawn on a canvas texture. Write with mouse, trackpad or a pressure pen on desktop, and with a grabbed pen in VR (ink flows when the tip is within 8 mm of the paper). Black, blue and red ink, erase, new page.
- Pomodoro on the right: 25 and 5 minutes, start, pause, reset, large readable digits, a soft chime.
- Planner with five tasks to tick, a whiteboard with a marker, three sample documents on the shelf.

## INTERACTION
- VR: use real WebXR hand tracking. Pinch to grab, open the hand to let go, point and pinch or poke to press. Props have mass and fall. The globe scales with two hands. Controllers work too. Never fake hands with the mouse inside VR.
- Desktop: drag to look around, WASD or arrows to move, click to press, draw directly on the notebook.
- Panels are few, close to the desk, 0.6 to 1.0 m away, and at least 1.2 degrees of view per line of text. Nothing floats in front of the face.

## PERFORMANCE ON QUEST
72 fps: under 200 draw calls, under 300,000 triangles, 2K textures at most, one shadow-casting light, no post-processing, foveation on.

## TEST
Emulator first (IWER, Quest 3), then a real headset. State clearly what was only tested in the emulator. Check: grab and drop a book, write a line in the notebook, load a PDF and turn a page, run the timer, visit all five places, enter and leave VR twice.
