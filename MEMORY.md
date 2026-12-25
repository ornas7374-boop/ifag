# Memory — past builds and lessons (exported from the claude.ai project, Dec 18 2026)

The sites below were built in the claude.ai project. Their files (zips, source) are in that project's Library;
copy a folder here if you want Claude Code to continue one of them.

## Past sites
- **Nival** — landing page from Nival-Landing-Prompt.md (single HTML file).
- **Kurenai** — samurai + sword motion turned into a 4-page site (index, arsenal, dojo, path), webp images.
- **NOVA app** — black & gold discipline mobile web app built from the user's mockup.
- **ZENITH** — light lavender mockup turned into a 5-page site.
- **NOVA GLASS** — icy glass designer portfolio with case-study pages.
- **omni-v** — dark AI hardware mockup, site with product pages.
- **RAZE** — dark violet modeling agency. Three.js shader hero (stars in the face, breathing, look-at the pointer, 4200 dust points scattered by pointer speed, push-in camera), pinned 3-chapter card, word blur reveals, marquee, horizontal divisions, MotionPath orbit, dithered 3D head scan section, hash routes with a circular portal transition, 3-step join form in localStorage. The quality template the user likes most.
- **NEONMORPHIC** — neon NFT marketplace on the RAZE engine: visor scanner sweep, sparks, 3D head "drop", bid/wallet/mint demo modals. index.html is generated from src/ by `node src/build.js`.
- **POLPA** — single-file scroll motion smoothie landing; **VOLT+** — same engine restyled from a brand board.
- **HOUSE CUT** — Arabic RTL burger site, Next.js 15 + Tailwind v4 + GSAP + Lenis: hero burger cracks and splits, 5-scene sticky menu with sliced titles, chef finale. The user's reference video beat the written spec.
- **6 BROTHERS** — dark smash-burger scroll site recreated from a reference video + 10 stills.
- **TACTILE** — immersive procedural Three.js studio page (chrome star, voxel sphere, instanced chains), 10→0 countdown intro.
- **SMASH** — user's 8 s AI clip as a scroll-scrubbed hero (frames as webp on a canvas) inside a full burger site.
- **relats** (x2) — industrial bag brand from the user's own 8 s clip; second version scrubs all 192 frames with overlays measured per frame.

## How the user works
- Sends mockups (phone screenshots), screen recordings of reference sites, or long English prompts. The reference (especially a video) is the source of truth; when they say "not exactly the same", compare frame by frame.
- When they say "add only", do not change the existing design.
- Views results on a laptop with a short, wide window (~1300×560): always test that size too.
- Likes: big cinematic heroes, pointer-reactive shader images, pro camera moves (push-in, depth parallax), blur-to-sharp word reveals, pinned chapters, scroll-scrubbed video frames.

## Technical lessons
- Video reference: extract stills with ffmpeg (e.g. every 0.5 s) and build a side-by-side comparison sheet vs. the build.
- Scroll-scrubbed video: export frames to webp (seq/000.webp…), draw on a canvas driven by ScrollTrigger; inpaint any baked-in UI text from AI clips (OpenCV inpaint) and upscale (Real-ESRGAN x4 or EDSR x4).
- Cut-outs: rembg/BiRefNet for people and food; colour-key for flat backgrounds.
- Prefer local (vendored) copies of gsap, ScrollTrigger, SplitText, lenis, three (from npm) over CDNs so the site works offline.
- Three.js r170: no THREE.Timer (use performance.now). RoomEnvironment makes chrome look flat; build a custom studio env with softbox panels.
- Pin order matters: create ScrollTriggers top to bottom, or call ScrollTrigger.sort(). Avoid invalidateOnRefresh on timelines whose exit tweens depend on start values.
- Negative margin-top on the next section (e.g. -60svh) lets it overlap the hero's pin end.
- Record a motion demo: Playwright CDP Page.startScreencast + ffmpeg, if Playwright's own video needs a missing ffmpeg.
- Headless WebGL screenshots can hang while shaders compile: wait for load, then a fixed delay.
- Next.js static export for plain hosting: `output: 'export'`, check paths are relative.
