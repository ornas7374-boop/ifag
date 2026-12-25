# Nuskha: prompt library

Every site in this repo with a moving preview, four screens and the full prompt that describes it. No build step to view it: `python3 -m http.server 8080` here.

- `prompts/*.md`: one prompt per site. `_rules.md` is added to the end of each.
- `tools/sites.json`: titles, categories, dates and live links. Swap the `live` links for public addresses before launch.
- `python3 tools/build.py`: writes `js/data.js` from the two above. Run it after every edit.
- `media/`: `<id>.mp4` preview, `<id>.webp` poster, `<id>-1..4.webp` screens.

Font: Inter (OFL). Tool logos: Simple Icons.

"Make one like this" on every site page sends that site's prompt and the visitor's project (text, a picture, or both) to Claude (`like()` in `js/image.js`) and returns the same prompt adapted to the project. It runs on the visitor's own Claude account.

Templates (`js/templates.js`): design pictures in `media/templates/`, listed in `tools/templates.json` and written to `js/templates-data.js`. Colours are measured from the pixels in the browser; for a visitor's own picture Claude names the closest Google Fonts on request, and the picture stays in that browser. Bundled sample faces are OFL.

Design with your picture (`js/design.js`): on a template page the visitor adds a picture and Claude answers with one HTML fragment, 1080 px wide. It is cleaned with DOMPurify (`vendor/`), every hand-written colour is moved to the nearest palette colour, and it is drawn scaled in a shadow root. `Save as a picture` renders it to PNG and needs the `downloads` capability. Only the families in `FACES` are bundled; add a new font there too.
