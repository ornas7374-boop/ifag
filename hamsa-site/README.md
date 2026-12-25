# HAMSA Pro: 3D earbuds scroll film

Built from the owner's 12.8 s clip. Everything on the canvas is drawn live with Three.js; name, copy and models are our own.

- `js/score.js`: every keyframe, in seconds of the clip and on a 480 x 300 sheet. `PACE` maps scroll to seconds.
- `js/back.js`: cave, rock flight and white room (one shader). `js/stage.js`: the lit stage. `js/models.js`: earbud and case. `js/post.js`: trail, bloom, grain.
- `tools/bake_meshes.py` writes `assets/meshes.js`; `tools/bake_rock.py` writes `assets/pit.webp` from Poly Haven (CC0) displacement maps rock_boulder_dry, worn_rock_natural_01.
- Look at one moment: open `/?t=2.8`. Fonts: Host Grotesk, Anton (OFL).
- Run: `python3 -m http.server 8080` here. Prices, figures and orders are demo content; the order button only copies text.
