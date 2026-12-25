# MARSA: ONE WALK THROUGH A VILLA

Build a website for a small company that rents and sells private villas by the sea. The first part is one unbroken camera walk: over the front pool at dusk, through the front door, past lounge, fireplace, dining table and kitchen, down a hall with two bedrooms, and out to an infinity pool and the horizon. Scroll moves the camera. After it comes a calm, bright page with the villas and a tour form.

## STACK
Blender (Cycles) for the walk, rendered to about 240 WebP frames at 1600x1000, played on a 2D canvas. GSAP ScrollTrigger, Lenis (lerp 0.09). Font: Lexend at weight 300.

## THE HOUSE
One straight axis from the front pool to the sea, 75 m long. Two storeys in warm plaster with dark window frames, a 14 m pool on the axis, glass front doors. Inside: ceiling at 3 m, pale oak floor, full-height walnut wall on the left with a light strip under it, glass on the right with palms outside. Order along the axis: lounge with a low cream sofa and round coffee table, linear fireplace in a stone wall, light oak dining table with cream chairs, long kitchen island with stools, hall, first bedroom, second bedroom (timber platform beds beside the walkway), covered terrace, infinity pool, sea. Use CC0 materials, plants and furniture from Poly Haven.
Light: sun almost on the horizon behind the sea, warm lamps and strips inside, cool blue in the shade. AgX, medium high contrast, exposure 0.8 falling to 0.6 inside and back to 0.85 at the sea. Grade: gold in the lights, no grey blacks.

## CAMERA (metres along the axis, eye height, lens 24.75 mm on a 36 mm sensor)
| Clip time | Position | Height | Where |
|---|---|---|---|
| 22 | -10.5 | 1.45 | Front of the pool, whole house in view, horizon raised by lens shift 0.052 |
| 30 | -7.6 | 1.42 | Gliding over the water |
| 36 | -2.05 | 1.20 | At the doors, which stand open |
| 40 | 2.7 | 1.20 | Lounge |
| 46 | 11.0 | 1.45 | Fireplace |
| 52 | 19.8 | 1.45 | Dining |
| 59 | 30 | 1.45 | Kitchen |
| 65 | 35.8 | 1.45 | Hall |
| 73 | 43.5 | 1.45 | First bedroom |
| 79 | 49.7 | 1.45 | Second bedroom |
| 87 | 58.3 | 1.45 | Terrace |
| 95 | 65.3 | 1.45 | Edge of the pool, sun on the sea |
Interpolate with a monotone cubic. Space the frames evenly by distance, not by time. The camera never turns, it only drifts sideways by up to 0.22 m.

## PLAYBACK
Load the first frame at once, then every 16th, 8th, 4th and so on, so a fast scroll always has a picture. While moving, blend the two nearest frames, which reads as motion blur. When scrolling stops, settle on one sharp frame.

## PAGE
Paper #f5f1ea, ink #23272b, night #1d2730, line #d9d2c6, radius 8 px. Headings light, tracking -0.012em.
1. Walk, 100svh sticky inside a tall section. Left, fixed: "Marsa Private Villas", "Stay Where the Day Ends in Water", two sentences, "View villas" and "Book a tour". The copy stays in place for the whole walk, white over the moving picture. Bottom right shows the room name and swaps with a small vertical roll: Front pool, Lounge, Fireside, Dining, Kitchen, Hall, First bedroom, Second bedroom, Terrace, Horizon.
2. "For people who pack light and stay long." in very large type. Words go from 16% to 100% opacity as you scroll.
3. One wide photo of a villa by day, with 3.4% parallax.
4. "Our Villas": four rows, each with a large photo and a small fact table: Villa Nakhl (4 bedrooms, 520 m2, 14 m pool), Villa Dhow (2, 260, 9 m), Villa Safa (3, 340, 11 m), Villa Qamar (2, 210, 12 m infinity edge).
5. Visit: "Come at five. The light does the rest." with a day picker and "Book a tour".
6. Dark footer with "Walk again".

## INTERACTION
- The top bar hides when scrolling down, returns when scrolling up, and changes colour over paper.
- The tour dialog asks for villa, day, name and contact, checks them, copies the request, and ends on "See you at sunset".
- Reduced motion: one still per room, no smooth scroll.
- Phones: frames are cropped to the centre, copy moves to the bottom.
