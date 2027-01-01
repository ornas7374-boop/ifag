# ناصر website: prompt library

Every site in this repo with a moving preview, four screens and the full prompt that describes it. No build step to view it: `python3 -m http.server 8080` here.

- `prompts/*.md`: one prompt per site. `_rules.md` is added to the end of each.
- `tools/sites.json`: titles, categories, dates and live links. Swap the `live` links for public addresses before launch.
- `python3 tools/build.py`: writes `js/data.js` from the two above. Run it after every edit.
- `media/`: `<id>.mp4` preview, `<id>.webp` poster, `<id>-1..4.webp` screens.

Font: Inter (OFL). Tool logos: Simple Icons.

"Make one like this" on every site page sends that site's prompt and the visitor's project (text, a picture, or both) to Claude (`like()` in `js/image.js`) and returns the same prompt adapted to the project. It runs on the visitor's own Claude account.

Templates (`js/templates.js`): design pictures in `media/templates/`, listed in `tools/templates.json` and written to `js/templates-data.js`. Colours are measured from the pixels in the browser; for a visitor's own picture Claude names the closest Google Fonts on request, and the picture stays in that browser. Bundled sample faces are OFL.

Best match: on the templates page a visitor's picture is ranked against every palette in the browser, then Claude picks four from `media/templates/sheet.webp`, the numbered overview. Run `python3 tools/sheet.py` after any change to `tools/templates.json`, because the numbers follow its order.

## Design systems

`js/system.js` turns a template into a full design system (tokens, type sizes, spacing, corners, buttons, cards, fields, rules). The preview on the page runs the same CSS that is copied. The traits of each template (corners, panels, button style, mood, layout) are read by eye and kept in `tools/systems.py`; add a line there for every new template and run it after the colours are measured. For a visitor's own picture, Claude reads the traits.

The page is Arabic, right to left, with two sections: 3D and templates. All Arabic texts for the entries are in `js/ar.js`: add a line there for every new site or template. Prompts and copied design systems stay in English.

Template fonts are packed into `fonts/pack.txt` by `tools/pack_fonts.py`. The artifact holds at most 256 files.
