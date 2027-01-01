# TALLA: FOUR PROPERTY EXPLORERS IN ONE SITE

Build a property site with four interactive projects behind one slim top bar (TALLA, Nawras Tower, Rimal, Mawj House, Nahr Park, and "Play the tour"). Each one is a different way of choosing a home on a photoreal picture of a building or a district, and each has its own colours and type. The page never scrolls: pictures fill the screen and the camera travels. "Play the tour" runs a 30-second guided film with a ghost pointer that uses the same moves as a visitor.

## STACK
Blender (Cycles) for every picture. WebP stills and short frame sequences on 2D canvases, SVG hot spots projected from the same camera numbers, GSAP. No live 3D. Fonts: Manrope for the shell, Cormorant for Nawras, Onest for Nahr Park, Aref Ruqaa for the Arabic word on Rimal.

## 1. NAWRAS: a tower at dusk
Assets: a 30-storey glass tower by the water at blue hour (2560x1080), the same picture with all windows lit, one floor slice, a cut-open two-bedroom apartment seen from above, 28 frames of it rising, 52 frames of a dive into the living room, three interiors.
Look: deep blue sky, warm windows, ink #f4ede0, navy panel rgba(12,20,38,.94), gold #dcb671.
| Time | What happens |
|---|---|
| Hover | The floor under the pointer lights up as a band on the tower. A card beside it shows floor, type, beds, area and price. Sold floors say so |
| Click, 0 to 0.67 s | Zoom to the floor: scale 1, 1.12 at 0.07 s, 2.26 at 0.17 s, 3.2 at 0.27 s, then a slow 3.66 |
| 0.95 to 1.2 s | The tower splits at that floor. The upper part leaves upwards, the slice stays |
| 1.2 to 1.6 s | The apartment rises out as a cut-open model with pins on Living & Kitchen, Primary Bedroom, Dressing & Bath |
| Pin click, 1.5 s | The camera dives into the model and lands exactly on the real room picture |

## 2. RIMAL: a desert district
Assets: street view, aerial view, a block of eight buildings, one building with twelve homes, and three flights of 16 frames between them.
Look: teal #1fa58d, dark teal #157a68, pale panel rgba(247,243,238,.86), warm haze.
Views: Boulevard, Overview, Block 300, Building 304, Green belt, Lakes, as a row of small thumbnails. Going to another view plays the flight frames in 0.2 to 0.3 s with blur, then settles with a slight push. On the building, homes are outlined: white for available, red for sold. A home opens a panel with area, balcony, side and price.
Copy: "Your place to settle", "A walkable district of 1,900 homes around one long boulevard, a green belt and six lakes."

## 3. MAWJ HOUSE: turn the building
Assets: 60 renders of a 14-storey courtyard building, camera on a circle at 255 m, 15.5 degrees up, 6 degrees apart, and four floor plans.
Look: paper #f2e9e4, ink #2f2825, tan #d3b48f, a filter panel on the left.
- Drag turns the building with inertia. Every home is a polygon computed from the building's real metres and the camera of that frame, so outlines stay glued to the facade while it turns. Available homes are filled green, sold ones red.
- Filters: floor and area sliders, side, bedrooms. Homes that do not match fade in the list and on the facade.
- Picking a home turns the building to its side, lights its polygon and opens its card with plan, rooms, price, favourite and "Send a request". The plan opens full screen, in 2D or furnished, and closes with Escape.

## 4. NAHR PARK: a river in two seasons
Assets: river bend from the air in winter and in summer, twelve villas from the air, one villa from the front, the villa without its roof from above, the roof as its own layer, eight interiors, a boat, a wake.
Look: amber #f3c079, smoked glass panel rgba(74,68,70,.62), charcoal rgba(38,37,42,.92).
| Time | What happens |
|---|---|
| Arrival | Winter. Over 1.0 s snow melts from the river outwards into summer. A half-round dial lets the visitor drag between seasons |
| Pins | Hub, Villas, School, Spa, Farm open a small picture card. A boat follows the bend in the river |
| Villas | Fly closer, twelve pins, each with plot size and price, two are sold |
| Villa click, 0.2 s | Front view, then "Look inside": the roof lifts off in two halves |
| Rooms | Six pins on the plan, each opens a photo and one sentence |

## THE TOUR (30 s)
0 to 5.5 Nawras, 5.5 to 12.1 Rimal, 12.1 to 17.8 Mawj House, 17.8 to 29.6 Nahr Park. The ghost pointer moves with power2.inOut and shrinks to 0.72 for each click. Any click or key ends it and leaves the visitor where the film was.

## SHARED
- Hash links for the four projects. Next project loads in the background while the current one is open.
- "Book a visit" and all "Enquire" buttons open one form (name, mobile, best time to call) that prepares a message with the chosen home in it and copies it.
- Narrow screens: pictures are cropped around a focal point that is set per view, side panels become a bottom sheet.
- Arrow keys choose floors and turn the building, Enter opens, Escape goes back.
