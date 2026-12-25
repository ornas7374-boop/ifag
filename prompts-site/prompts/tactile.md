# TACTILE: A STUDIO SITE HELD TOGETHER BY A CHAIN

Build a portfolio site for a 3D web studio. It opens on a chrome star while glossy keyboard keys fly in and close into a sphere around it. A steel chain wraps the sphere, then runs through the entire page. Scrolling down moves the camera sideways and slowly downhill along that chain, past small 3D scenes on cards, while the background goes from white to black to deep red.

## STACK
Three.js, GSAP ScrollTrigger, Lenis. Every model is made in code. Font: Montserrat variable, headlines at weight 600, uppercase, letter spacing -0.015em.

## MODELS
- Star: a five-point star puffed up like a balloon, chrome, radius about 1.1, scaled 2.85. Smooth creases, no hard edges.
- Key: a rounded box that tapers towards the top, slightly dished, glossy plastic. Colours: red #c20d15, black #0a0a0c, white #dcdedd, grey #5a5c60.
- Key sphere: radius 3.05, seven rows of latitude, about 16 keys on the middle row, each key facing outward.
- Chain link: a stadium-shaped ring, straight part 0.37, end radius 0.17, links spaced 0.47 apart and turned 90 degrees to each other. About 420 instances along one spline.
- Memory card: black translucent plastic with gold contacts and a printed label, hanging on the end of the chain.
- Studio light: build a small environment scene with four white softbox panels on black and turn it into a reflection map. A plain room environment makes chrome look flat. Add a directional key light at 2.4 and a red point light #ff2418 from below.

## OPENING (plays once, 0 to 3.7 s)
| Time | What happens |
|---|---|
| 0 to 0.3 | White page, thin loading line, chrome star turning in the centre |
| 0.3 to 1.5 | About 90 keys fly in from the edges, spinning, and click into their places on the sphere |
| 1.5 to 2.2 | Colour spreads over the keys from the lower left, white to red and black |
| 1.7 to 2.4 | "TACTILE" rises letter by letter along the bottom edge, as wide as the screen, partly behind the sphere (expo.out, 0.62 s, stagger 0.022) |
| 2.2 to 3.0 | A gap opens in the sphere and shows the star. The chain swings in from the left, loops behind and in front of the sphere and leaves on the right |
| 2.6 to 3.7 | Navigation, headline and two short facts rise in line by line |

## HERO COPY
"(Portfolio, vol. 01)", "We craft websites you can feel.", buttons "See the work" and "Start a project". Left fact: "100%, made for you, no templates, ever". Right fact: "3D, real time, in the browser, on any screen". Hint: "Hover the sphere. Click a key to repaint."

## THE SIDEWAYS TRIP
The strip is 170 units long, one unit is a tenth of the screen height. Vertical scroll moves the camera right, and also down by 0.17 of that distance, so cards and text enter low on the right and leave high on the left. The chain follows its own path in depth, sometimes close to the lens and blurred, sometimes far away, and passes in front of some cards and behind others.
| Position | Background top left / top / bottom | Text |
|---|---|---|
| 10 | #d3d8d8 / #dfe2e2 / #e9ebea | black |
| 26 | #4a5159 / #5f676e / #8b9297 | white |
| 31 | #1a2027 / #2a3139 / #565f67 | white, chain turns bright, bloom 0.42 |
| 60 | #030406 / #07080b / #1b1316 | white |
| 88 | #030203 / #040203 / #220503 | cyan #8df0f7 |
| 115 | #080306 / #120304 / #420a03 | cyan #66e9f3, whole picture graded cyan on dark red |
| 157 | #14060c / #360603 / #861603 | cyan |
| 170 | #140714 / #480903 / #a62203 | cyan #5cf0f8 |

On the way, in this order: a short studio statement, "Every pixel is a material. Every scroll is a moment.", an accordion of four services (Art direction, Web design, 3D and motion, Development), the title "Recent launches", five captioned projects, and the end: the memory card hanging from the chain next to "Let's make something people want to touch." and a "Start a project" button.

## CARDS
Seven small live scenes rendered to textures at a low rate: one key, the key sphere, a tangle of chain, three keys in a row, the star, a pile of keys, a hanging key. About 28 cards between 2 and 7.4 units tall at different depths. Each card bends slightly with scroll speed. Captions: 01 Brand launch, 02 Opening scene, 03 Product reveal, 04 Type system, 05 Configurator.

## INTERACTION
- The gap in the key sphere follows the pointer. Keys near it lift and lean away. Clicking a key repaints it and its neighbours in the next colour.
- Scroll speed adds a short horizontal smear and stretches the bloom.
- Bottom bar: Studio, Work, Contact, a "01 / 03" counter and "Let's talk".
- "Start a project" opens a dialog: name, project type, "What should people feel?", and a button that copies the brief to the clipboard.
- On portrait phones the slope is 0.10, everything is 0.62 as wide, and the sphere sits in the upper half.
