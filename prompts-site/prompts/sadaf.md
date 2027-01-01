# SADAF: A STUDIO UNDER THE SEA

Build a scroll-driven portfolio for a digital studio that feels like a dive. Strands of light turn around a small emblem, the camera sinks through a glowing forest, past the big wordmark, and down a spine of bone where fourteen projects hang as sheets of glass. Below them are a glass machine, a lab wall, a dome with a jellyfish, and the emblem again.

## STACK
Three.js, GSAP ScrollTrigger, Lenis. Font: Departure Mono, uppercase, 11 px for all small text. All pictures are painted in code.

## LOOK
Deep navy #131a2a. Text #e9f0fb, accent #7fe3df. Backgrounds are three soft lights on a base colour, never a plain gradient: one cold blue light at the lower right, one dim blue at right, one nearly black at top left. Dust is warm (orange to pink-red) against that cold ground. The post pass adds glow, refracts everything behind the glass sheets, and adds light grain.

## MODELS
- Emblem: a small shell-like mark of nested rounded rings, pearl material with a bright rim.
- Strands: 24 thin feathers of light along a closed loop around the emblem. The loop has several poses and morphs between them.
- Dust: about 9,000 soft points that cling to the strands and burst away on cue.
- Forest: 15 trees made only of points and fine lines, some with yellow tips, in slow sway.
- Spine: one sculpted vertebra repeated down a long vertical axis, wet bone, with 34 glowing sea flowers growing from it at the golden angle.
- Glass sheets: 14 rounded planes (5.25 by 3.62) placed in a spiral around the spine. Each shows an abstract painting in its own five colours, with the title printed on the glass and thick, bright, refracting edges.
- Machine: stacked glass cylinders with steel rings and rising bubbles. Dome: a large glass bowl with a jellyfish inside, ribs of light and trailing threads.

## MOTION TABLE (seconds of film, driven by 19 screens of scroll)
| Time | What happens |
|---|---|
| 0 to 0.9 | Emblem in the centre, strands loop around it, dust drifts from below |
| 0.9 to 1.9 | Strands tighten and twist, dust bursts orange, the emblem turns three quarters |
| 1.4 to 2.3 | The point forest rises from below, white smoke lights up behind it |
| 2.1 to 3.0 | A hard horizontal wipe reveals "SADAF." and "Digital worlds with depth.", drawn in the pixel font at screen width |
| 2.45 to 3.2 | The spine and the first glass sheet rise into view |
| 3.2 to 8.0 | The camera sinks along the spine, which turns so that one sheet at a time faces the viewer. Each stop is about 0.35 s of film |
| 8.0 to 8.4 | Second wipe, the sheets leave upwards |
| 8.2 to 9.0 | Glass machine and lab wall with a large drawn text: "What are you looking for?" |
| 8.7 to 9.3 | A bright water line crosses the screen from bottom to top |
| 8.8 to 10.2 | The dome with the jellyfish |
| 10.4 to 12 | Strands come back in a tall arc, the emblem returns. "Bring us something strange." with "Start a project" and "Surface again" |

## PROJECTS
Tidal Archive (Websites), Red Dune 26 (XR), Green Water (Websites), Twenty Winters (Installations), Promenade (Multiplayer), Paper Weather (Games), Moth Mission (Games), Inner Frontier (XR), Night Signals (Installations), Coral State (Installations), Harvest Hour (Websites), Echo Room (Multiplayer), Racer Zero (Games), The Long Hall (XR). Each has one plain, slightly odd sentence, such as "You are the moth. The city is the lamp."

## INTERACTION
- Right side HUD: black pills with a pale outline for Work and Contact, and two arrow buttons that jump to the previous and next sheet.
- Hover a sheet: it leans to the pointer and its edge brightens. Click: it flies to the middle and opens a page with the painting, the text and previous and next.
- The pointer pushes dust and bends the strands.
- Contact opens a small form that copies the message. Ambient music is generated and off by default.
- Provide the project list as real buttons for keyboard and screen readers.
