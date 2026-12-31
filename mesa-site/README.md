# MESA KILN (placeholder name)

Single-scroll sales page for twelve rammed-earth houses on a desert plateau. Plain HTML, CSS and ES modules; open it from any static server.

- `js/timing.js`: every duration, delay, ease and scroll range.
- `js/main.js`: opening film, scroll tracks, pointer, menu, picture box, carousel.
- `tools/mesa.py`: builds the land and the houses in Blender (bpy 5.2) and renders one picture per run. `MESA_ASSETS` is a folder with `hdr/`, `tex/`, `mod/` from Poly Haven (CC0): skies qwantani_dusk_2_puresky, qwantani_night_puresky; textures red_sand, red_laterite_soil_stones, sandstone_cracks, rock_face_03, clay_plaster, sandy_gravel_02, white_plaster_rough_01, weathered_planks; models quiver_tree_01/02, shrub_01 to 04, boulder_01, namaqualand_boulder_02/04/05, namaqualand_rocks_01, sand_rocks_small_01, sofa_03, modern_arm_chair_01, modern_coffee_table_01, dining_table, ceramic_pot, brass_diya_lantern; plus `sketch.png`.
- `tools/assets.py <renders>`: AVIF and WebP, the lamp glow, and the five window layers of the last house (screened over the dark picture they give back the lit one).
- `tools/page.py`: writes `index.html`.

Name, contacts, distances, numbers and the investment texts are placeholders. Fonts: Syne and Inter (OFL). GSAP and Lenis are vendored.
