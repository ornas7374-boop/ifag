# refs/ — reference material

Read the relevant file here before starting any design or motion task. These are the owner's own reference prompts; treat them as design direction alongside CLAUDE.md and the five skills.

## prompts/
| File | What it is | When to use it |
|---|---|---|
| `Web-Motion-3D-Prompts.md` | Large library. Part 1: master prompts (break the default AI look, 3D/shader hero brief, design audit, three-designer debate, remix two brands). Part 2: motion system rules. Part 3: ~200 named effect prompts (3D & WebGL, scroll, backgrounds, text, cards & hover...). | Every site. Apply Part 1.1 and Part 2 by default. When the owner names an effect (e.g. "PARTICLE SPHERE"), search Part 3 for it and follow its durations, easings and colors. |
| `Nival-Landing-Prompt.md` | Full build prompt for "Nival — Cyberspace Identity": one standalone HTML landing with a Spotlight Reveal hero. | When asked for a single-file landing page or a spotlight / cursor-reveal effect, or as an example of how detailed a build prompt should be. |
| `RAZE-prompt.md` | Full build prompt for RAZE, a dark cosmic modeling-agency site (multi-page, cinematic motion). | Example of a multi-page, motion-heavy brief; reuse its structure for similar sites. |

## sites/
One folder per site built before (housecut, kurenai, neonmorphic, nova-app, nova-glass, omni-v, polpa, raze, relats, relats-smash, sixbrothers, smash, tactile, volt, zenith). Each has `preview.jpg` (full-page render of the finished site), and where they exist `compare-*.jpg` / `hero-vs-stills.jpg` / `reference-stills.jpg` (owner's reference next to the build) plus `img/` with the site's key images. Screenshots were downscaled to 1440 px wide to keep the pack small; scroll frame sequences, videos and full site bundles were left out.

## screens/
Full-page screenshots of linear.app, railway.com and raycast.com (1200 px wide), given by the owner as UI references.

## 3d-sites/
Live 3D websites kept as references: links, what to learn from each, and screenshots of the ones opened. See `3d-sites/README.md`.

## Adding more
Put reference screenshots, videos or new prompts in this folder (e.g. `refs/images/`, `refs/video/`) and say "use the reference in refs". Images and videos here are design references, not optional inspiration (see CLAUDE.md §2).
