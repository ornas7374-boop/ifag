# FIRN: SNOW HOUSE, ICE AND A FROST FOX

Build a scroll-driven 3D film about old snow. A snow house draws itself in white lines, turns to stone, and opens so that light pours out between its blocks. Fog takes over and three carved blocks of ice rise past. A tunnel of glowing rings passes the camera, a cloud of particles gathers into a small standing fox with headphones, and at the end the blocks fall from the sky and build the house again.

## STACK
Three.js (custom ShaderMaterials, no stock lights), GSAP ScrollTrigger, Lenis. Font: Geist Mono 400 and 500. Text is small, 12 px, white. The picture does the work.

## LOOK
A nearly monochrome world. Fog #bcc4c5, ink #1e2527, light #fbfefe. Every grey is tinted cold: multiply dark tones by (0.93, 0.985, 1.06) and light tones by (0.965, 1.01, 1.0). All scenes share one fog function made of slow fbm clouds with a soft bright centre, used for the sky, for depth fog, and as the image that ice refracts. Soft bloom on white light. Slight red-blue fringing during fast moves only.

## MODELS (make them in code)
- Snow house: radius 2.5, height 4.05, seven rows of 11, 11, 10, 9, 8, 6 and 3 blocks. Blocks are 0.46 thick with rounded edges, small random gaps, and noise bump that reads as cut snow. A tunnel entrance at front right made of two arches of five blocks. Every block is its own instance with a position and a quaternion.
- Ground: a rocky hill and a mountain range built from two free height maps (Poly Haven, CC0), with sun light and shadows baked into a texture.
- Ice: three sculpted blocks. One hollow like a geode, one shard with a six-arm crystal emblem on a shield frozen inside, one slab with a sleeping face pressed through it. Bake thickness and occlusion into vertices. The shader bends the fog through the block, darkens thick parts, and adds bright rims and fine scratches.
- Rings: six stone rings on one vertical axis, each cut into 3 to 6 arcs with gaps, radius 0.8 to 3.1, some with a glowing groove.
- Fox: a chubby fox cub standing with its paws together, eyes closed, wearing ear cups and a scarf, sampled into about 60,000 points, floating above a dark disc with fine concentric grooves.

## MOTION TABLE (seconds of film; 0 to 5 plays by itself, 5 to 16.2 follows 1150svh of scroll)
| Time | What happens |
|---|---|
| 0 to 1.9 | White lines trace the edges of the blocks on fog. Camera high at 52 degrees, distance 29 |
| 0.9 to 2.0 | Blocks fill in with stone, from the inside of the drawing outwards |
| 1.7 to 3.9 | The hill spreads out under the house as a growing circle, then the mountains. White flash at the top at 3.4 |
| 3.0 to 5.0 | Blocks slide outwards along their normals and twist a little. White light fills the gaps. Camera drops to 10 degrees, distance 19.5 |
| 5.2 to 6.0 | Fog wipe |
| 6.0 to 9.6 | Ice 01, 02 and 03 rise through the frame one after the other. Each slows down in the middle, turns a few degrees, and shows its label |
| 9.1 to 9.9 | Fog wipe |
| 10 to 12 | Fall through the rings: camera distance 34 to 7, rings tilt from 20 degrees to level, each lights up as it passes the lens |
| 12 to 13 | Camera swings from straight above (90 degrees) to 14 degrees while particles swirl and gather into the fox, head first |
| 13 to 14.6 | The fox turns slowly. A ring of light appears high above |
| 14.6 to 15.2 | Fast drop, fog wipe, short rainbow smears |
| 14.6 to 16.2 | Dome blocks fall in and lock together from the bottom row up. The last white blocks hover above the top |

## COPY
Loader: "Freezing 00". Opening: "// Concept site, 2026", "Worlds shaped from old snow". "Firn is snow that has survived a summer. It is on its way to becoming ice: soft enough to carve, hard enough to last."
01 Hollow: Melted from the inside. Air trapped since the first frost.
02 Emblem: A mark set in lake ice. Broken by hand, never polished.
03 Sleeper: Pressed through a plate. Thaws from the chin down.
Small readings: snow 0.10, firn 0.55, ice 0.91, minus 14, wind NW. Buttons: Scatter, Sound: Off, Start again.

## INTERACTION
- In the open dome, blocks near the pointer push out, up to 3.8 units of reach, and settle back with two smoothing filters (0.05 and 0.06).
- The fox turns with drag or with arrow keys. "Scatter" blows it into dust and it gathers again in 2 s.
- Generated wind and soft clicks, off by default.
