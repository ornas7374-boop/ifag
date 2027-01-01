# Altai Ridge

A 3D scroll site made from one picture: the owner's nine-slide presentation. Every photo and the ALTAI RIDGE lettering are cut from that picture (`tools/`), enlarged and set back in place; the words are the picture's own, set as live text.

- `js/timing.js`: every duration, ease and scroll range.
- `js/scene.js`: one WebGL canvas under the page. The first photo is five layers (sky, lettering, ridge, house, grass) on their own depths; the other photos have relief from a depth map.
- `js/main.js`: opening, scroll tracks, counters, buttons.
- `tools/fonts.py`: headline face from Comfortaa (OFL), text face from URW Gothic (AGPL-3 with font exception), both adjusted to the picture's proportions. Licences in `fonts/`.
- `tools/{clean,plates,lay,pack}.py`: text removal, layers and masks, depth, final images. They need the source picture and the LaMa, SlimSAM, Depth Anything V2 small and Real-ESRGAN models.

Serve the folder with any static server. Without WebGL the flat pictures show; with reduced motion everything stands still.

The name, photos, phone, email and links are the presentation's own placeholders: replace them or get permission before going public.
