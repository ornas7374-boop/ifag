# Ice dome scroll landing — reverse engineering

Source: 16.2 s phone clip of a laptop showing a grey, foggy, scroll-driven 3D landing page. Prompts cover the screen content only
(no laptop, hand, caption or logo). Emblem and character are original replacements; the motion follows the clip.

| Clip time | What happens |
|---|---|
| 0.0–1.1 | Empty grey fog, white hairlines draw a dome seen from above, line network spreads over the ground |
| 1.1–2.2 | Dome fills in as stone from the top down, a burning white edge starts to spread on the ground |
| 2.2–4.0 | Terrain is revealed behind the white edge while the camera drops from above to eye level |
| 4.0–5.2 | Blocks drift apart, white light inside, slow pull back |
| 5.2–6.4 | Fog with rainbow fringes swallows the scene, crystal 1 rises through and leaves at the top |
| 6.9–8.4 | Crystal 2 rises turning, emblem faces us, leaves at the top |
| 8.5–9.5 | Slab 3 rises turning, frozen face inside, leaves at the top |
| 9.5–11.9 | Broken rings rise, camera tilts to look down their axis, rings fly outward past the lens one by one |
| 11.9–13.2 | Bright particles over a round disc, camera swings to eye level, particles condense into a figure |
| 13.2–14.7 | Figure turns slowly, camera pulls back, ring light above |
| 14.7–16.2 | Fast move down with rainbow smears, white blocks fall and lock into the dome again |

## Prompt 1 — images

```
Generate 8 separate images, one after another, each 16:9 landscape at the highest resolution. Do not combine them into a grid or collage. They are keyframes of ONE continuous 3D film, so materials, light and colour grade must match exactly across all 8.

STYLE FOR EVERY IMAGE: photoreal high-end 3D render, almost monochrome, cool silver-grey palette (pale fog #C5CCCD, mid grey #8D979B, dark stone #3C4347, glowing white #F4FBFB). Soft overcast light, thick cold mist, frosted rough stone and cloudy ice, fine film grain, soft bloom on white light, very faint rainbow fringing only at the picture edges. Calm, minimal, lots of empty fog. No text, no letters, no logos, no interface, no people, no hands, no devices, no frame.

IMAGE 1 - LINE DRAWING: an almost empty, smooth pale grey fog background. In the centre, slightly above the middle, seen from high above, a small dome-shaped ice house drawn only with thin glowing white hairlines, with a short tunnel entrance pointing to the lower right. A few faint broken white lines begin to spread around it. Nothing solid yet.

IMAGE 2 - DOME ON THE HILL: the same ice house, now solid, built from dark grey rectangular frosted stone blocks with thin glowing white joints, tunnel entrance pointing to the lower right. High three-quarter view. It stands on a rounded, rough, snow-dusted rocky hill. The outer edge of the ground dissolves into pale fog with a ragged burning-white edge and a few thin white hairlines.

IMAGE 3 - OPEN DOME: the same ice house on the same hill at eye level, centred. Its blocks have drifted slightly apart, floating with clear gaps, and strong pure white light shines from inside through every gap. Dark rocky ridges to the left and right, layered misty mountains with one main peak behind.

IMAGE 4 - CRYSTAL WITH EMBLEM: one tall rough-cut block of cloudy grey ice floating in empty bright fog, centred, tilted about 15 degrees, broken crystalline top, cracked edges. Frozen deep inside it a simple six-pointed snowflake emblem on a rounded shield shape, blurred slightly by the ice.

IMAGE 5 - CRYSTAL WITH FACE: one flat square slab of dark cloudy ice floating in empty bright fog, centred, tilted, bottom edge crumbling into small crystals. A calm abstract sculpted face, only brow, closed eyes and nose, pushes softly out of its front surface like a relief.

IMAGE 6 - RINGS: view straight down the axis of three concentric broken rings made of thick curved grey stone segments with gaps between them, floating in fog. The largest ring glows bright white along its inner edge. In the exact centre a small soft cloud of glowing white particles.

IMAGE 7 - CHARACTER: a small chubby original character, a polar fox cub standing upright, round body, short arms slightly out, big fluffy ear muffs, small scarf tied at the neck, eyes closed, sculpted entirely from matte grey stone dusted with frost, full body, facing the camera, centred. It floats just above a large round dark disc with thin concentric glowing grooves. Soft ring-shaped light far above it, empty fog behind.

IMAGE 8 - DOME REBUILT: the same ice house as image 3 on the same hill and same mountains, eye level, slightly right of centre. Almost completely closed, wide dark blocks with bright white joints, the last four or five glowing white blocks still floating just above the top.

Keep the same ice house, the same block size, the same hill and the same mountains in images 2, 3 and 8.
```

## Prompt 2 — Google Flow (two 8 s clips = the 16 s of the reference)

### Clip 1 — start frame: image 1, end frame: image 4

```
One continuous unbroken 8-second 3D shot, no cuts, no fades, smooth eased camera like a page being scrolled. Cool silver-grey monochrome, thick cold fog, soft white bloom. Begin exactly on the start frame and finish exactly on the end frame.

[0.0-1.1s] Seen from high above. Thin glowing white hairlines quickly draw a dome-shaped ice house from its top downward, then a broken network of white lines shoots outward across the empty grey ground.
[1.1-2.2s] The top of the dome flashes white and the lines fill in as solid dark stone blocks, from the top down to the entrance tunnel. A ragged burning-white edge starts to spread on the ground around it.
[2.2-4.0s] The burning edge races outward in a circle and leaves a rough snowy rocky hill behind it. At the same time the camera sinks in one arc from the high view down to eye level. Misty mountains appear and the white lines fade away.
[4.0-5.2s] The stone blocks slide slowly apart and float with gaps between them, strong white light pouring out from inside. The camera eases slowly backward.
[5.2-5.8s] Dense white fog with faint rainbow edges wells up from the bottom and swallows the hill and the dome, while the camera travels fast downward.
[5.8-6.4s] In empty bright fog, a rough grey ice crystal rises from below the frame, turns once through the centre and leaves through the top.
[6.4-6.9s] Only empty drifting fog.
[6.9-8.0s] A second larger ice crystal rises from below while rotating slowly, turns its flat side to the camera, reveals the emblem frozen inside, slows down and settles in the centre.

Objects always enter from the bottom and leave through the top. No text, no logos, no people, no hands, no devices. Audio: soft icy wind, delicate glass crackle as lines draw, deep low rumble when the blocks open, no music, no voice.
```

### Clip 2 — start frame: image 4, end frame: image 8 (references: images 5, 6, 7 if your mode accepts them)

```
One continuous unbroken 8-second 3D shot, no cuts, no fades, smooth eased camera like a page being scrolled. Cool silver-grey monochrome, thick cold fog, soft white bloom. Begin exactly on the start frame and finish exactly on the end frame.

[0.0-0.5s] The ice crystal accelerates upward and leaves through the top of the frame. Empty fog.
[0.5-1.4s] A flat square slab of dark cloudy ice rises from below while rotating and tilting. A calm sculpted face pushes softly out of its surface. It keeps rising and leaves through the top.
[1.4-2.4s] Grey clouds with faint rainbow edges drift past. A set of broken concentric rings made of thick curved stone segments rises from below, its pieces turning slowly.
[2.4-3.9s] The camera tilts until it looks straight down the axis of the rings. The rings rush outward past the lens one after another, each flashing white along its inner edge as it leaves the frame. In the centre a small cloud of glowing white particles grows.
[3.9-4.4s] Below the particles a large round dark disc with thin glowing concentric grooves appears, seen from above. The particles swirl and stretch.
[4.4-5.3s] The camera swings down in one arc to eye level while the particles condense, from the head down to the feet, into a small chubby stone polar fox cub with fluffy ear muffs and a scarf, floating just above the disc.
[5.3-6.6s] The character turns slowly to its side, eyes closed, last particles settling on it. The camera eases back and a soft ring of light appears high above.
[6.6-6.9s] The camera drops fast downward, the character slides out of the top, short rainbow light smears cross the fog.
[6.9-8.0s] The misty mountains and rocky hill appear. Glowing white blocks fall from above and lock together one by one, bottom to top, rebuilding the ice house, dark on the outside with white light in the joints. It ends almost closed, the last few white blocks hovering above the top.

No text, no logos, no people, no hands, no devices. Audio: icy wind, soft whoosh for each ring, sparkling grains as the character forms, heavy stone clicks as the blocks lock, no music, no voice.
```
