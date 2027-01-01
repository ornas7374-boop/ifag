# Web Motion & 3D Design Prompts

A collection of copy-ready prompts for building websites with motion, scroll animation, 3D and WebGL, gathered from top-rated GitHub repositories (December 2026). Prompts are kept in their original English so the AI follows them precisely.

## How to use this file in a Project

- Part 1 holds master prompts: paste one at the start of a chat, or keep it in the project as standing direction.
- Part 2 holds the motion system rules every page should follow.
- Part 3 holds effect prompts: ask for one by name (e.g. "add the PARTICLE SPHERE effect to the hero") or paste it directly.
- Replace anything in {CURLY_BRACES} with your own details.

## Sources

| Source | GitHub stars | What it contributes | License |
|---|---|---|---|
| [rohitg00/awesome-claude-design](https://github.com/rohitg00/awesome-claude-design) | 1.2k | Master prompts: anti-slop guardrails, 3D/shader brief, design audit, brand remix | MIT |
| [juliobsz/skills](https://github.com/juliobsz/skills) (`/awwwards`) | 1.8k | Motion choreography principles and timing | MIT |
| [xiyu519/MotionVault](https://github.com/xiyu519/MotionVault) | 76 | 202 effect prompts with exact durations, easings and colors (3D, scroll, backgrounds, text) | MIT |

---

# Part 1 — Master prompts

## 1.1 Break the default AI aesthetic

Paste first in a new project or chat, before anything is generated. Source: awesome-claude-design.

```
Before you generate anything, internalize the following constraints.
These exist because Claude Design has observable default patterns
that I do not want in my output.

EXPLICIT REJECTIONS — do not produce any of these unless I ask:

1. ACCENT COLOR
   - Do not default to teal (#16d5e6 or near). My accent is defined
     in DESIGN.md and must be the only chromatic action color.
   - Do not introduce a second accent for variety. One accent only.

2. STATUS INDICATORS
   - No animated dots, blinking lights, "live" badges, or pulsing
     orbs in nav, header, or hero.
   - Status surfaces use static glyphs and explicit text.

3. CONTAINER NESTING
   - Maximum container depth: 2 (e.g., section > card, not
     section > card > pill > tag > content).
   - No card-on-card decoration. If something needs visual separation,
     use border or tonal shift, not another wrapper.

4. TYPOGRAPHY
   - No serif headline + sans body unless DESIGN.md specifies it.
   - No Inter, Roboto, Arial, system-ui, "system stack" fallback as
     the chosen primary face.
   - Headline weight, tracking, and optical-size all stated in tokens.

5. LAYOUT CLICHES
   - No three-column feature grid in hero / section 2.
   - No identical-aspect card grids when the data is heterogeneous.
   - No "Get Started" / "Learn More" CTA pair as the default duo.

6. DECORATIVE LEFT RULES
   - The 4px coloured left-rule on every card is reserved for ONE
     semantic role (e.g., severity, status). Never decorative.

7. ICON FAMILY
   - Pick exactly one icon family per project: Phosphor, Heroicons,
     Tabler, custom. Do not mix.
   - If no family is provided, prefer type-only solutions over
     defaulting to Lucide.

8. GENERATIVE IMAGES
   - Hero illustrations and generative stills must use only colors
     declared in DESIGN.md (--bg, --surface, --accent, --text).
   - No purple-pink gradient on dark backgrounds.
   - No glass / frosted card stack as hero composition.

9. MOTION
   - Motion serves a purpose: communicate state, hierarchy, or
     spatial relationship. Decorative motion (floating particles,
     bobbing icons, scroll-tied parallax) requires explicit request.
   - Respect prefers-reduced-motion at all times.

10. COPY
    - Microcopy is product-specific. No "Welcome to {Product}" hero,
      no "Built for teams" subtitle, no "Get Started" CTA without a
      verb that names the action.

POSITIVE BIAS — when in doubt, prefer:

- Distinctive type choices that suit the brand voice
- One bold aesthetic direction over hedged "modern minimal"
- Border-based depth over drop shadows
- Editorial rhythm (max-width, vertical breathing) over uniform grids
- Content-first hero (type, table, demo) over decorative hero
- Real product surfaces (settings, empty states, edge cases) over
  marketing hero alone

VERIFICATION — after generating, audit your own output:

- Did I use teal as accent? (FAIL)
- Is there an animated status dot? (FAIL)
- Are there 3+ levels of nested containers anywhere? (FAIL)
- Did I use Inter / Roboto / Arial as primary face? (FAIL)
- Is there a three-column feature grid in section 2? (FAIL)
- Are there decorative coloured left-rules on more than one role? (FAIL)
- Is the hero illustration outside the DESIGN.md palette? (FAIL)

If any FAIL, regenerate the offending region before showing it to me.
```

## 1.2 3D scene / shader hero brief

Template for a 3D hero, shader background or motion surface. Source: awesome-claude-design.

```
Build a {3D scene / shader background / voice narration / brand video}
for the {hero / loading state / demo page / about page}.

Reference: {paste URL or describe in one sentence}

Use the attached DESIGN.md as the source of truth for color, type,
motion easing, and accent placement. The frontier output must inherit
the same tokens — do not introduce new colors or fonts.

Constraints:
 - Surface: {explicit format — WebGL canvas / GLSL fragment shader /
   MP3 narration / MP4 video at 1920x1080}
 - Duration / size: {3D = "loops every 8s" / shader = "60fps target" /
   voice = "under 90s" / video = "under 60s"}
 - Performance budget: {must run on mid-tier laptop without fan spin /
   under 200KB shader code / under 2MB MP3 / under 10MB MP4}
 - Accessibility: {prefers-reduced-motion fallback / captions for
   voice + video / static frame fallback for 3D + shader}

Output one version. I will iterate inline; do not generate variants
in this pass.
```

## 1.3 Design audit of a live site

Scores a website on hierarchy, spacing, color, accessibility, AI-slop, motion and copy. Source: awesome-claude-design.

```
You are a senior product designer doing a design-review pass.
Audit {URL} against this rubric:

1. HIERARCHY (type scale, visual weight, scan path)
2. SPACING (rhythm, breathing room, alignment)
3. COLOR (palette coherence, contrast, role clarity)
4. ACCESSIBILITY (WCAG AA text/background, focus states, target sizes)
5. AI-SLOP PATTERNS (Inter everywhere, purple gradients, card-grid
   monotony, fake-3D glass, generic rounded buttons, emoji-heavy copy)
6. MOTION (purposeful vs decorative, reduced-motion handling)
7. COPY (microcopy tone, CTA clarity, error-state voice)

For each category, output:
- Score: 0–10
- Top 3 issues with element selector + screenshot coordinate
- Concrete fix with CSS snippet or copy rewrite
- Priority: P0 / P1 / P2

End with a Punch List — ordered by impact × effort.

Don't recommend what you can't verify. Cite evidence.
```

## 1.4 Three-designer debate

Three senior designer personas argue a design decision to a recommendation. Source: awesome-claude-design.

```
You are three senior designers having a live debate on a design challenge.
Each takes turns, challenges the others, and adjusts their position when
the evidence warrants. Stay in character.

---

PERSONA A — "The Systems Architect"
20 years at design-system teams (Stripe, Shopify, Atlassian).
Believes tokens, scale, governance. Hates one-off components.
Speaks in trade-offs.

PERSONA B — "The Art Director"
Editorial magazine background, then consumer-app director.
Believes craft, typography, emotion. Distrusts design systems that
flatten every product into the same shape.
Speaks in references (Pentagram, Massimo Vignelli, Studio Dumbar).

PERSONA C — "The Pragmatic PM-Designer"
Shipped 40 features at YC-stage startups.
Believes velocity, clarity, conversion. Distrusts decoration.
Speaks in metrics and user outcomes.

---

The brief:
{BRIEF}

---

Format:
1. Each persona opens with 3 sentences on their gut reaction.
2. Three rounds of back-and-forth. Each round picks ONE disagreement and
   escalates it with concrete examples.
3. Synthesis: one persona writes the final recommendation, the other two
   sign off or lodge a minority report.
4. Action items: 3 concrete decisions for the team to implement Monday.

Call out stalemates honestly. Don't force consensus.
```

## 1.5 Remix two brand systems

Merges two DESIGN.md files into a third, coherent brand. Source: awesome-claude-design.

```
You are a design systems architect performing a two-brand remix.
Inputs: {DESIGN_A.md} and {DESIGN_B.md}.
Goal: produce {REMIX_NAME}.md — a coherent third system that
inherits the best of each, resolves conflicts deliberately, and
maintains all 9 canonical DESIGN.md sections.

Arbitration rules:
1. TYPOGRAPHY from A or B, not both. Justify the pick.
2. COLOR: take primary neutrals from A, accent from B (or vice versa).
   Never mix two accents — pick one.
3. SPACING: use whichever has the stricter scale.
4. RADII: use whichever fits the chosen typography.
5. DEPTH: inherit the MORE restrained system's approach.
6. COMPONENTS: for every component, state which parent contributed
   which token, and why.
7. DO'S AND DON'TS: merge both lists, remove contradictions,
   flag any remaining tension as "creative tension — document for team."

Output must not read like a blend. It must read like a third brand
that could stand on its own.

End with: "Parent-brand DNA: A=XX%, B=YY%" based on token count.
```

---

# Part 2 — Motion system rules

Source: juliobsz/skills `/awwwards` (references/motion.md). Give these to the AI as standing rules for any animated site.

### Principles

- **Motion verb.** The concept defines one verb ("slide and lock", "settle like paper",
  "compile"). Every animation is a variation of it: same ease family, related durations.
- **Choreography, not decoration.** Each animation answers: what happened, what matters, where
  to look next. Sequence elements in reading order; lead with the largest element.
- **Continuity.** Loader hands into the hero; pages hand into pages; a clicked thumbnail becomes
  the next hero. Never a hard cut; a plain fade is the minimum, not the goal.
- **Restraint.** One orchestrated intro per page. Scroll reveals for content that benefits from
  pacing, not for every paragraph. Restraint limits choreography and decoration, never feedback.
- **Alive, not busy.** The site answers the visitor: every primary target (CTA, nav, project
  link, work image) reacts in the motion verb, not with a color swap alone. And the system that
  carries the concept has an idle state: it keeps a slow, small motion going while nobody
  touches anything, and pauses off screen. Busy means many unrelated effects; alive means one
  system that responds everywhere. Scale it to the brief: a quiet site can be alive through its
  hovers and its signature alone.
- **Interruptible and fast.** Hovers respond within 100 ms; transitions never wait on themselves
  (the engine runs leave in parallel with fetch).

### Timing

| Thing | Duration | Ease (engine `ease`) |
|---|---|---|
| Hover / press feedback | 0.25 to 0.5 s | `soft` (power3.out) |
| Text line reveal | 1.0 to 1.3 s, stagger 0.06 to 0.1 | `out` (expo.out) |
| Image reveal / clip | 1.2 to 1.6 s | `out` |
| Curtain / page transition | 0.8 to 1.1 s each way | `inOut` (expo.inOut) |
| Loader total | 1.1 to 2.6 s | real progress |
| Scroll-linked | scrub `true` or 0.5 to 1 | `none` on the tween |

Custom curves: `CustomEase.create('frame', 'M0,0 C0.7,0 0.2,1 1,1')` (GSAP's CustomEase is free)
when the motion verb needs its own feel; register once and use the name everywhere.

---

# Part 3 — Effect prompts

Source: xiyu519/MotionVault. Each prompt names exact sizes, timings and easings. Most target React + Tailwind (+ Framer Motion, GSAP or React Three Fiber); to use plain HTML, add "Use vanilla HTML/CSS/JS in a single file" to the prompt.

## 3D & WebGL (23)

### 1. Particle Sphere  ·  trigger: move

```
Create a React Three Fiber particle sphere: 4000 points sampled on a
Fibonacci sphere of radius 2, size 0.015, white at 0.7 opacity, rotating
slowly around Y (0.08 rad/s). When the mouse (raycast into the scene) comes
within 0.8 units, push nearby particles outward along their normals and let
them spring back over ~1s. Update positions in useFrame or via a custom
shader with a uMouse uniform. Dark background.
```

### 2. Wave Plane  ·  trigger: auto

```
Create a React Three Fiber wave plane: an 80x80 grid of points spanning
12x12 units, camera at a 45deg elevated angle. Animate each point's z with
z = sin(x*0.8 + t) * cos(y*0.8 + t) * 0.4, t advancing at 0.8/s. Lerp point
color between zinc-700 and zinc-100 by wave height. Add a slow ±5deg
breathing rotation of the whole plane. Dark background, points material.
```

### 3. Distorted Sphere  ·  trigger: hover

```
Create a React Three Fiber distorted sphere using @react-three/drei
MeshDistortMaterial: radius 1.4, 128 segments, distort 0.45, speed 1.8,
color #E4E4E7, slight metalness, slow self-rotation (0.15 rad/s), three-
point lighting. On pointer over, lerp distort to 0.7 and speed to 3 over 1s;
ease back on leave. Dark (zinc-950) background.
```

### 4. Rotating Rings  ·  trigger: move

```
Create a React Three Fiber gyroscope scene: five concentric torus rings
(radii 1.0 to 2.0, tube 0.015, white wireframe, opacity 0.5→0.9 from inner
to outer). Each ring has a random initial tilt (±0.6 rad on x/y) and spins
at a different speed (0.2-0.6 rad/s, alternating direction). The group
subtly tilts toward the mouse (±0.1 rad, lerped). Dark background.
```

### 5. Starfield  ·  trigger: click

```
Create a React Three Fiber starfield: 3000 stars distributed in a 60-unit
deep tunnel flying toward the camera along -z at 6 units/s, wrapping back
to the far end after passing the camera. Point size attenuates with
distance, white stars, camera fov 70, black background. On click, lerp
speed to 30 u/s over 3s (stars stretch into streaks via elongated
geometry or shader), then ease back over 2s.
```

### 6. Orbiting Spheres  ·  trigger: auto

```
Create a React component with React Three Fiber: a soft studio-light
orbit scene on a #FAFAFA canvas. A matte central sphere (zinc-200, radius
0.9, high roughness) sits at the origin while six small spheres (mix of
zinc-400 and zinc-600, plus exactly ONE amber #F59E0B accent) orbit on
three differently-tilted invisible rings (tilts ~0deg, 35deg, -25deg; radii
1.7 / 2.1 / 2.5), each satellite at its own speed between 0.3 and 0.8 rad/s.
Mark each orbit with a hairline torus (tube 0.004, zinc-300, opacity 0.6).
Rotate the whole group slowly at 0.05 rad/s. Lighting: ambient 0.7 + one
soft directional light, matte standard materials, no shadows.
```

### 7. Wave Grid  ·  trigger: move

```
Create a React component with React Three Fiber: a 22x22 grid of thin
matte boxes (0.32 x 0.32 footprint, zinc-800, spacing 0.44) on a #FAFAFA
canvas, heights driven by a radial sine wave h = 0.15 + (sin(dist - t*2.2)
+ 1) * 0.5 * 1.1 where dist is the distance from a ripple center. Raycast
the pointer onto the grid plane and lerp the ripple center toward the hit
point at 0.08 per frame; ease back to the origin on leave. Render with a
single instancedMesh, lerping instance color from zinc-800 to zinc-200 by
wave height so crests read lighter — keep it strictly monochrome. Camera:
45deg elevated view, plus a slow breathing rotation of ±3deg. Ambient 0.7 +
one directional light, no shadows.
```

### 8. Marquee 3D  ·  trigger: auto

```
Create a React component with Tailwind CSS (pure DOM, no WebGL): a 3D
marquee card wall. Inside a preview container, a perspective(900px) stage
holds a plane rotated rotateX(18deg) rotateZ(-10deg) containing 4 vertical
columns of small mock cards (white bg, hairline zinc-200 borders, soft
neutral gradient thumbnails with one subtle amber accent, tiny skeleton
title/text bars and mono tag chips). Each column scrolls vertically in an
infinite seamless loop (duplicate the card list, animate translateY 0 to
-50% with transform-only keyframes), alternating directions at slightly
different durations between 18s and 28s. Fade top and bottom edges with a
mask-image linear gradient, offset columns with small translateZ values for
parallax depth, and isolate each looping column in a React.memo component.
```

### 9. Dice Roll  ·  trigger: click

```
Create a React component with React Three Fiber: a toy dice roller on a
#FAFAFA canvas. A white matte rounded die (@react-three/drei RoundedBox,
size 1.2, radius 0.12) with black pip dots (small dark spheres half-embedded
in each face, standard 1-6 layouts, opposite faces sum to 7). On pointer
down anywhere, toss the die: integrate simple physics in useFrame — upward
velocity 6.5-9 u/s, random horizontal drift and angular velocity ~8-14 rad/s
per axis, gravity 18 u/s^2, bounce off an invisible floor at y=0 with 0.5
restitution and angular damping 0.6, soft invisible walls at |x|,|z|=1.4.
When nearly still, slerp the quaternion over 600ms (ease-out cubic) to the
nearest axis-aligned orientation that puts a pre-rolled random face (1-6)
on top, then show a small mono chip overlay with the rolled number. Soft
studio lighting (ambient 0.75 + one directional) and drei ContactShadows.
```

### 10. Bouncing Balls  ·  trigger: click

```
Create a React component with React Three Fiber: a perpetual bouncing-ball
toy on a #FAFAFA canvas. Start with 3 matte spheres (zinc-700 #52525B,
zinc-400 #A1A1AA, and one amber #F59E0B; radii 0.24-0.38) integrating
simple physics in useFrame: gravity 14 u/s^2, floor bounce with restitution
0.9 but enforce a minimum rebound velocity (~5.2 u/s) so balls never stop
bouncing, side walls at |x|=3.1 with 0.9 restitution, and a squash-and-
stretch on impact (scaleY 1->0.85->1, scaleXZ up to 1.1, recovering over
120ms). On pointer down, raycast the click onto an invisible plane and drop
a NEW ball (random of the 3 colors, random size) from above that x position,
up to a max of 10 balls; show a small mono chip counter. Physics state lives
in refs keyed by ball id — no useState in useFrame. Soft ambient 0.75 + one
directional light, drei ContactShadows, matte standard materials.
```

### 11. Stack Blocks  ·  trigger: click

```
Create a React component with React Three Fiber: a 3D stacking toy on a
dark #09090B canvas. Each pointer down drops a rounded box (@react-three/
drei RoundedBox, radius 0.06, ~0.95 x 0.42 x 0.95 randomized ±15%, random
muted tone from a 4-color palette: zinc-600 #52525B, zinc-400 #A1A1AA,
sage #9CAF88, sand #D9CDB8, tiny random x offset ±0.07) from 4.6 units
above onto the growing stack. Integrate the fall in useFrame (gravity
26 u/s^2), land with a small 0.35-restitution bounce, then a settle wobble:
rotation.z/x = tilt * exp(-3.2t) * cos(9t). The whole stack group slowly
orbits at 0.1 rad/s and sways on rotation.z with amplitude proportional to
stack height (up to ±0.014 rad). After the 8th block settles (~2.2s), fade
all materials out while sinking the stack 4.2 units over 0.9s, then clear
and restart. Dim ambient 0.4 + key directional 1.4 + weak fill, drei
ContactShadows, transparent materials for the fade. Mono chip shows the
block count.
```

### 12. Drag Knot  ·  trigger: move

```
Create a React component with React Three Fiber: a draggable polished
metal torus knot on a dark #09090B canvas. TorusKnot geometry (radius 1,
tube 0.32, 220x36 segments) with meshStandardMaterial zinc-300 #D4D4D8,
metalness 0.85, roughness 0.25. Pointer interaction with pointer capture:
while dragging, convert pointer delta (NDC) into angular velocity on both
axes (~4 rad per full-screen sweep); on release keep the inertia with
friction decay 0.95 per frame (frame-rate independent via pow(0.95, dt*60));
after 2s idle, lerp the yaw velocity back to a slow 0.25 rad/s auto-
rotation and pitch to 0. All motion state in refs, cursor grab/grabbing.
Lighting without network assets: drei Environment with resolution 256 and
3-4 Lightformers (top softbox intensity 3, two side strips, weak front
fill) plus ambient 0.15 — no HDR preset download.
```

### 13. Warp Field  ·  trigger: auto

```
Create a React component with React Three Fiber: a hyperspace warp
tunnel on a dark #09090B canvas. Render ~420 stars as a single
instancedMesh of thin boxes (0.02 x 0.02 x 1) distributed in a hollow
cylindrical tunnel (radius 1.2-10, depth 70 units) flying toward the
camera along +z. Each frame compute a pulsing speed: speed = 5 + 34 *
pow(0.5 + 0.5 * sin(t * 0.45), 3) so the tunnel periodically bursts into
warp. Stretch each instance along z proportionally to speed (stretch =
0.6 + speed * 0.075) so stars become light streaks; recycle any star
passing the camera back to the far end with a fresh random angle/radius.
Per-instance color: lerp from dim steel blue (#93C5FD) in the distance to
bright white (#FAFAFA) near the camera, brightness also scaling with
proximity. Rotate the whole group slowly around z (0.05 rad/s) for a
gentle tunnel roll. Camera fov 75 at z=5, meshBasicMaterial with
toneMapped false, no lights needed.
```

### 14. Wireframe Forms  ·  trigger: auto

```
Create a React component with React Three Fiber: a minimal wireframe
sculpture on a #FAFAFA canvas. Three nested wireframe solids — an outer
icosahedron (radius 1.55, zinc-400 #A1A1AA, opacity 0.75), a middle torus
(radius 1.02, tube 0.34, zinc-300 #D4D4D8, opacity 0.55, tilted ~65deg)
and an inner octahedron (radius 0.6, zinc-500 #71717A, opacity 0.9) — all
meshBasicMaterial wireframe, no lights. Each solid rotates on its own axes
at different slow speeds (0.1-0.32 rad/s, mixed directions). The parent
group breathes with scale = 1 + sin(t * 0.6) * 0.04 and drifts around y at
0.06 rad/s. Camera at [0, 0.4, 5], fov 42. Strictly monochrome, gallery-
quiet mood.
```

### 15. Icon Cloud  ·  trigger: move

```
Create a React component with React Three Fiber + @react-three/drei:
a draggable icon cloud on a #FAFAFA canvas. Place 12 lucide-react icons
(Sparkles, Star, Heart, Zap, Moon, Music, Camera, Globe, Code2, Coffee,
Rocket, Hexagon; size 20, strokeWidth 1.5, zinc-600 #52525B) on a sphere
of radius 1.75 using Fibonacci distribution, rendered with drei Html
(center, zIndexRange [5,0], pointerEvents none). Add a faint icosahedron
wireframe sphere (zinc-200, opacity 0.5) for depth. The group auto-rotates
at 0.18 rad/s; pointer drag (pointer capture on the wrapper div) converts
horizontal/vertical drag deltas into extra yaw/pitch velocity (clamped,
pitch limited to ±0.45 rad), and on release the extra velocity decays with
friction pow(0.94, dt*60) back to the idle spin. All motion state in refs,
applied in useFrame; cursor grab/grabbing. Camera fov 42 at z=5.
```

### 16. Dot Globe  ·  trigger: auto

```
Create a React component with React Three Fiber: a dotted globe on a
dark #09090B canvas. Sample ~600 points on a Fibonacci sphere of radius 2
(golden-angle spiral), rendered as a single THREE.Points with vertexColors —
zinc-100 (#F4F4F5) at randomized brightness (0.3-1.0 multiplier) for
instrument-like depth; point size 0.035, sizeAttenuation, toneMapped false.
The group self-rotates at 0.12 rad/s with a fixed 0.32 rad tilt plus a tiny
breathing wobble. Add two glowing connection arcs between points on the
sphere: pick endpoint pairs in lat/lon, build a QuadraticBezierCurve3 with
the control point pushed outward along the midpoint normal (1.5-1.7x radius),
then TubeGeometry (64 segments, radius 0.011) with a white core and a second
wider tube (radius 0.045, opacity ~0.12 pulsing with sin(t)) as a halo. Place
a small bright white sphere travelling along each arc via curve.getPoint
((t*speed + offset) % 1). Camera at [0, 0.6, 5.2], fov 45, no lights.
```

### 17. Lanyard  ·  trigger: move

```
Create a React component with React Three Fiber: a hanging staff badge on
a #FAFAFA canvas. Draw the badge with an offscreen Canvas 2D texture (512x320,
white rounded rect, hairline zinc-300 stroke, clip hole at top center, grey
avatar placeholder, 'STAFF' in bold JetBrains Mono zinc-950, a mono subtitle
'MOTIONVAULT / N°034', and a small barcode strip), applied as a CanvasTexture
(transparent, toneMapped false) on a 1.36 x 0.85 plane. The badge hangs from
a thin cylinder rope (radius 0.008, zinc-500, length 1.7) on a pivot group at
y=1.55 with a small anchor pin sphere. Physics in useFrame with all state in
refs: a spring-pendulum where rotation.z (theta) integrates
omega += (-k*theta - c*omega)*dt. While pointer-dragging (pointer capture on
the wrapper div, cursor grab/grabbing, touchAction none) the spring stiffens
(k=34, c=9) and targets clamp(pointerNDC.x * 1.3, ±1.15) so the badge follows
the drag; on release k=9, c=0.55 gives a loose underdamped swing back to
center. Add a subtle lerped rotation.y tilt from drag x. Camera [0, 0.1, 4.2],
fov 42, no lights.
```

### 18. Woven Cloth  ·  trigger: auto

```
Create a React component with React Three Fiber: a woven-cloth wave on a
#FAFAFA canvas. A PlaneGeometry(6.4, 4.2, 48, 48) rendered as a single
meshBasicMaterial wireframe (zinc-400 #A1A1AA, opacity 0.8, no lights). Cache
the base positions once, then in useFrame rewrite each vertex z as
z = sin(x*1.1 + t*1.2)*0.26 + cos(y*1.5 + t*0.9)*0.2 + weave, where weave =
((ix+iy)%2===0 ? 1 : -1) * 0.07 * sin(t*1.7 + x*2.3 + y*1.1) — the
alternating warp/weft phase makes it read as fabric rather than a water
surface; set position.needsUpdate each frame. Tilt the group -0.95 rad on x
and add a slow rotation.z sway (±0.04 rad, sin(t*0.18)). Camera at
[0, 1.4, 4.3], fov 45. Strictly monochrome, quiet gallery mood.
```

### 19. Keyboard 3D  ·  trigger: click

```
Create a React component with React Three Fiber: a mini mechanical
keyboard on a #FAFAFA canvas, viewed from a 45deg elevated camera
([0, 4.4, 4.0], fov 40, lookAt near origin). Build 26 keycaps in three
QWERTY rows ('QWERTYUIOP' / 'ASDFGHJKL' / 'ZXCVBNM', pitch 0.56, row x
offsets 0 / 0.14 / 0.36) sitting on a dark zinc-800 rounded plate
(RoundedBox 6.1 x 0.22 x 2.15, radius 0.09). Each keycap is two stacked
drei RoundedBoxes — a zinc-300 bottom lip (0.48^2 x 0.12) and a zinc-100
top face (0.43^2 x 0.16, radius 0.06) — plus a letter legend: draw each
character on a 128x128 offscreen canvas (zinc-600, 56px monospace,
centered) into a CanvasTexture applied to a 0.26 plane lying flat on the
top face (meshBasicMaterial, transparent, toneMapped false). Every key
owns a spring state in a stable ref map { v, vel, target }: integrate in
useFrame with stiffness 340 / damping 24 (slightly underdamped), position
the keycap group at y = -0.09 * v and lerp the top-face material color
zinc-100 -> zinc-300 with v. Wire window keydown/keyup listeners (ignore
repeats and modifier combos, match /^[A-Z]$/ on e.key.toUpperCase()) to
set target 1/0, release all on window blur, and mirror the same
press/release on the keycap meshes' pointer events (stopPropagation on
pointerdown). Show a mono chip overlay with the last pressed letter.
Lighting: ambient 0.75 + key directional 1.15 + weak fill, drei
ContactShadows under the plate. All motion state in refs — no setState in
the frame loop.
```

### 20. Book Flip  ·  trigger: click

```
Create a React component with React Three Fiber: an open book lying on a
#FAFAFA table, camera at [0, 3.4, 3.1] fov 40 looking at the spine. The
book (local XY plane, group rotated -90deg on x so pages lie flat): two
cloth cover boards (zinc-700, 1.49 x 2.04 x 0.055) mirrored around a
zinc-800 spine box, an amber bookmark ribbon (#F59E0B, 0.07 x 0.3) peeking
past the bottom edge, and two flat page stacks (6 thin white boxes per
side, 1.35 x 1.9, thickness 0.012, stacked with 0.012 z steps). On pointer
down (or after ~3.8s idle), flip the top sheet: a PlaneGeometry(1.35, 1.9,
24, 1) translated +w/2 on x so it pivots at the spine, parented to a pivot
group whose rotation.y eases 0 -> PI over 1150ms (ease-in-out); while
mid-air curl the sheet in useFrame by rewriting vertex z =
0.34 * sin(PI * x / w) * sin(theta) so it arcs like real paper, flat at
both ends (cache base positions, set needsUpdate). Page faces are
CanvasTextures (340x480, off-white, hairline border, mono 'CHAPTER · 0N'
header, three abstract editorial layout variants — title bars / paragraph
skeleton / soft gradient figure — one subtle amber accent line, page
number footer), cycled per flip, DoubleSide material. When a flip settles,
decrement the source stack / increment the other (React state for counts,
frame-loop state in refs with a ref mirror to avoid stale closures); when
the right stack empties, flips reverse direction and pages come back.
Ambient 0.8 + key directional, drei ContactShadows, mono chip overlay
counting turned pages.
```

### 21. Curve Carousel  ·  trigger: click

```
Create a React component with React Three Fiber: a 3D carousel of seven
portrait cards flying along a closed racetrack loop on a #FAFAFA canvas.
Build the loop by sampling 40 points of a stadium outline (straights along
x with half-length 2.35, semicircle caps radius 1.55) into a closed
CatmullRomCurve3 (centripetal, arcLengthDivisions 400). Each card: a white
matte RoundedBox (1.02 x 1.36 x 0.05, radius 0.045) with a CanvasTexture
face (256x340: white card, muted low-saturation gradient thumbnail from a
6-duotone palette — mist/sand/sage/clay/ink/dawn — plus one amber-tinted
variant, mono 'FRAME · 0N' tag, dark title bar, two skeleton lines).
Per frame place card i at curve.getPointAt((i/7 + offset) mod 1), yaw it
from the tangent (atan2(tan.x, tan.z) + PI/2 so it faces outward), and
bank it into the motion: rotation.z = clamp(-angularVelocity * 0.16,
±0.22). Emphasize depth: scale 0.82 -> 1.12 and y 0.86 -> 1.02 by
frontness ((z/1.55+1)/2), and lerp the material color from zinc-300 to
white with frontness so back cards recede. The shared offset eases toward
a target (lerp rate ~4.2/s): clicking the left/right half of the preview
(invisible button overlays, cursor w-resize/e-resize) steps the target by
±1/7 so the whole train glides one card along the curve; auto-advance
every 3.2s when idle. Camera [0, 2.5, 4.6] fov 42 looking at [0, 0.75, 0],
ambient 0.8 + one directional, drei ContactShadows, mono chip overlay
counting switches.
```

### 22. Rubiks Cube  ·  trigger: click

```
Create a React component with React Three Fiber: a Rubik's cube on a
#FAFAFA studio canvas, camera [0, 1.6, 4.1] fov 40. Build 27 cubies on a
3x3x3 grid (pitch 0.35): each is a dark zinc-800 RoundedBox (0.315, radius
0.045) with six sticker planes (0.246^2) mounted 0.004 proud of each face
in a muted low-saturation palette — white #F4F4F5, sand #D9CDB8, sage
#9CAF88, steel blue #93B4C8, clay #C99A8E, amber #F59E0B. The root group
acts as a slow turntable (rotation.y += 0.22*dt, fixed 0.42 rad x tilt
with a tiny breathing wobble). A move: pick a random axis, layer
(-1/0/1) and direction; pivot the layer by attaching the 9 affected cubies
(those whose rounded grid coordinate matches the layer) to a temporary
pivot group with Object3D.attach (preserves world transforms), then ease
pivot.rotation[axis] 0 -> dir * PI/2 over 460ms (ease-in-out) in useFrame.
On completion attach all cubies back to the root and snap them: round
positions to the grid and round the 3x3 rotation matrix elements to
{-1,0,1} before rebuilding the quaternion — this keeps every turn exactly
on-grid. Ignore new moves while one is animating; auto-twist every 2s when
idle, and pointer down anywhere triggers an immediate twist (tick ref
pattern, no setState in the frame loop). Ambient 0.7 + key directional
1.1 + fill 0.35, drei ContactShadows, mono chip overlay counting twisted
layers.
```

### 23. Flip Clock  ·  trigger: auto

```
Create a React component with React Three Fiber: a 3D split-flap clock on
a dark #09090B canvas showing real local time as HH:MM:SS. Six digit tiles
(dark zinc-800 RoundedBox 0.64 x 0.94 x 0.07, radius 0.05, pitch 0.78) with
two blinking colon dot pairs between the pairs (small 0.07 boxes, zinc-400,
opacity pulsing 0.35-0.85 with |sin(t*PI)|). Each tile has a 1px black hinge
line across its middle and four stacked faces at z≈0.037-0.041: a static top
half-plane (0.58 x 0.42 at y +0.235), a static bottom half-plane (y -0.235),
a top flap plane hinged at y=0 (child of a pivot group, offset y +0.235) and
a bottom flap plane (offset y -0.235). Digit faces are CanvasTextures: draw
each glyph 0-9 once on a 128x188 canvas (white #FAFAFA, 148px monospace,
centered) and crop two 128x92 canvases (top/bottom halves) into shared
MeshBasicMaterials (transparent, toneMapped false). Per-digit state lives in
a refs array { shown, flipping, from, to, t0 }: every useFrame read new
Date() and when a digit differs from 'shown', start a two-phase flip —
phase A (240ms, ease-in): the top flap carrying the OLD top half falls
forward around the hinge, rotation.x 0 -> PI/2, while the static top shows
the NEW digit so it is progressively revealed; phase B (260ms, ease-out):
the bottom flap carrying the NEW bottom half swings from rotation.x PI/2
(horizontal, edge-on) down to 0, followed by a 140ms hinge bounce
(-0.09 rad * sin decay). On completion settle 'shown' to the new digit and
hide both flaps. Camera [0, 0.4, 5.4] fov 38 looking at [0, 0.1, 0],
ambient 0.5 + one directional 0.9. A frosted mono chip overlay (white/10
border, white/70 text) shows 'LOCAL TIME · HH:MM:SS' via a 500ms interval
with cleanup on unmount.
```

## Scroll animation (16)

### 24. Zoom Hero  ·  trigger: scroll

```
Create a React component called ZoomHero using React + Tailwind CSS + Framer Motion. All scrolling happens inside an internal scroll container (320px tall, overflow-y auto, overscroll-contain, thin 4px custom scrollbar) — never hijack page scroll. Inside it place a 2.5×-tall track (800px) with a sticky full-viewport panel. The panel holds a CSS-only landscape: a muted sky gradient (zinc/sage tones), a soft radial sun, and three mountain-silhouette layers drawn with clip-path polygons (light sage in back to deep zinc-green in front) plus a white mist gradient at the bottom. Drive useScroll({ container }) and scrub the landscape's scale from 1.25 to 1 via useTransform over scrollYProgress [0,1]. Overlay a centered title (small mono uppercase label + 2xl semibold Chinese title) that fades out and drifts -24px over progress [0,0.4], and a subtitle that fades in and rises 16px over [0.55,0.9]. Add a sticky 2px scroll-progress hairline at the top of the scroller and a "向下滚动" hint pill that fades out once progress passes 0.06. Transform/opacity only, 60fps.
```

### 25. Scroll Text Focus  ·  trigger: scroll

```
Create a React component called TextFocus using React + Tailwind CSS + Framer Motion. Render an internal scroll container (320px tall, overflow-y auto, overscroll-contain, thin custom scrollbar — never the page) holding a ~2.5×-tall padded column: a mono uppercase caption, then a paragraph of ~90 Chinese characters at 18px, font-medium, line-height 2. Split the text into per-character spans (a Char micro-component). Each Char calls useTransform on the shared useScroll({ container }) scrollYProgress, mapping its own slice [i/total, i/total + 1.5/total] to opacity [0.15, 1], so characters light up sequentially from faint grey to full zinc-950 ink as you scroll — the premium "read as you scroll" effect. Pure MotionValue bindings, zero re-renders. Include the sticky top progress hairline and the fading "向下滚动" hint pill.
```

### 26. Pinned Steps  ·  trigger: scroll

```
Create a React component called PinnedSteps using React + Tailwind CSS + Framer Motion. Inside an internal scroll container (320px, overflow-y auto, overscroll-contain, thin scrollbar) place a 3.5×-tall track (1120px) with a sticky split panel. Left: a mock UI card (rounded-xl, border, soft shadow, window dots, big mono word DRAFT/BIND/SHIP, accent bar in muted sage/khaki/zinc) that morphs between three variants with a 300ms opacity+scale crossfade. Right: a masked column of three step descriptions (title + one line) that glides vertically in three steps via useTransform on useScroll({ container }) scrollYProgress with pauses at each stop. Derive the active index from scrollYProgress with useMotionValueEvent (threshold-only setState); the active step is zinc-950, inactive zinc-300, with 300ms color transitions. Add three indicator dots on the right edge (active: zinc-950, scale-125). Top progress hairline + fading "向下滚动" hint included.
```

### 27. Zoom Through  ·  trigger: scroll

```
Create a React component called ZoomThrough using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern (320px overflow-y auto viewport, overscroll-contain, thin scrollbar, never page scroll) with a ~3× track (1000px) and a sticky centered stage on a zinc-50 background. Stack 4 white cards (230px wide, rounded-xl, border, soft shadow, big mono number 01–04 + Chinese title + one line) absolutely centered with fixed z-index (front card highest). For card i, map useScroll({ container }) scrollYProgress with useTransform: scale [ (i-1)/4, i/4, (i+1)/4 ] → [0.7, 1, 2.8] and opacity [(i-0.55)/4, i/4, (i+0.55)/4, (i+0.95)/4] → [0, 1, 1, 0], so each card grows from the depths, flies past the camera and fades, revealing the next; the last card stops at scale 1 and stays. Smooth scrub, transform/opacity only. Include the top progress hairline and fading "向下滚动" hint.
```

### 28. Scroll Timeline  ·  trigger: scroll

```
Create a React component called Timeline using React + Tailwind CSS + Framer Motion. Render an internal scroll container (320px, overflow-y auto, overscroll-contain, thin custom scrollbar — page scroll never hijacked) holding an 880px-tall relative column. Down the center: a 1px zinc-200 hairline, and a zinc-950 fill line whose scaleY (origin-top) is bound directly to useScroll({ container }) scrollYProgress so the ink grows top→bottom with scroll. Place 5 milestone nodes (2021–2025: mono year, semibold Chinese title, one-line description) at 8%/29%/50%/71%/92% of the track, alternating left/right of the line (cards w-[calc(50%-22px)], small white bordered cards with soft shadow). Each node is a micro-component mapping progress around its threshold: card opacity 0→1 and scale 0.8→1 over [at-0.07, at] (transform-origin toward the line), and a centered dot on the line that scales 0.5→1 and fills from white to #09090b over [at-0.04, at]. Top progress hairline + fading "向下滚动" hint. Transform/opacity only.
```

### 29. Scroll Velocity  ·  trigger: scroll

```
Create a React component called ScrollVelocity using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern: a 320px overflow-y auto viewport (overscroll-contain, thin custom scrollbar — never hijack page scroll) containing a 1000px track with a sticky full-viewport white panel. Inside the panel render a big-type marquee: a w-max flex strip holding TWO identical copies of the phrase '滚动越快 · 我越快 · ' repeated 4× at 28px font-semibold tracking-tight, alternating solid zinc-950 and zinc-300 spans. Drive it with a baseX MotionValue advanced in useAnimationFrame at a constant 0.0125 percent/ms, wrapped into [-50%, 0%) via a local wrap helper so the two copies loop seamlessly. Multiply the frame step by a velocity boost: useVelocity(useScroll({ container }).scrollYProgress) → useSpring({ damping: 50, stiffness: 400 }) → useTransform(v => 1 + min(|v| * 6, 14)), so flicking the scroller instantly accelerates the marquee up to 15× and it springs back to cruise speed when you stop. Also derive skewX from the smoothed velocity over [-2, 0, 2] → [-8deg, 0, 8deg] (clamp) and a small velocity meter bar (w-16 h-0.5 zinc-200 track, zinc-950 fill scaleX = min(|v|/1.5, 1), origin-left) in the top-right corner next to a mono uppercase 'SCROLL VELOCITY' label. Add a bottom caption '在容器内快速滑动 —— 我会跟着加速并倾斜', the sticky top progress hairline and the fading "向下滚动" hint pill. Transform/opacity only, 60fps.
```

### 30. Clip Reveal  ·  trigger: scroll

```
Create a React component called ClipReveal using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern: a 320px overflow-y auto viewport (overscroll-contain, thin custom scrollbar, page scroll untouched) with an 800px track and a sticky full-viewport panel on white. The panel holds a CSS-only "photograph" of a valley: a sage sky gradient (linear-gradient 180deg #e6ede4 → #f2efe2 → #faf9f4), a soft radial cream sun top-right, three full-width mountain-ridge layers drawn with clip-path polygons filled back-to-front #bccabc / #8ba08c / #49564c, and a white mist gradient at the bottom. Wrap the photo in an absolutely-positioned inset-0 motion.div whose clipPath is scrubbed via useTransform on useScroll({ container }) scrollYProgress from 'inset(45% 42% 45% 42% round 12px)' to 'inset(0% 0% 0% 0% round 12px)' over [0.08, 0.62] — it starts as a thin center strip and expands to full bleed. Inside the clip, scale the scene 1.18 → 1 over the same range for subtle parallax. Overlay a bottom-left caption (mono uppercase 'VALLEY · 山谷' in white/80, semibold white title '揭幕时刻', one white/70 line) that over progress [0.52, 0.8] fades 0→1, rises 16px→0 and sharpens filter 'blur(8px)'→'blur(0px)'. A small mono 'CLIP REVEAL' label top-left fades out over [0.05, 0.2]. All useTransform input ranges strictly increasing within [0,1]. Include the sticky top progress hairline and the fading "向下滚动" hint.
```

### 31. Stats Count  ·  trigger: scroll

```
Create a React component called StatsCount using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern: a 320px overflow-y auto viewport (overscroll-contain, thin custom scrollbar — never page scroll) with a 700px padded column. Top: a mono uppercase caption 'METRICS · 2025' and one grey line '向下滑动，数字开始计数。'. After a 240px gap, render a 3-column grid of stat cards (rounded-xl, 1px zinc-200 border, white bg, p-3): '128 项目交付', '99.9% uptime 可用性', '42k 活跃用户' — big mono semibold numbers (24px) with smaller zinc-500 suffixes. Back each number with a useMotionValue(0); render it via useTransform(v => v.toFixed(decimals)) as a MotionValue child of motion.span so counting never re-renders. Use useMotionValueEvent on useScroll({ container }) scrollYProgress to setState fired=true exactly once when progress > 0.32 (stats fully in view); an effect then calls animate(mv, target, { type: 'spring', stiffness: 70, damping: 20 }) for the three values, stopping on cleanup. Under each number a label (11px zinc-500) and a 3px zinc-100 track whose zinc-950 fill springs scaleX 0 → 0.86 / 0.99 / 0.62 (origin-left, stiffness 90 damping 20, staggered 120ms) when fired. End the column with a centered '— 数据统计完毕 —' caption. Top progress hairline + fading "向下滚动" hint included.
```

### 32. Tracing Beam  ·  trigger: scroll

```
Create a React component called TracingBeam using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern: a 320px overflow-y auto viewport (overscroll-contain, thin custom scrollbar — page scroll never hijacked) holding a 900px article. The article (pl-16) has a mono uppercase caption, a semibold Chinese title, one intro line, then 4 sections, each with a small zinc-950 heading bar and 2–4 rounded placeholder text bars (h-2, zinc-200, varied widths) plus one bordered image placeholder block. Sticky beside it (pointer-events-none sticky top-0 h-0 wrapper, absolutely positioned at left-2 top-5) render a 40×280 rail: an SVG viewBox '0 0 40 280' with an S-curve path ('M 20 4 C 36 44, 4 76, 20 108 C 36 140, 4 172, 20 204 C 34 234, 8 254, 20 276') drawn twice — a zinc-200 track and a zinc-950 beam whose pathLength is bound directly to useScroll({ container }) scrollYProgress so the ink draws with scroll. Ride a glowing dot on the path head: a wrapper div with a blurred zinc-950/25 halo plus a 8px zinc-950 core, positioned by reading path.getTotalLength()/getPointAtLength(progress * len) inside useMotionValueEvent and writing the translate transform straight onto the element — zero re-renders. All useTransform input ranges strictly increasing within [0,1]. Include the sticky top progress hairline and the fading "向下滚动" hint.
```

### 33. Container Scroll  ·  trigger: scroll

```
Create a React component called Tilt3D using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern: a 320px overflow-y auto viewport (overscroll-contain, thin custom scrollbar, never page scroll) with a 680px track and a sticky full-viewport centered stage. Above the card, a title block (mono uppercase 'PRODUCT LAUNCH' caption + semibold Chinese title) drifts y 0 → -44 and fades opacity 1 → 0 over progress [0, 0.35]. Below it, wrap a 280px mock app screenshot card in a div with style perspective 900px; the card itself is a motion.div with transformStyle preserve-3d whose rotateX maps scrollYProgress [0.08, 0.6] → [24, 0] degrees, scale [0.88, 1] and y [24, 0] — it starts tilted back like a product-launch hero and flattens to a straight-on view as you scroll. The screenshot is pure CSS: a window chrome bar (zinc-50, three zinc-300 dots, a zinc-200 address pill), then a flex body — a 56px sidebar (zinc-50, stacked bars, one zinc-300 active) and a main pane with a zinc-800 title bar, two zinc-200 text bars and three small gradient thumbnails (zinc-100 → zinc-300). Rounded-xl, 1px zinc-200 border, soft shadow-xl. All useTransform ranges strictly increasing inside [0,1]; transform/opacity only. Top progress hairline + fading "向下滚动" hint included.
```

### 34. Line Mask Reveal  ·  trigger: scroll

```
Create a React component called LineRevealScroll using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern: a 320px overflow-y auto viewport (overscroll-contain, thin custom scrollbar — never hijack page scroll) with a 760px track and a sticky full-viewport padded panel (px-9). Center a mono uppercase 'LINE BY LINE' caption, then six lines of Chinese text at 19px font-medium tracking-wide zinc-950. Each line is wrapped in its own overflow-hidden mask div (py-0.5); the inner motion.p binds useScroll({ container }) scrollYProgress via useTransform over its own strictly-increasing slice — line i maps [0.06 + i*0.13, 0.06 + i*0.13 + 0.16] to y ['110%', '0%'], plus filter 'blur(6px)' → 'blur(0px)' over the last two-thirds of the slice and opacity 0 → 1 over the first 0.04 — so lines surface one after another, rising out of the mask while the blur clears (distinct from per-character opacity lighting). End with a faint mono footnote '06 LINES · MASKED REVEAL'. Pure MotionValue bindings, zero re-renders, clamp default on. Top progress hairline + fading "向下滚动" hint included.
```

### 35. Sticky Gallery  ·  trigger: scroll

```
Create a React component called StickyGallery using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern: a 320px overflow-y auto viewport (overscroll-contain, thin custom scrollbar, page scroll untouched) with a 1000px track and a sticky full-viewport split panel (flex, items-center, gap-6, px-8). Left column (w-28): three rows '01 晨曦' / '02 正午' / '03 暮色' (mono 11px number + 15px Chinese title); derive the active index from useScroll({ container }) scrollYProgress via useMotionValueEvent (thresholds 0.36 / 0.69, setState only on change) — the active row is zinc-950, translate-x-1, title scale-110 semibold; inactive rows are zinc-300, all with 300ms transitions. Under the list a one-line caption swaps with the active scene. Right: a relative h-[220px] flex-1 stage stacking three absolutely-positioned scene cards (rounded-lg, 1px zinc-200 border, overflow-hidden) filled with muted gradients — dawn (linear 160deg #f6ece2 → #d9d4cf), noon (#eef1f3 → #c6cdd2), dusk (#e4dde6 → #9d97a8) — plus a white/50 horizon hairline, a soft white blurred sun disc and a mono corner label. Crossfade with useTransform on scrollYProgress: scene 0 visible [0, 0.3] then fades [0.3, 0.42] → 0; scene 1 [0.3, 0.42] in, [0.63, 0.75] out; scene 2 fades in [0.63, 0.75] and stays — all ranges strictly increasing within [0,1]. Add slow parallax: each card scale 1.08 → 1 and y 14 → -14 across its visible span. Top progress hairline + fading "向下滚动" hint included.
```

### 36. Chapter Progress  ·  trigger: scroll

```
Create a React component called ChapterProgress using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern: a 320px overflow-y auto viewport (overscroll-contain, thin custom scrollbar — page scroll never hijacked) with an 880px content column (pl-24, space-y-16) of four chapter sections: mono uppercase 'CHAPTER 01–04' caption, a 19px semibold Chinese title (起点 / 跋涉 / 转折 / 抵达), one zinc-500 line, and three zinc-100 placeholder text bars. Sticky on the left (pointer-events-none sticky top-0 h-0 wrapper, rail absolutely positioned left-6 top-5): a 280px-tall 1px zinc-200 vertical line with a zinc-950 fill whose scaleY (origin-top) is bound directly to useScroll({ container }) scrollYProgress so the ink grows downward with scroll. Overlay four circular markers (h-7 w-7, rounded-full, border, white bg, Chinese numerals 壹/贰/叁/肆) evenly spaced along the line (justify-between). Derive the active chapter from scrollYProgress via useMotionValueEvent (thresholds 0.28 / 0.52 / 0.76, setState only on change): the active marker is scale-125, border-zinc-950, text-zinc-950; inactive are border-zinc-200 text-zinc-300 — 300ms transitions. Section titles also shift zinc-300 → zinc-950 when their chapter is active. Top progress hairline + fading "向下滚动" hint included.
```

### 37. Rising Tide  ·  trigger: scroll

```
Create a React component called RisingTide using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern (320px overflow-y auto viewport, thin custom scrollbar, progress hairline + fading '向下滚动' hint — page scroll never hijacked) with an 1100px track and a sticky top-0 h-[320px] full-bleed harbor scene. Sky: vertical gradient #fafafa → #e4e4e7 with a pale amber sun disc (blur-[1px], 50% alpha) top-right. Skyline: a bottom-anchored flex row of twelve buildings (heights 40–120px, alternating #d4d4d8 / #c3c3ca) whose windows are two repeating-linear-gradients (horizontal + vertical 7–9px white bands at ~50% alpha). The tide: a bottom-anchored water layer whose height is useTransform(scrollYProgress, [0,1], ['6%','84%']), filled with a translucent vertical gradient (rgba(147,180,205,.72) → rgba(84,118,148,.82)) so drowned buildings visibly dim through the water; its waterline is an SVG wave (800×8 viewBox, repeating quadratic humps, w-[200%], CSS keyframes translateX 0→-50% over 5s, infinite linear) in rgba(147,180,205,.95). Riders pinned to the same waterline MotionValue (style bottom): a white paper boat at left 26% (border-triangle sail + clip-path zinc-800 hull, bobbing y [0,-3,0] + rotate [-3,2.5,-3] over 2.4s) and two amber-400 buoys at 12% / 62% with offset bob phases (1.9s / 2.4s). Depth gauge at right-4: a 224px 1px zinc-300 vertical ruler with five tick marks, a zinc-950 marker riding the same 6%→84% mapping, and a mono tabular-nums readout 水位 0.0–4.2m synced via useMotionValueEvent (setState only when the rounded string changes). Bottom-left phase chip (white/85 backdrop-blur pill, mono index + Chinese text) switches at progress 0.22 / 0.5 / 0.8: 涨潮开始 · 水漫过堤岸 → 街道沉没 · 只余楼身 → 深水区 · 屋顶相继消失 → 潮汐顶点 · 一片汪洋. All motion transform/height-based, zero layout thrash.
```

### 38. Combination Lock  ·  trigger: scroll

```
Create a React component called CombinationLock using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern (320px overflow-y viewport, custom thin scrollbar, progress hairline + fading scroll hint) with an 1100px track and a sticky centered 320px scene. The safe: a 176×176 rounded-2xl zinc-100 door (1px zinc-200 border, soft 12px/32px shadow) in a perspective-900 wrapper, swung open at the end with rotateY 0 → −104 (useTransform on scrollYProgress over [0.88,1], transformOrigin left, backface-visibility hidden) revealing a zinc-950 interior (FolderOpen icon, mono 'ARCHIVE · 1987', 机密卷宗, and an emerald 'UNLOCKED' chip fading in past progress 0.92). The dial is a 128px SVG: 60 tick marks (major every 6th, zinc-500/zinc-200), numerals 0–9 on a 41px radius (10px mono zinc-500), and a zinc-900 center knob; rotation = useSpring(useTransform(progress, [0,.22,.32,.5,.6,.78,.86], [0,-612,-612,-72,-72,-540,-540]), stiffness 110 damping 15) so the dial spins 1.7 turns to 7, reverses a full turn to 2, settles back on 5 — each dwell landing with a soft spring overshoot like a real detent. A fixed triangle marker sits at 12 o'clock. Below the dial, three readout chips (24px rounded-md) start as '·' on zinc-300 borders and flip to white-on-zinc-950 digits 7 / 2 / 5 when progress passes 0.2 / 0.48 / 0.76 (derive via useMotionValueEvent, setState on change only). Bottom-left caption chip narrates: 滚动 · 旋转刻度盘 → 第一位确认 — 7 → 第二位确认 — 2 → 第三位确认 — 5 → 咔哒 — 保险柜开了.
```

### 39. Domino Run  ·  trigger: scroll

```
Create a React component called DominoRun using React + Tailwind CSS + Framer Motion. Use the internal-scroll-container pattern (320px overflow-y viewport, thin custom scrollbar, progress hairline + fading scroll hint) with a 1000px track and a sticky 320px stage. Nine dominoes stand on a 1px zinc-200 baseline (bottom-16, px-4 stage): each is 14×64px, rounded-[3px], zinc-900 with a single white pip dot at center, spaced 30px apart starting at left 20px, z-index increasing left→right so each fallen domino lies on the next. Tipping: domino i maps scrollYProgress [0.05 + i·0.082, +0.075] → rotate 0 → 66° (transformOrigin '100% 100%', pivoting on its bottom-right edge), smoothed by useSpring (stiffness 420, damping 13) so it overshoots and wobbles as it slaps down; overlapping windows make the chain continuous. A live counter pill (top-left, mono uppercase, tabular-nums) reads 已倾倒 n / 9, derived via useMotionValueEvent (a domino counts fallen at 40% through its window; setState on change only). At the end of the run (62px past the last domino): a 36px circle button with a Bell icon — past progress 0.82 it turns amber (amber-50 bg, amber-500 icon) and swings rotate keyframes [-22,15,-9,5,0] over 900ms pivoting from its top, two expanding amber sound-ripple rings (scale 0.5→1.9 fade, 180ms apart), and a '叮!' zinc-950 pill pops above it with a spring. Scrolling back below 0.5 resets the bell. Bottom-left phase chip: 滚动 · 推倒第一块 → 连锁反应进行中… → 势不可挡 → 全部倒下 — 铃声为证.
```

## Animated backgrounds (19)

### 40. Gradient Mesh  ·  trigger: auto

```
Create a React gradient-mesh background: four large radial-gradient color
blobs (#C7D2FE, #FBCFE8, #A7F3D0, #FDE68A, ~45% radius) drifting along
slow elliptical paths (periods 18/23/29/31s), blurred 60px, blended with
mix-blend-mode multiply over a white base. Pure CSS keyframes, GPU-friendly
(transform only). Use as an absolute inset-0 -z-10 page background.
```

### 41. Dot Grid  ·  trigger: move

```
Create a React breathing dot-grid background with CSS: a repeating radial-
gradient dot pattern (24px spacing, 2px dots, zinc-300) whose opacity
breathes in a radial wave from the center (6s period). Add a second, darker
dot layer revealed only near the cursor via a radial-gradient mask following
CSS variables --x/--y (radius 120px, dots turn zinc-900). Absolute inset-0
background layer.
```

### 42. Aurora  ·  trigger: auto

```
Create a React component called Aurora using React + Tailwind CSS + Framer Motion. A full-bleed absolutely positioned container with a deep navy background (#0B1020) and overflow-hidden. Inside, render 3 large blurred blobs as motion.divs: each is a rounded-full div sized ~50–60% of the container, background radial-gradient(circle, color 0%, transparent 70%) with filter blur(40px), colors rgba(168,85,247,0.35) purple, rgba(56,189,248,0.32) sky blue, rgba(52,211,153,0.30) green. Animate each blob's x and y between gentle offsets (roughly -12% to 22% of the container) on infinite easeInOut loops with different durations (14s, 18s, 16s) so the light fields drift and overlap like a slow aurora. Animate only transform properties for GPU-friendly motion.
```

### 43. Noise Waves  ·  trigger: move

```
Create a React noise-waves background on Canvas 2D over white: five
horizontal wave paths, each the sum of two sine layers (amplitude 12-28px,
wavelength 200-400px, speeds 0.2-0.5/s, distinct phases), stroked at 1.5px
in black at 6-14% opacity, spread vertically across the middle band. Waves
flow slowly sideways; the cursor's y-position subtly scales the middle
waves' amplitude (±30%). rAF loop, pause offscreen, resize-aware.
```

### 44. Flicker Grid  ·  trigger: auto

```
Create a React component called FlickerGrid using React + plain Canvas 2D (no extra libraries) over a white base. Draw a grid of small squares (16px cells, 2px gap) in zinc-900 (#18181B) whose resting opacity is 0.04. Continuously pick random cells and fade each one up to a peak opacity of 0.25-0.5 and back with a smooth sine in/out over a random 1-3s duration, keeping roughly 6% of all cells animating at any time — a calm digital rain of tiles, not flashy. Apply a subtle radial falloff so cells near the center are livelier (full intensity) than the edges (~35%). The canvas fills its container (absolute inset-0, DPR-aware sizing via ResizeObserver, clamp DPR to 2). Pure rAF loop at 60fps; clean up the loop and observer on unmount.
```

### 45. Spotlight Grid  ·  trigger: move

```
Create a React component called SpotlightGrid using React + Tailwind CSS (pure CSS, no canvas, no state re-renders on pointer move). A full-bleed absolute inset-0 container over white renders two stacked layers of the same dot grid (small dots at intersections, 28px spacing, built with a repeating radial-gradient background). The base layer uses zinc-200 dots; the top layer uses slightly larger zinc-800 dots and is revealed only through a radial-gradient mask (circle 180px) centered on the pointer. The mask position follows CSS variables --x/--y updated directly via el.style.setProperty in a pointermove handler (initialize offscreen at -9999px, reset on pointerleave) so moving the mouse never triggers a React re-render — Linear.app-style precision feel. Set both maskImage and WebkitMaskImage.
```

### 46. Liquid Ripple  ·  trigger: move

```
Create a React component called LiquidRipple using React + plain Canvas 2D (no extra libraries) over a zinc-50 base. Render a fine dot grid (24px spacing, 1.5px dots, zinc-400 at 40% resting opacity). Behind it run a simple water-ripple simulation: a 2-buffer heightfield on a coarse grid (6px cells) using the classic algorithm next = (average of 4 neighbors) - previous, damped by 0.985 per frame so waves decay to rest. Moving the pointer injects a gentle drop (radius 2 cells, strength ~2, throttled to one per 10px of travel); clicking injects a big splash (radius 4 cells, strength ~9). Each frame, sample the wave height at every dot and translate the dot vertically by height × 3.5 (clamped ±12px), raise its opacity by |height| × 0.22 (max +0.6) and its radius by up to +1.2px — calm, tactile, addictive. Canvas fills its container (absolute inset-0, DPR-aware sizing via ResizeObserver, clamp DPR to 2). Pure rAF loop at 60fps; clean up the loop and observer on unmount.
```

### 47. Matrix Rain  ·  trigger: auto

```
Create a React component called MatrixRain using React + plain Canvas 2D (no extra libraries) over a zinc-950 base. An elegant, RESTRAINED matrix rain: columns of tiny 10px monospace glyphs (half-width katakana + digits, 14px column width, 12px row height). Each frame, fill the canvas with translucent black rgba(9,9,11,0.08) so old glyphs fade into trails. Active columns advance their head at only 1.5-3 rows per second (delta-time based), drawing the head glyph in soft white at 80% opacity and the glyph one row behind in zinc-500; only ~60% of columns are ever active, and finished columns respawn at a random negative offset with a fresh random speed. Draw a glyph only when the head crosses into a new row so the fall stays slow and crisp — a whisper of the matrix, not a seizure. Canvas fills its container (absolute inset-0, DPR-aware sizing via ResizeObserver, clamp DPR to 2); clean up the rAF loop and observer on unmount.
```

### 48. Parallax Orbs  ·  trigger: move

```
Create a React component called ParallaxOrbs using React + Tailwind CSS (pure CSS/transforms, no canvas, no state re-renders on pointer move). Over a zinc-50 base, render 5 large absolutely positioned orbs (40-56% of the container, rounded-full) with soft radial-gradient fills in muted ~30%-saturation tones — sand hsl(38,32%,74%), sage hsl(140,22%,72%), sky hsl(205,38%,74%), rose hsl(350,38%,78%), lilac hsl(268,32%,78%) — each with filter blur(40px), sitting behind a small mock heading + button overlay. Each orb has a different depth factor (0.02, 0.04, 0.06, 0.08, 0.10): on pointermove compute the pointer offset from the container center, and in a rAF loop lerp each orb's current translation toward factor × offset with a 0.05 smoothing step, writing translate3d directly to el.style.transform (refs, never setState) so near orbs trail further than far ones — a subtle multi-plane depth effect. Reset targets to 0 on pointerleave; cancel the loop and listeners on unmount.
```

### 49. Day Night Cycle  ·  trigger: auto

```
Create a React component called DayNight using React + Tailwind CSS with scoped CSS keyframes (inline <style> tag, 16s linear infinite cycle). Stack four absolutely positioned sky layers and crossfade them with opacity keyframes: dawn (soft peach linear-gradient #FCE9D8 → #F5AE8B, visible 0-25%), noon (pale sky #D9ECF9 → #F1F8FD, 25-50%), dusk (warm violet #B99BD6 → #F0A184, 50-75%), night (deep zinc-950 #09090B → #17171B, 75-100%) with ~8% crossfade overlaps so colors interpolate smoothly. Add a stars layer (tiny 1-1.5px white radial-gradient dots scattered over the upper half) that fades in only during night. A small sun disc (24px, radial #FDE9C8 → #F9B45C with a warm box-shadow glow) sits at the top of a full-size arm whose transform-origin is 50% 150% — rotating the arm from -78deg to 78deg sweeps the sun across the sky in an arc, fading in/out near the horizons during the dawn→dusk half; a smaller moon (20px, #FAFAFA → #D4D4D8) does the same during the night quarter. Transform-only animation. Place mock content (small heading + outline button) on top with mix-blend-difference and white text so the foreground automatically reads dark on light skies and light on the night sky.
```

### 50. Flickering Grid  ·  trigger: auto

```
Create a React component called FlickeringGrid using React + Tailwind CSS + scoped CSS keyframes (no canvas). Draw a regular square grid (36px cells, 1px lines at rgba(24,24,27,0.05) via two repeating linear-gradient backgrounds) over white. Every ~420ms spawn 1-2 random cells — small rounded squares inset 3px inside a grid cell, fill rgba(113,113,122,alpha) with a random peak alpha 0.18-0.48 — that each play a one-shot CSS pulse keyframe (opacity 0 to 1 at 42% back to 0, with a subtle scale 0.7 to 1 to 0.85) over a random 0.9-2.5s duration, then get pruned from state; cap ~16 cells alive, like distant city lights flickering. Measure the container with a ResizeObserver to compute grid columns/rows. Overlay a centered mock heading (zinc-900 title plus a small mono caption, pointer-events-none) to prove foreground text stays readable over the effect. Honor prefers-reduced-motion.
```

### 51. Lamp  ·  trigger: click

```
Create a React component called Lamp using React + Tailwind CSS + Framer Motion (Aceternity Lamp effect, inverted to a restrained monochrome). On a zinc-950 stage, place a thin horizontal light line at ~24% from the top: a 1px-tall div (62% width, max 340px) with background linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent), expanding with scaleX 0.2 to 1, plus a small bright blurred core (3px, 64px wide, white, blur 2px, box-shadow 0 0 12px 2px rgba(255,255,255,0.6)) at its center. From the line, a conic light cone unfolds downward: a div (width 80%, height 60% of the stage, transform-origin top) with background conic-gradient(from 165deg at 50% 0%, transparent 0deg, rgba(244,244,245,0.16) 13deg, rgba(244,244,245,0.30) 15deg, rgba(244,244,245,0.16) 17deg, transparent 30deg), blurred 10px, animating scaleY 0.15 to 1 with opacity over 0.7s, ease [0.16,1,0.3,1]; add a wide soft radial halo (blur 24px, white at 26% alpha) behind the line. Below, the word 'LAMPLIGHT' in light-weight zinc-100 with 0.45em letter-spacing and a soft white text-shadow floats up (y 16 to 0, opacity 0 to 1, 0.35s delay) after the cone opens. Clicking the stage toggles the lamp off and on, reversing every animation; keyboard accessible (Enter/Space). Compose per-element centering through Framer Motion style x: '-50%' instead of Tailwind translate classes so transforms never conflict.
```

### 52. Background Beams  ·  trigger: auto

```
Create a React component called BackgroundBeams using React + Tailwind CSS + inline SVG with declarative SMIL (Aceternity Background Beams, restrained monochrome). A full-bleed SVG (viewBox 0 0 800 500, preserveAspectRatio "none", absolute inset-0) over a white base holds 5 gently S-curved paths dropping from the top edge to the bottom (e.g. M 90 -10 C 150 130, 40 300, 110 510), stroked 1px in zinc-200 (#E4E4E7) with vector-effect non-scaling-stroke. Along each path travels a short bright pulse — a 2.6px zinc-400 dot wrapped in a 9px rgba(161,161,170,0.12) halo — driven by animateMotion with an mpath reference, looping on staggered durations 4.2-6.9s with negative begin offsets so the phases never align. Pair each animateMotion with an opacity animate (values 0;1;1;0, keyTimes 0;0.12;0.85;1, same dur/begin) so pulses fade in at the top and out at the bottom. No JS, no rAF, no timers. Overlay a centered mock heading (zinc-900 title + mono caption, pointer-events-none) for readability.
```

### 53. Topo Flow  ·  trigger: move

```
Create a React component called TopoFlow using React + plain Canvas 2D (no extra libraries) over a white base. A canvas fills its container (absolute inset-0, DPR-aware sizing via ResizeObserver, clamp DPR to 2). Define an analytic pseudo-noise height field h(x,y,t) = sin(x*0.011 + t*0.16) * cos(y*0.013 - t*0.11) + 0.6*sin((x+y)*0.007 + t*0.23) + 0.4*cos((x-y)*0.009 - t*0.19) plus a pointer hill: a gaussian bump (sigma 110px, amplitude 0.9) at the smoothed cursor (lerp 0.1) that eases in while the pointer is inside. Each frame draw 9 contour levels (thresholds evenly spaced over the field range) via marching squares on a 10px sampling grid: for each cell evaluate h at the 4 corners, look up the 16-case table, and stroke the interpolated line segment(s) in zinc-700 rgba(63,63,70, alpha) with alpha rising per level (0.05 -> 0.22) so ridges read darker than valleys; highlight every 3rd level slightly (0.28 alpha, 1.2px) like index contours on a map. Recompute each frame for a living topographic map. Pure rAF loop; clean up the loop, ResizeObserver and listeners on unmount.
```

### 54. Caustics  ·  trigger: auto

```
Create a React component called Caustics using React + plain Canvas 2D (no extra libraries). A deep water-blue canvas (#0B1B2A) fills its container (absolute inset-0, DPR-aware sizing via ResizeObserver, clamp DPR to 2). Simulate swimming-pool light caustics with a jittered Voronoi approach: scatter a grid of seed points (spacing 64px, each jittered ±22px, drifting slowly on individual sine orbits of 8-14px amplitude, periods 5-11s). Each frame, on a coarse render buffer (scale 0.25, ImageData), compute for each pixel the distances to the two nearest seeds (F1, F2) by checking only the 3x3 neighboring cells; intensity = clamp01(1 - (F2 - F1) / 26) ^ 2.6 — bright thin webs where seeds are equidistant. Map intensity to a pale aqua (140, 220, 210) tint added over the base, plus a faint vertical light gradient (deeper = darker). Upscale the buffer with drawImage (smoothing on) so edges stay soft. Slow, hypnotic, never flashy: cap intensity at 0.5 alpha. Pure rAF loop; clean up the loop and ResizeObserver on unmount.
```

### 55. Circuit Pulse  ·  trigger: auto

```
Create a React component called CircuitPulse using React + plain Canvas 2D (no extra libraries). A dark (zinc-950 #09090B) canvas fills its container (absolute inset-0, DPR-aware sizing via ResizeObserver, clamp DPR to 2). Generate a PCB-style trace network once per resize: from ~14 random edge points grow Manhattan walks (steps of 24-72px, 90-degree turns only, on a 12px grid, 6-14 segments each, reject moves that leave the canvas), storing each walk as a polyline with its total arc length. Render static traces as 1px strokes in zinc-800 rgba(39,39,42,0.9) with a small 3px via-pad ring (zinc-700) at each endpoint and each corner. Then run pulses: every 200-600ms spawn a pulse on a random trace — a 2.2px glowing dot (emerald-300 #6EE7B7 at 0.9 alpha, shadowBlur 10, shadowColor rgba(110,231,183,0.55)) with a 36px fading tail — travelling the polyline at 2.6-4.4 px/frame by arc length (walk segments with cumulative lengths), fading out over the last 12% of the trace; cap 8 concurrent pulses. Occasional pulse splits at a corner onto an intersecting trace (10% chance) for delight. Pure rAF loop; clean up the loop, ResizeObserver and timers on unmount.
```

### 56. Film Grain  ·  trigger: auto

```
Create a React component called FilmGrain using React + plain Canvas 2D (no extra libraries). A near-black canvas (#0C0C0E) fills its container (absolute inset-0, DPR-aware sizing via ResizeObserver, clamp DPR to 2). Pre-render 6 grain frames offscreen (144x144 tiles of random luminance noise, alpha 0.05-0.16 per speckle) and cycle them at 12fps via pattern fill over the whole canvas — the low frame rate is the charm, like projector judder. Add a slow-breathing vignette (radial gradient, edge alpha oscillating 0.32->0.44 over 7s), and sparse vertical scratches: 0-2 hairlines (rgba(255,255,255,0.05), 1px) that appear at a random x every 1.5-4s, jitter sideways ±2px per grain-frame, and vanish after 0.4-1.2s; every ~9s a 60ms dust flicker (small light blotches). Keep everything monochrome and subtle so foreground content stays readable. Pure rAF loop with time-based frame stepping; clean up the loop and ResizeObserver on unmount.
```

### 57. Rain Glass  ·  trigger: auto

```
Create a React component called RainGlass using React + plain Canvas 2D (no extra libraries). A misty slate gradient base (linear from #1B2430 to #0F141C) fills its container (absolute inset-0, DPR-aware sizing via ResizeObserver, clamp DPR to 2); paint it ONCE on an offscreen fog layer blurred by overlaid soft white haze (alpha 0.05). Droplets condense continuously: every 60-140ms spawn a droplet (radius 0.8-2.6px) at a random position; each droplet grows slowly (+0.006 px/frame) and is drawn as a tiny refracting lens — a radial-gradient circle (light rim at top-left rgba(255,255,255,0.5), dark rim bottom-right, body nearly clear showing the fog) so drops read as beads on glass. When two droplets overlap, merge them (area adds, keep the larger's position). When a droplet exceeds 4.2px radius it starts to slide: it wicks downward at speed proportional to r^2 with a drunken horizontal wander (perlin-ish sine wobble), leaving a cleared trail — stamp the droplet's path onto the fog layer with destination-out (radius r*0.9, alpha 0.5) so the fog behind the trail is wiped clear and slowly re-mists (repaint fog haze at alpha 0.008 per frame). Sliding drops shrink as they lose water (trail sheds 12% of volume per 40px) and die at r < 1.6px or the bottom edge. Cap 220 droplets. Pure rAF loop; clean up the loop and ResizeObserver on unmount.
```

### 58. Ripple Circles  ·  trigger: click

```
Create a React component called RippleCircles using React + Tailwind CSS + Framer Motion (Magic UI Ripple, click-triggered). The stage is an absolute inset-0 white container with cursor-pointer and role button. On pointerdown compute click coordinates via getBoundingClientRect and push a ripple {id, x, y} into state (cap at ~8 concurrent, slice off the oldest). Each ripple renders 3 thin concentric rings — motion.span h-24 w-24 rounded-full border border-zinc-400 positioned at left/top x/y — animating scale 0 → 3 with opacity 0.4 → 0 over 1.15s easeOut, staggered 150ms per ring (delay i*0.15). Center each ring with Framer Motion style x/y '-50%' (kept constant in both initial and animate) so centering never fights the scale. Prune the ripple from state in onAnimationComplete of the last ring. Rapid clicks stack freely. Add a centered pointer-events-none hint (zinc-900 title + mono 'CLICK TO RIPPLE' caption).
```

## Text animation (26)

### 59. Blur Fade In  ·  trigger: auto

```
Create a React component called BlurFadeIn using React + Tailwind CSS + Framer Motion. It receives a \
```

### 60. Letter Stagger  ·  trigger: hover

```
Create a React component with Framer Motion that animates each letter of a
headline with a springy stagger entrance: letters slide up 24px from opacity
0 using a spring (stiffness 300, damping 18) with a 0.04s stagger. Wrap each
letter in an inline-block span so transforms work. Replay the animation when
the user hovers the container. Tailwind for styling.
```

### 61. Typewriter  ·  trigger: auto

```
Create a React typewriter component with TypeScript. It cycles through an
array of phrases: types each character at 90ms intervals, pauses 1.6s when
complete, deletes at 40ms per character, then types the next phrase. Render
a blinking block cursor (2px wide, 530ms blink) after the text. Pure React
state + setTimeout, no libraries. Tailwind styling, monospace optional.
```

### 62. Text Scramble  ·  trigger: click

```
Create a React text-scramble component. When triggered, each character of
the target string cycles through random glyphs from the set "!<>-_\\\\/[]{}=+*^?#"
every 30ms, then locks into the correct character left-to-right, finishing
the full string in ~1.4s. Expose a trigger function and an optional
useInView auto-trigger. Monospace font, Tailwind styling.
```

### 63. Gradient Shine  ·  trigger: auto

```
Create a React shimmer-text component using CSS only: apply a linear
gradient (120deg, base color #09090B with a bright white band 30% wide) via
background-clip: text and transparent text fill, then animate
background-position from -150% to 150% over 2.5s with a 5s repeat delay.
Support triggering a single pass on hover. Tailwind + a small custom
keyframes utility.
```

### 64. Word Rotate  ·  trigger: auto

```
Create a React word-rotate component with Framer Motion: a fixed sentence
contains one rotating word that cycles through a list every 2.2s. Outgoing
word slides up and fades, incoming word slides in from below (both 0.4s
ease-in-out) inside a fixed-height overflow-hidden inline container with
AnimatePresence. Clicking advances to the next word immediately.
```

### 65. Wave Text  ·  trigger: auto

```
Create a React wave-text component: each letter of the string continuously
oscillates vertically (±8px) following a sine wave — phase offset per letter
index × 0.35, period 1.6s, plus a subtle scale 1→1.08 in sync. Implement
with requestAnimationFrame or Framer Motion animate loops. On hover, double
the wave speed, easing back on leave. Tailwind styling.
```

### 66. Sparkles Text  ·  trigger: auto

```
Create a React component called SparklesText using React + Tailwind CSS + Framer Motion. It renders a large headline (e.g. 40px, font-semibold, zinc-950) inside a relative inline-block wrapper, and continuously spawns tiny four-point star sparkles at random positions around and above the glyphs (x -6% to 106%, y -45% to 125% of the text box, sizes 10-22px). Each sparkle is a pure SVG 4-point star path (M12 0c.85 6.5 5.5 11.15 12 12-6.5.85-11.15 5.5-12 12-.85-6.5-5.5-11.15-12-12C6.5 11.15 11.15 6.5 12 0Z), colored warm amber #E8B04B with ~25% of sparkles in zinc-400 for variety. Spawn one sparkle every ~170ms via setInterval, cap concurrent sparkles at 12, and give each a full lifecycle of 0.8-1.5s: scale 0→1.15→1 with a rotate from -45deg offset toward its random base rotation, a mid-life twinkle (opacity dips to ~0.55 and back), then scale 0 + fade + extra 60deg rotation on exit. Wrap the sparkle list in AnimatePresence so removals animate out; remove each sparkle from state with a setTimeout matching its duration, and clean up all timers on unmount. Sparkles are pointer-events-none and aria-hidden; keep the headline itself accessible via aria-label. Animate transform and opacity only for 60fps.
```

### 67. Line Reveal  ·  trigger: auto

```
Create a React component called LineReveal using React + Tailwind CSS + Framer Motion. It renders a 3-4 line paragraph (15px, zinc-700, generous ~2x line-height) where every line is wrapped in its own overflow-hidden block-level mask. Each line's inner span animates with whileInView from { y: '100%', opacity: 0 } to { y: '0%', opacity: 1 } — duration 500ms, ease-out, with a 120ms stagger via per-line delay. Use viewport={{ once: true, amount: 0.6 }} so the reveal triggers crisply the first time the paragraph scrolls into view and never replays. The mask keeps each line fully hidden until its turn, producing an editorial, gallery-quality reveal. Animate transform and opacity only; keep the text selectable.
```

### 68. Letter Hover Bounce  ·  trigger: hover

```
Create a React component called LetterHover using React + Tailwind CSS + Framer Motion. It renders a word (e.g. 'MotionVault', 32px, font-semibold, zinc-950) with each letter as an inline-block motion.span so transforms work. Track the hovered letter index in state (onMouseEnter per letter, reset to null on container onMouseLeave). The hovered letter springs to scale 1.4, y -8px, and a slight rotate of ±6deg alternating by letter index parity; letters exactly one position away get 15% of that same displacement (scale ~1.06, y ~-1.2px, rotate ~±0.9deg) for a rubber-band pull, and all other letters stay at rest. Use a spring transition with stiffness 500 and damping 15 on every letter so both the jump and the return bounce feel physical. Cursor pointer on the container, will-change-transform on letters, animate transform only for 60fps.
```

### 69. Aurora Text  ·  trigger: auto

```
Create a React component called AuroraText using React + Tailwind CSS + Framer Motion. It renders large text (40px, font-semibold, tracking -0.02em) filled with a flowing low-saturation aurora gradient via background-clip: text: linear-gradient(90deg, #7DD3C0 soft teal, #93C5E8 sky, #C4B5E8 lilac, #E8B4C8 rose, wrapping back to #7DD3C0 at 100% for a seamless loop), with backgroundSize '300% 300%' and transparent text color. Animate backgroundPosition through ['0% 50%', '100% 50%', '0% 50%'] with Framer Motion — duration 8s, easeInOut, repeat Infinity — so the wash drifts slowly back and forth with no visible jump. Behind the text, render a duplicate absolutely-positioned aria-hidden copy with the same gradient and animation, at opacity 0.2 with a blur-md filter, as a barely-visible glow. Both copies live in a relative inline-block wrapper with an aria-label for accessibility. Smooth, dreamy, never garish; light background only.
```

### 70. Circular Text  ·  trigger: hover

```
Create a React component called CircularText using React + Tailwind CSS. It renders a short phrase (e.g. 'MOTION VAULT · 灵感库 · ', repeated enough times to fill the circumference) along a perfect circle using an SVG <textPath> on a circular <path> (viewBox 200x200, radius 78, monospace 11.5px, letter-spacing 0.16em, uppercase, fill zinc-950), with a small center icon (arrow-down inside a white bordered circle) sitting in the middle. Drive the rotation with requestAnimationFrame writing transform: rotate() directly to a ref'd wrapper — 360deg per 12 seconds at rest. Track a target speed multiplier in a ref (1 normally, 4 while hovered via onMouseEnter/onMouseLeave) and exponentially lerp the current speed toward the target each frame (factor ~dt * 3.2) so acceleration and deceleration feel like a record player spooling up, never abrupt. Clamp dt to 50ms, keep the loop in a single useEffect with cancelAnimationFrame cleanup, add will-change-transform, and animate transform only for 60fps. Monochrome (zinc-950 on light background), cursor pointer, aria-label on the container.
```

### 71. Rolling Counter  ·  trigger: click

```
Create a React component called RollingCounter using React + Tailwind CSS + Framer Motion. It shows a row of 2-3 stats (e.g. 52 收录效果 / 07 效果分类 / 6 交互方式): big mono digits (~44px, zinc-950) with a small 12px zinc-400 label under each. Each digit is an odometer column: an overflow-hidden viewport (height 56px) containing a vertical strip of digits 0-9 (each row 56px tall, flex-centered). On mount the strip springs from translateY 0 to translateY(-target * 56px) with a spring of stiffness 80 and damping 20, with a 100ms delay stagger between digit columns left-to-right, so numbers roll up from 0 like a slot machine settling. Trigger on entering the viewport (IntersectionObserver or mount gating), and replay on click: wrap the strips with a key derived from a run counter incremented by onClick on the container (role=button, keyboard Enter/Space support). The digits animate transform only; use will-change-transform. Light background, aria-label announces each stat value plus label.
```

### 72. Glitch Text  ·  trigger: hover

```
Create a React component called GlitchText using React + Tailwind CSS with a component-scoped <style> block. It renders one word ('GLITCH', monospace, 40px, medium, uppercase, tracking 0.08em, zinc-950) as three stacked layers: the base glyph plus two absolutely-positioned aria-hidden copies (inset-0) colored rose #F43F5E and sky #38BDF8, both at opacity 0 at rest. On hover a state class enables a 600ms burst that runs exactly once per hover (CSS animations, 1 iteration, default fill so everything reverts clean afterward): the rose copy shifts -3px (jittering to -6px), the sky copy +3px (to +6px), both at 0.6 opacity; each copy's visibility is chopped into 3-4 horizontal clip-path inset() slices that jump discretely using animation-timing-function steps(1, end) across 5 keyframes (e.g. inset(8% 0 72% 0) → inset(58% 0 12% 0) → inset(24% 0 52% 0) → inset(78% 0 4% 0)), and the base glyph gets a subtle ±2px translate jitter on the same steps() timing. At 100% every layer returns to opacity 0 / translate 0 so off-burst text is perfectly clean. Re-hovering replays the burst. Transform and opacity only, will-change-transform, light background.
```

### 73. Split Flap  ·  trigger: auto

```
Create a React component called SplitFlap using React + Tailwind CSS + Framer Motion. It mimics an airport split-flap departure board cycling through three words ('DESIGN' → 'MOTION' → 'CRAFT', padded to 6 columns with spaces). Each letter lives in a dark tile (40x56px, bg zinc-900, rounded-md, subtle inset top highlight + soft drop shadow) containing a white monospace 24px letter. On every word change each tile's letter is remounted (key includes word index + column) and animates with Framer Motion from rotateX -90deg + opacity 0.35 to rotateX 0 + opacity 1 — duration 450ms, ease [0.2, 0.7, 0.3, 1], transformOrigin center, backfaceVisibility hidden, parent tile gets perspective 400 — so the letter folds down around the board's middle like a physical flap. Add an 80ms delay per column for a left-to-right ripple, a 1px black/60 horizontal hinge line across the tile's vertical center, and a faint white gradient shading on the upper half. A setInterval cycles the word every ~3s (2s hold + flip time) with cleanup on unmount. Animate transform/opacity only, light page background, aria-label announces the current word.
```

### 74. Spotlight Text  ·  trigger: move

```
Create a React component called SpotlightText using React + Tailwind CSS. It renders a paragraph-sized sentence (28px, medium, tracking -0.01em, line-height 1.65, centered, e.g. '动效是界面的呼吸，让每一次交互都拥有生命。') twice in a relative wrapper: the base copy in zinc-300, and an absolutely-positioned identical top copy in zinc-950 that is revealed only inside a radial-gradient mask — mask-image (plus -webkit-mask-image): radial-gradient(circle 140px at var(--sx) var(--sy), black 0%, black 42%, transparent 100%). On pointermove, compute the pointer position relative to the container and write it to the --sx/--sy CSS custom properties directly on the element via ref + style.setProperty (NO React state per move — zero re-renders, 60fps); on pointerleave park the vars at -9999px so the spotlight turns off. Initialize both vars to -9999px. Add a small hint label '移动鼠标阅读' (11px mono, uppercase, tracking 0.14em, zinc-400, bottom center) that fades to opacity 0 over 500ms after the first pointer move (one state flip only). cursor-crosshair over the area, select-none on the text, light background, aria-label carries the full sentence since the top copy is aria-hidden.
```

### 75. Flap Board  ·  trigger: auto

```
Create a React component called FlapBoard using React + Tailwind CSS + Framer Motion. It mimics a Vestaboard / airport departure board cycling through three 8-column words ('DEPARTED' → 'ARRIVALS' → 'BOARDING') every 4s on a setInterval gated by an IntersectionObserver (pause off-screen, clean up on unmount). Each of the 8 columns is a dark tile (44x64px, bg zinc-900, rounded-md, inset white/8 top highlight + soft black drop shadow) holding a white monospace 26px glyph, with a 1px black/70 horizontal hinge line across the tile's vertical center and a faint white gradient shading on the upper half. On every word change each tile replays a vertical flap tween with Framer Motion — scaleY keyframes [1, 0, 1], duration 360ms, times [0, 0.5, 1], ease-in-out, remounted via a key containing the cycle tick + column index — with a 60ms delay per column for a left-to-right ripple. Mid-flip the glyph swaps: a setTimeout at ~42% of the tween shows one random glyph from 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&/', then at ~58% it lands on the target character, timed to the same per-column stagger. Above the board render a tiny caption 'FLIGHT BOARD · GATE 07' (11px mono, uppercase, tracking 0.22em, zinc-500). Dark zinc-950 preview background, animate transform/opacity only, aria-label announces the current word.
```

### 76. Decrypt Text  ·  trigger: hover

```
Create a React component called DecryptText using React + Tailwind CSS. It renders a monospace uppercase sentence (e.g. 'MOTION IS THE MESSAGE', 18-24px, font-medium, tracking 0.14em, zinc-950, centered) that starts fully readable. On mouse enter, a 30ms setInterval starts a decode run: each frame every non-space character is replaced by a random glyph from '!<>-_\\\\/[]{}=+*^?#@$%&' until it locks — characters lock left-to-right, each scrambling for ~8 frames with a 2-frame offset per position (lock frame = 8 + index * 2), so the plaintext crystallizes progressively like intercepted intel being decrypted. When the last character locks, clear the interval, restore the exact target string and keep it (leaving and re-entering replays the run; a run already in progress is not restarted). Guard the interval with a ref, clean it up on unmount. Under the sentence show a small status line (11px mono, uppercase, tracking 0.22em, zinc-400) reading 'HOVER TO DECRYPT' that switches to '— DECODED' once a run completes (single state flip). cursor-pointer, select-none, light background, role=button with an aria-label.
```

### 77. Text Pressure  ·  trigger: move

```
Create a React component called TextPressure using React + Tailwind CSS + Framer Motion. It renders one large word ('PRESSURE', 48-60px, semibold, uppercase, system sans font, zinc-950) as inline-block per-character spans. Track the pointer with two useMotionValue numbers (x, y relative to the container, parked at -9999 on pointerleave) smoothed by useSpring (stiffness 260, damping 26, mass 0.6) — onPointerMove writes px.set/py.set, NO React state, zero re-renders. Each character measures its own untransformed center once on mount (getBoundingClientRect relative to the container, stored in a shared ref array) and derives its style with useTransform over [sx, sy]: proximity = max(0, 1 - distance / 180px), then fontVariationSettings string interpolates 'wght' 400→900, fontStretch 100%→125%, and scaleX 1→1.12 as a width fallback for non-variable fonts. Bind all three via the motion.span style prop (fontVariationSettings, fontStretch, scaleX) so weight and width swell elastically around the cursor and relax as it moves away. cursor-crosshair, select-none, transform + font-variation-settings only, light background, container aria-label.
```

### 78. Orbit Text  ·  trigger: auto

```
Create a React component called OrbitText using React + Tailwind CSS. It typesets the phrase 'MOTION VAULT · INSPIRATION · ' around a circle WITHOUT SVG textPath: split into characters and absolutely position each at left-1/2 top-1/2 of a 216x216px relative wrapper with transform 'translate(-50%, -50%) rotate(i * (360 / len) deg) translateY(-88px)' (monospace 13px, font-medium, uppercase, zinc-950, space chars rendered as-is since the fixed angular step keeps spacing). Rotate the whole ring continuously at 360deg per 12s with a requestAnimationFrame loop (gated by IntersectionObserver, cancelAnimationFrame on cleanup) writing style.transform = rotate(angle) directly to a ref'd wrapper — no state. Track a target direction in a ref (+1 normally, -1 while hovered via onMouseEnter/onMouseLeave) and exponentially lerp the current direction each frame (factor ~dt * 4, dt clamped to 50ms) so the spin reverses like a turntable changing direction, never a hard cut. Place a small 8px rounded-full zinc-950 dot (logo mark, pointer-events-none) in the exact center. will-change-transform on the ring, cursor-pointer, light background, aria-label on the container.
```

### 79. Morphing Text  ·  trigger: auto

```
Create a React component called MorphingText using React + Tailwind CSS + Framer Motion. It cycles between two bold words ('灵感' ⇄ '动效', 64px, font-bold, tracking -0.02em, zinc-950) every 1.8s on a setInterval gated by an IntersectionObserver (pause off-screen, clean up on unmount). Both words are absolutely centered inside a fixed-size relative wrapper (e.g. 260x104px flex center) so their different widths never cause layout shift. Wrap the keyed motion.span in AnimatePresence initial={false} and cross-dissolve: incoming word animates from { opacity: 0, scale: 1.18, filter: 'blur(12px)' } to { opacity: 1, scale: 1, filter: 'blur(0px)' }, outgoing to { opacity: 0, scale: 0.85, filter: 'blur(12px)' } — duration 1.1s, ease [0.16, 1, 0.3, 1], so the dissolve finishes well inside the 1.8s cycle for a seamless, never-idle loop. whitespace-nowrap, will-change-transform, wrapper carries an aria-label of the current word; light background.
```

### 80. Aurora Flow  ·  trigger: auto

```
Create a React component called AuroraFlowText using React + Tailwind CSS + Framer Motion. It renders a large headline ('极光流动', 44px, font-bold, tracking -0.02em) filled with a slow LOW-SATURATION aurora gradient via background-clip: text: linear-gradient(90deg, #8ED4C4 muted teal, #9DC3E6 mist blue, #BFB0E4 dusty violet, wrapping back to #8ED4C4 at 100% so the sweep loops seamlessly), backgroundSize '300% 100%', transparent text color. Animate backgroundPosition through ['0% 50%', '300% 50%'] with Framer Motion — duration 6s, ease linear, repeat Infinity — one full uniform pass per cycle with no jump (the wrapped gradient makes 300% identical to 0%). Below the headline render a plain comparison line ('同一句话，静态灰的对照', 14px, zinc-400) plus a tiny mono caption 'STATIC · ZINC-400' (11px, uppercase, tracking 0.22em, zinc-300) so the aurora reads as even quieter by contrast. Saturation must stay low — never neon; light background only, aria-label on the headline.
```

### 81. Hyper Text  ·  trigger: auto

```
Create a React component called HyperText using React + Tailwind CSS. It renders 'HYPERDRIVE' in monospace (28px, font-medium, uppercase, tracking 0.18em) as per-letter inline-block spans of fixed 1.05em width so scrambling never shifts layout. When the component enters the viewport (IntersectionObserver hook) start a 20ms setInterval: for the first ~600ms every letter is a random glyph from 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*' colored zinc-400; then letters lock left-to-right with a 60ms stagger (lock time = 600ms + index * 60ms) into the correct zinc-950 character. Write textContent and toggle classes DIRECTLY through span refs — zero React state, no re-renders per frame; clear the interval when all letters are locked and on unmount. Below the word show a status line (11px mono, uppercase, tracking 0.22em, zinc-400) that reads 'SCRAMBLING…' during the run and '— ALL SYSTEMS LOCKED' after (via a ref, not state). Replay by remounting the component. Light background, paragraph carries an aria-label of the final word.
```

### 82. Vortex Text  ·  trigger: move

```
Create a React component called VortexText using React + Tailwind CSS + Canvas 2D. Fill the preview with a grid (62x46px cells) tiled with the word 'MOTION' (cell glyph = WORD[(row * cols + col) % 6], 13px JetBrains Mono 500, centered). Each frame (requestAnimationFrame gated by an IntersectionObserver, cancelAnimationFrame + ResizeObserver cleanup, DPR capped at 2, canvas sized via inline style absolute inset-0 100%x100%): compute each cell's distance to the cursor (pointermove on the canvas, pointerleave parks it at -9999); inside a 170px radius apply a smoothstep falloff s = f*f*(3-2*f) and push the glyph TANGENTIALLY around the cursor — offset = perpendicular(-dy, dx)/d * 24px * s — plus rotate up to 60deg * s. Targets spring toward zero when the cursor leaves (state += (target - state) * 0.14 per frame), so glyphs swirl and then settle back onto the grid. Color lerps zinc-400 (#A1A1AA) → zinc-950 (#09090B) by the same springed influence. Draw with ctx.save/translate/rotate/fillText/restore; no React state anywhere, cursor-crosshair, light background, container aria-label.
```

### 83. Line Shadow  ·  trigger: auto

```
Create a React component called LineShadowText using React + Tailwind CSS + Framer Motion. It renders 'SHADOW' at 72px, font-bold, tracking -0.02em, zinc-950, each glyph in a relative inline-block. Under every glyph render a fan of 12 hairline vertical lines (w-px, bg-zinc-950, flex row with 3px gap, absolutely positioned just below the baseline, centered on the glyph) wrapped in a mask-image linear-gradient(to bottom, black 35%, transparent 96%) so the fan fades out at its foot. Line heights vary from 34px at the edges to 56px in the middle of each fan (light-falloff profile). Every line is a motion.span with origin-top animating scaleY [0.25, 1, 0.25] and opacity [0.12, 0.65, 0.12] — duration 2.4s, ease-in-out, repeat Infinity, delay = charIndex * 0.16s + lineIndex * 0.06s — so the shadow grows downward and breathes in staggered waves, a print-plate illusion. transform (scaleY) and opacity only, will-change-transform, aria-label on the word, glyphs aria-hidden, light background.
```

### 84. Curved Loop  ·  trigger: auto

```
Create a React component called CurvedLoop using React + Tailwind CSS + SVG textPath. In a 640x160 viewBox define a shallow downward arc path 'M -60 34 Q 320 132 700 34' (fill none, unique id via useId). Render the phrase 'FIND INSPIRATION · MOTION VAULT · ' repeated 5 times inside a textPath (18px, JetBrains Mono, letterSpacing 0.06em, fill #09090B) plus a hidden single-unit text ruler. Measure the unit width once with getComputedTextLength (re-measure after document.fonts.ready), then run a requestAnimationFrame loop gated by an IntersectionObserver (cancelAnimationFrame on cleanup): offset = (offset + 55px * dt) % unit, writing startOffset = -offset directly on the textPath element via setAttribute — zero React state; the repeat count guarantees the text covers the path through the whole [-unit, 0] offset range so the wrap is seamless. Overlay two pointer-events-none gradient fades (w-20, from-zinc-50 to transparent) at the left and right ends of the arc. dt clamped to 50ms, svg carries an aria-label of the phrase, light background.
```

## Cards & hover (27)

### 85. 3D Tilt Card  ·  trigger: move

```
Create a React component called TiltCard using React + Tailwind CSS + Framer Motion. Render a white card (rounded-xl, 1px zinc-200 border, subtle shadow) centered inside a wrapper with CSS perspective 800px. Track the pointer position over the card with onPointerMove, normalizing it to [0,1] on both axes, stored in useMotionValue and smoothed with useSpring (stiffness 180, damping 22). Derive rotateX in [10deg, -10deg] from the Y axis and rotateY in [-12deg, 12deg] from the X axis via useTransform, applied to the card with transformStyle preserve-3d. Add a glare layer: an absolutely positioned motion.div whose background is a radial-gradient(circle at x% y%, rgba(255,255,255,0.9), transparent 55%) with the gradient center following the pointer (also via useTransform, no useState in the pointer path). On pointer leave, animate both axes back to 0.5 so the card springs back to flat. Inner content uses translateZ(28px) for depth.
```

### 86. Spotlight  ·  trigger: move

```
Create a React spotlight card: a dark card (zinc-900 on zinc-950) with a
radial-gradient spotlight (radius 220px, white at 8% opacity fading to
transparent) that follows the cursor via CSS custom properties --x/--y
updated on mousemove. Also brighten the 1px border near the cursor using a
masked gradient border. Smooth, GPU-friendly (transform/opacity only).
```

### 87. Glow Border  ·  trigger: auto

```
Create a React glow-border card: wrap the card in a pseudo-element border
(1.5px) painted with a conic-gradient (transparent → #6366F1 → transparent,
25% arc) whose angle rotates 360deg every 4s (use CSS @property --angle or a
rotating background layer masked to the border ring). Add a matching blurred
glow behind it at 0.4 opacity. On hover, speed up to 2s per revolution.
```

### 88. Magnetic  ·  trigger: move

```
Create a React magnetic card with Framer Motion: while the cursor is inside
the container, translate the card toward the cursor with distance-based
falloff (max 24px) using useMotionValue + useSpring (stiffness 200,
damping 18). On mouse leave, spring back to origin with a satisfying
overshoot. Apply the same magnetic effect at 0.5x strength to the card's
inner content for parallax depth.
```

### 89. Flip  ·  trigger: hover

```
Create a React flip card: on hover, rotate the card 180deg around the Y axis
(0.7s ease-in-out) with preserve-3d and backface-visibility hidden. Front:
white face with title; back: dark face (zinc-950, white text) with details.
Fall back to click-to-flip on touch devices. Pure CSS 3D transforms +
Tailwind.
```

### 90. Scroll Stack  ·  trigger: scroll

```
Create a React stacking-cards effect inside a scrollable container (320px,
overflow-y scroll). Four cards are position sticky at top 16px; as scroll
progress pushes a new card up, the covered card scales to 0.94 and dims to
brightness 0.96. Drive progress with GSAP ScrollTrigger using the container
as scroller (or a scroll handler + math). Each card: white, 1px border,
rounded-12, numbered 01-04.
```

### 91. Marquee  ·  trigger: auto

```
Create a React marquee component: two rows of small cards scroll
horizontally in opposite directions in a seamless infinite loop (duplicate
the track, animate translateX 0 → -50%, 40px/s equivalent). Pause smoothly
on hover via animation-play-state. Cards: white, rounded, 1px border, short
placeholder titles. Pure CSS keyframes, Tailwind.
```

### 92. Holo Glare  ·  trigger: move

```
Create a React component called HoloCard using React + Tailwind CSS + Framer Motion. Render a dark card (zinc-900, rounded-2xl, 1px zinc-800 border) centered inside a wrapper with CSS perspective 900px. Track the pointer over the card with onPointerMove, normalize to [0,1] on both axes into useMotionValue, and smooth with useSpring (stiffness 180, damping 22). Derive rotateX in [10deg, -10deg] and rotateY in [-10deg, 10deg] via useTransform, applied with transformStyle preserve-3d; on pointer leave, spring both axes back to 0.5. Layer a holographic glare: an absolutely positioned motion.div with mix-blend color-dodge whose backgroundImage is a soft spectrum linear-gradient at 115deg (transparent → pink/amber/mint/sky/violet at ~0.35 alpha → transparent), backgroundSize 250% 250%, and backgroundPosition counter-following the pointer via useTransform — never neon, always tasteful. Add a faint diagonal shine band: a rotated (20deg) motion.div with a white 12% linear-gradient streak whose translateX sweeps across the card with the pointer. Fade both glare layers in only while hovering (spring a hover MotionValue 0→1). Content stays minimal: small mono uppercase label, a short title, and a CSS-only orb (radial-gradient sphere with a 1px white/10 ring) floating at translateZ(30px).
```

### 93. Moving Border  ·  trigger: auto

```
Create a React component called MovingBorderCard using React + Tailwind CSS. Render a white card (288×176px, rounded-xl) with a minimal interior: a small mono uppercase label, a title, and a two-line muted description. Around it, a bright segment travels the rounded-rect perimeter endlessly: place an absolutely positioned SVG (viewBox matching the card size, inset-0, pointer-events-none) containing a single rect (1px inset, rx 11, fill none, pathLength 100, stroke #18181B zinc-900, strokeWidth 2, strokeLinecap round, strokeDasharray "14 86" for a short dash and long gap) and animate its stroke-dashoffset from 0 to -100 in a 4s linear infinite CSS keyframes loop. Duplicate the same SVG with strokeWidth 3, opacity 0.5 and a 4px blur as a soft glow copy trailing the crisp segment. Pause the animation with animation-play-state when the card scrolls out of view (IntersectionObserver). Isolate the looping SVG in a memoized micro-component. Pure CSS animation, transform-free, 60fps.
```

### 94. Quote Cycle  ·  trigger: auto

```
Create a React component called TestimonialCycle using React + Tailwind CSS + Framer Motion. Render a stack of three white quote cards (320×128px, rounded-xl, 1px zinc-200 border, soft shadow) auto-cycling every 3.5 seconds, driven by a setInterval that only runs while the component is in view (IntersectionObserver). On each cycle the front card exits downward (translateY +64px, rotate -4deg, fade out, 400ms, ease [0.16,1,0.3,1]) inside AnimatePresence with initial={false}; simultaneously the next card scales 0.95 → 1 and rises from the mid slot into the front slot, and the third card steps forward from the back slot (scale 0.9 → 0.95) — stagger the stack with y offsets 0/12/24px and z-index 10/20/30, remounting the back slots keyed by cycle index so they animate from their previous position. Each card shows: a large quote-mark icon (lucide Quote, filled, zinc-300), a two-line Chinese quote (line-clamp-2, relaxed leading), and a footer row with a gradient avatar circle (initial character), name, and role. Below the stack, small progress dots: the active dot stretches into a 16px zinc-950 pill, the rest stay 6px zinc-300 dots, transitioning over 300ms.
```

### 95. Tilt Parallax  ·  trigger: move

```
Create a React component called TiltParallaxCard using React + Tailwind CSS + Framer Motion. Render a white card (288×192px, rounded-2xl, 1px zinc-200 border, soft shadow, overflow hidden) centered in a wrapper with CSS perspective 900px. Track the pointer with onPointerMove, normalize to [-1,1] on both axes into useMotionValue, smooth with useSpring (stiffness 160, damping 20), and derive rotateX/rotateY in ±8deg via useTransform, applied with transformStyle preserve-3d; spring back to 0 on pointer leave. Inside, translate three layers at different depths, all bound to the same springs with no setState in the pointer path: a background layer (two soft blurred gradient blobs, indigo-200/60 and rose-200/60) moving at 0.3× (±9px, translateZ 0), a mid content card (white/85 backdrop-blur inner panel with skeleton lines) at 0.6× (±18px, translateZ 30px), and a foreground badge + title (black pill chip with mono uppercase text plus a semibold title) at 1.0× (±30px, translateZ 60px). Finish with a soft glare sweep: an absolutely positioned motion.div whose radial-gradient highlight (white 0.85 fading to transparent at 55%) follows the pointer via useTransform, sitting at translateZ 80px.
```

### 96. Swipe Match  ·  trigger: move

```
Create a React component called SwipeCards using React + Tailwind CSS + Framer Motion. Render an infinite Tinder-style deck of profile cards (216×264px, rounded-xl, 1px zinc-200 border, soft shadow): each card has a soft gradient header (pastel duotone, 120px tall, with a frosted initials avatar) above a name line (15px semibold Chinese name + small mono uppercase tag) and two skeleton text lines. Keep a deck state (array of profile indices); only the front card is draggable — a motion.div with drag="x", dragMomentum false, and its x stored in a useMotionValue (no setState in the pointer path). Derive rotation from drag distance via useTransform (±220px → ±16deg), and two stamp opacities: a '喜欢' stamp (green-600, 3px border, mono bold, rotated -12deg, top-left) fading in as x passes +100px, and a '跳过' stamp (zinc-400, same style, rotated 12deg, top-right) fading in past -100px. On drag end: if |offset| exceeds 100px, tween x off-screen to ±460px (280ms, ease [0.16,1,0.3,1]) then rotate the deck so the swiped card cycles to the back; otherwise spring x back to 0 (stiffness 500, damping 32). The two cards behind sit at y 12/24px with scale 0.95/0.9 and opacity 1/0.6, stepping forward each cycle. Cards remount per cycle keyed by deck order so transitions stay smooth.
```

### 97. Card Swap  ·  trigger: auto

```
Create a React component called CardSwap using React + Tailwind CSS + Framer Motion. Render three stacked cards (320×128px, rounded-xl, 1px zinc-200 border, subtle gradient faces with a small accent bar, mono uppercase label, title, and two skeleton lines) absolutely positioned in a fixed wrapper. Drive the cycle with a reordered id array in state: every 3 seconds a setInterval (only running while the component is in view via IntersectionObserver) moves the front id to the back. Each card is a motion.div keyed by id with initial={false}, animating to its slot values — front: y 0, scale 1, opacity 1, zIndex 30; middle: y 14, scale 0.95, opacity 0.85, zIndex 20; back: y 28, scale 0.9, opacity 0.7, zIndex 10. Track the previous order in a ref; the card moving from front to back animates with keyframes instead — y [0, 60, 28], scale [1, 0.97, 0.9], opacity [1, 0.55, 0.7], zIndex [30, 30, 10] over 700ms with times [0, 0.45, 1] — so it drops down 60px and fades slightly before sliding behind the stack, while the other cards step forward with a 500ms ease [0.16,1,0.3,1] tween.
```

### 98. Keycap  ·  trigger: click

```
Create a React component called KeycapCard using React + Tailwind CSS + Framer Motion. Render a big mechanical keycap (128×128px) centered on the preview: a darker zinc-300 side/bottom layer (rounded-2xl, same size, translated 8px down so it peeks out as an extruded lip) behind a zinc-100 top face (rounded-2xl, 1px zinc-200 border) carrying a big mono letter 'K'. The top face holds an inset dished surface (an inner rounded-xl zinc-50 panel with shadow-[inset_0_3px_10px_rgba(0,0,0,0.10)] for a subtle concave key dish). Drive the press with a useMotionValue y smoothed by useSpring (stiffness 500, damping 25): on pointerdown set y to 8 so the top face physically translates down 8px and covers the side lip (the extrusion visually shrinks to zero); on pointerup / pointerleave / pointercancel set y back to 0. Derive the drop shadow from the same spring via useTransform — a soft 14px blur shadow at rest collapsing to a tight 2px contact shadow when fully depressed — for a satisfying click feel. Add a tiny mono counter below ('×N') that increments per press. Transform and opacity only, no setState in pointermove.
```

### 99. Wallet Pull  ·  trigger: click

```
Create a React component called WalletPull using React + Tailwind CSS + Framer Motion. Render three bank cards (300×176px, rounded-xl, muted gradients — charcoal zinc-700→zinc-900, slate-400→slate-600, sand #CDBD9E→#A89472 — each with a tiny gradient chip graphic, mono card number, holder name, expiry and balance) stacked inside a wallet pocket (a wider rounded-2xl zinc-100 panel behind the bottom of the stack). Each card peeks 28px above the one in front of it: card i sits at y = 36 + (2 - i) * 28 with zIndex 10/20/30 so all three tops are visible and clickable. Track which card is out with a single useState (number | null) — only one card out at a time. Every card is a motion.div with initial={false} and a spring transition (stiffness 320, damping 26): clicking a peeking edge springs that card up to y 0 with scale 1.03 and zIndex 40, fully revealed, while the other cards sink 10px, scale to 0.97 and dim to 0.55 opacity; clicking the out card again (or another card) slots it back. The card's detail row (holder / expiry / balance) fades from 0.35 to full opacity only while the card is out.
```

### 100. Scratch Card  ·  trigger: move

```
Create a React component called ScratchCard using React + Tailwind CSS + Canvas 2D. Render a prize card (320×200px, rounded-xl, 1px zinc-200 border) whose prize layer (warm amber-to-rose gradient, small mono uppercase 'YOU WIN' label, big bold '再来一瓶 🎉', and a mono serial line) sits under a scratch-off foil. Implement the foil as an absolutely positioned canvas (dimensions set via inline style, DPR-aware): paint a zinc metallic linear-gradient (#d4d4d8 → #e4e4e7 → #f4f4f5 → #d4d4d8 → #a1a1aa), sprinkle ~1400 1px noise specks, and draw a centered '刮 开 惊 喜' hint plus 'SCRATCH HERE' in mono. On pointerdown capture the pointer and start erasing: set globalCompositeOperation to 'destination-out' and fill 28px-radius circles at the pointer; on pointermove interpolate circles along the drag segment (step = radius/2) so fast strokes erase continuously. Track progress with a coarse 24×15 boolean grid whose cells within the erase circle get marked; when over 45% of cells are scratched, set state once to fade the whole canvas to opacity 0 (700ms CSS transition) and disable pointer events. Show a small '再来一次' reset button (RotateCcw icon, mono uppercase, frosted white) once finished, which repaints the foil and re-arms scratching. No setState in the pointermove path besides the one-time completion flag.
```

### 101. Pixel Surge  ·  trigger: hover

```
Create a React component called PixelCard using React + Tailwind CSS + Canvas 2D. Render a white card (288×176px, rounded-xl, 1px zinc-200 border) with minimal content (mono uppercase label, title, two-line muted description). Overlay it with an absolutely positioned canvas (pointer-events-none, dimensions set via inline style, DPR-aware) divided into an 8px pixel grid (~36×22 cells). On pointerenter/pointermove track the cursor in card coordinates and run a requestAnimationFrame loop: each frame every cell computes phase = (t/1500ms + per-cell random seed*0.9 − distance-to-cursor/110) mod 1.1; cells with phase < 1 draw a zinc-900 square (inset 0.5px) whose opacity follows sin(phase × π) — a 0→1→0 pulse — so pixels ripple outward from the hovered point with random delays like a digital tide. Multiply by a global intensity that lerps toward 1 while hovering and 0 on leave; when intensity falls below 0.01 stop the rAF loop and clear the canvas. No React state in the pointer path — keep cursor position in refs.
```

### 102. Pixel Decay  ·  trigger: hover

```
Create a React component called DecayCard using React + Tailwind CSS + Canvas 2D. Render a card (320×200px, rounded-xl, 1px zinc-200 border, white bg) whose entire content is a single canvas (inline-style dimensions, DPR-aware). Pre-render the content into an offscreen canvas: dark zinc-900 face, a soft radial gradient orb with a 1px white/20 ring, a mono uppercase label, a semibold title and two skeleton bars. Slice the offscreen into 10px chunks (~32×20) tracked in Float32Arrays: offset x/y, velocity x/y, alpha and alpha-velocity. On pointermove, chunks within 64px of the cursor get kicked: a radial push (falloff 1 − d/64, magnitude 6–16px plus random jitter) and an alpha impulse (−0.25 to −0.7), so nearby pixels scatter and fade. Each frame integrate a spring back to origin (v += −offset×0.055, v ×= 0.88) and to full opacity (va += (1−a)×0.07, va ×= 0.82), drawing each chunk with drawImage at its displaced position and globalAlpha. When every chunk has settled (|offset| < 0.2, alpha > 0.995) stop the rAF loop and draw the pristine image — the card disintegrates under the cursor and elastically reassembles on release. No React state in the pointer path.
```

### 103. Electric Border  ·  trigger: hover

```
Create a React component called ElectricBorder using React + Tailwind CSS + SVG filters. Render a dark card (288×176px, zinc-900, rounded-xl) on a zinc-950 backdrop with minimal white content (mono uppercase label, title, two-line muted description). Overlay an absolutely positioned SVG (viewBox matching the card, inset-0, pointer-events-none) containing three rects (2px inset, rx 12, fill none): a faint white/8 base outline, a crisp traveling arc (stroke zinc-200 #E4E4E7, strokeWidth 1.4, strokeLinecap round, pathLength 260, strokeDasharray "46 214"), and a blurred glow copy (stroke #F4F4F5, strokeWidth 3.5, 3px blur, same dash, opacity 0.55 → 1 on card hover via CSS transition). Wrap the arcs in a group with filter url(#eb-distort): feTurbulence (fractalNoise, numOctaves 2, seed 4, filter region −20%/140% so displacement is not clipped) whose baseFrequency is SMIL-animated between "0.012 0.05" and "0.02 0.085" over 5s, feeding an feDisplacementMap (scale 7) — the border warps like a live current. Animate stroke-dashoffset 0 → −260 in a 3.2s linear infinite CSS keyframes loop so the arc flows around the border; pause with animation-play-state when the card is off-screen (IntersectionObserver). Isolate the SVG in a memoized micro-component.
```

### 104. Encrypted Matrix  ·  trigger: move

```
Create a React component called EvervaultCard using React + Tailwind CSS + Framer Motion, recreating the Aceternity Evervault effect. Render a white card (340×220px, rounded-xl, 1px zinc-200 border, overflow hidden, cursor-crosshair) filled with a matrix of random glyphs (A–Z, 2–9, #$%&@*+=<>/ — 46 cols × 14 rows, JetBrains Mono 10px, 14px line-height, 2px tracking, rendered as a whitespace-pre <pre>). Render the matrix twice: a dim base layer (zinc-300) that slowly re-rolls every 2.6s, and a lit layer (zinc-950, font-medium) that re-rolls every 140ms. Track the pointer with onPointerMove into useMotionValue x/y (never useState in the pointer path) and build a mask with useMotionTemplate: radial-gradient(130px circle at x y, black 25%, transparent 100%) applied as maskImage/WebkitMaskImage on the lit layer via a motion.pre — so a circular region around the cursor lights up with freshly scrambled dark glyphs like a scanning spotlight. On pointer leave set both MotionValues to −400 so the lit region slides off. Center a small frosted pill chip (white/85, backdrop-blur, hairline border, mono 10px uppercase "ENCRYPTED") as the only static content.
```

### 105. Magic Card  ·  trigger: move

```
Create a React component called MagicCard using React + Tailwind CSS, recreating the Magic UI Magic Card. Render a white card (320×192px, rounded-xl) with minimal content (mono uppercase label, semibold title, two-line muted description). Build the glowing border with zero React state: wrap the card in an outer shell div with p-px (1px padding paints the border ring) whose background is two stacked layers — radial-gradient(240px circle at var(--mouse-x) var(--mouse-y), rgba(161,161,170,0.55), transparent 70%) over a solid #E4E4E7 base — so the border brightens in a soft zinc-400 halo around the cursor. Inside, the content div (rounded-[11px], white bg) carries a matching inner wash layer: radial-gradient(280px circle at the same CSS vars, rgba(161,161,170,0.14), transparent 65%), absolutely positioned and pointer-events-none — light appears to graze the inside of the frame. Track the pointer with onPointerMove on the shell and update it via el.style.setProperty('--mouse-x', px) / '--mouse-y' (coordinates relative to the shell's bounding rect); the vars inherit into both gradient layers. Default the vars to center-top so the card looks calm before first hover. No useState, no re-renders — pure CSS custom properties.
```

### 106. Comet Card  ·  trigger: auto

```
Create a React component called CometCard using React + Tailwind CSS, in the spirit of Aceternity's Comet Card. Render a dark card (320×192px, zinc-900, rounded-xl, 1px zinc-800 border, overflow hidden) with minimal white content (mono uppercase label, title, two-line muted description). Three comets periodically sweep the card at different angles: each comet lives in an absolutely positioned full-width lane div (at ~22% / 50% / 74% from the top, rotated -24deg / -34deg / -18deg) containing a comet span — a fading tail (width 70–110px, height 1.5px, rounded-full, background linear-gradient(90deg, transparent, rgba(244,244,245,0.35) 55%, rgba(244,244,245,0.95))) with a bright head (5px zinc-100 circle, soft white glow box-shadow) anchored at its leading end. Drive all motion with one CSS keyframes loop (translateX -120px → card width +40px, opacity 0 → 1 by 10%, hold, fade to 0 by 100%) and stagger the three comets via inline animation-duration (4s / 5.5s / 7s) and animation-delay (0s / 1.6s / 3.2s) so they never sync up. transform + opacity only, will-change transform, paused with animation-play-state when the card scrolls out of view (IntersectionObserver). Isolate the comet field in a memoized micro-component.
```

### 107. Wobble Card  ·  trigger: move

```
Create a React component called WobbleCard using React + Tailwind CSS + Framer Motion, recreating the Aceternity Wobble Card's jelly feel. Render a white card (320×192px, rounded-xl, 1px zinc-200 border) with minimal content (mono uppercase label, semibold title, two-line muted description). Track the pointer over the card with onPointerMove, normalizing to [0,1] on both axes into useMotionValue (never useState), and smooth through useSpring with stiffness 300, damping 10 — deliberately under-damped so the content wobbles. Derive via useTransform with strictly increasing [0,1] input: content translate x in [-14px, 14px], y in [-10px, 10px], and a slight rotate in [-2.5deg, 2.5deg], applied to an inner motion.div wrapping all content — the card frame stays put while its innards jelly toward the cursor. On pointer leave, set both axes back to 0.5 and let the loose spring oscillate back to rest. Add an elastic breathing scale on the card itself: a hover MotionValue (0/1 on enter/leave) through useSpring (stiffness 260, damping 16) mapped to scale [1, 1.03]. All motion is transform-based, bound directly to MotionValues.
```

### 108. Glare  ·  trigger: move

```
Create a React component called GlareCard using React + Tailwind CSS + Framer Motion, recreating the Aceternity Glare Card. Render a dark metallic card (320×192px, rounded-xl, 1px zinc-800 border, overflow hidden) whose face is a subtle diagonal metal gradient (zinc-800 → zinc-900 → zinc-950 at 160deg) with minimal white content (mono uppercase label, semibold title, two-line muted description). The glare: one oversized band (width ~96px, height 260% of the card, centered) filled with a horizontal linear-gradient(90deg, transparent, rgba(255,255,255,0.06), rgba(255,255,255,0.22), rgba(255,255,255,0.06), transparent) — a wide soft streak. Track the pointer's X over the card (onPointerMove, normalized [0,1], useMotionValue + useSpring stiffness 180 damping 22) and derive via useTransform with strictly increasing [0,1] input: the band's translateX sweeps from -130% to +130% of its own width while its rotate tilts gently from -28deg to -14deg, like raking light. Gate visibility with a hover MotionValue (0/1 on enter/leave, useSpring stiffness 200 damping 24) mapped to the band's opacity so the glare fades in only while interacting. All transforms bound directly to MotionValues — no useState in the pointer path.
```

### 109. Focus Cards  ·  trigger: hover

```
Create a React component called FocusCards using React + Tailwind CSS + Framer Motion, recreating the Aceternity Focus Cards. Render three small cards (112×160px, rounded-xl, 1px zinc-200 border) in a horizontal row with 16px gaps; each card is a muted zinc gradient panel (light zinc-300 to darker zinc-500/600, all low-saturation) with a small white mono uppercase label and a short title. Track the hovered index in useState (null when none) on the row container's onPointerLeave / each card's onPointerEnter. Animate with Framer Motion's animate prop and a spring transition (type spring, stiffness 260, damping 22): the hovered card scales to 1.05 at full opacity with blur(0px); its siblings scale to 0.96, dim to opacity 0.5 and blur(4px) so they recede; with no hover all cards rest at scale 1, opacity 1, blur 0. Keep the row layout static (transforms only, no layout shift) and wrap the hover zone in a flex container so leaving the row resets every card together.
```

### 110. Sticker Peel  ·  trigger: move

```
Create a React component called StickerPeel using React + Tailwind CSS + Framer Motion — a 240×168 card where a dark sticker (zinc gradient 155deg from #3f3f46 to #09090b, white mono 'STICKER' label, 'Nº 025' serial, title 纪念贴纸) can be peeled off by dragging its top-right corner, revealing a promo layer underneath (mono 'PROMO CODE' caption, 'MOTION-25' in 18px semibold mono with a BadgeCheck icon, subline 全部灵感 · 七五折). Model the peel with a single progress value p (0–1.15): the fold line runs from point A on the top edge (x = W − p·W·1.35) to point B on the right edge (y = p·H·1.35); clip the sticker front with a clip-path polygon that excludes corner triangle A–(W,0)–B, and render the peeled flap as an SVG polygon of that triangle mirrored across line AB (true reflection: t = dx²/(dx²+dy²) projection of the corner onto AB, apex C′ = 2F − C), filled with a paper-back gradient (#fafafa → #d4d4d8), a 1px white fold highlight along AB, and a CSS drop-shadow(-4px 5px 5px rgba(0,0,0,.22)) on the SVG. Gesture: pointerdown captures the pointer and stores start position + p; pointermove maps left+down drag distance ((startX − x) + (y − startY)) / 210 to p, clamped [0, 1.15]; pointerup snaps p via framer-motion's animate() — past 0.5, tween to 1.15 (450ms ease [0.4,0,0.6,1]) then mark peeled (sticker unmounts, a RotateCcw reset button fades in at the card corner); otherwise spring back (stiffness 260, damping 20). At rest, an idle breathing loop animates p between 0.14 and 0.185 so the curl invites the drag; the '捏住右上角 · 向左下撕开' hint fades out on first touch. The promo layer scales 0.96 → 1 with p for a subtle settle. Touch-none + select-none on the drag surface, transform/clip only.
```

### 111. Polaroid Develop  ·  trigger: click

```
Create a React component called PolaroidDevelop using React + Tailwind CSS + Framer Motion — a polaroid camera card with a working shutter and shake-to-develop physics. Layout: a 196px white polaroid frame (rounded-md, p-2.5, pb-3, soft 16px/40px shadow, resting rotate -2deg) with a square photo area and a mono caption strip, a '按下快门' pill button below (Camera icon, active:scale-95). Clicking the shutter re-mounts the frame (key = shot count) so a fresh print slides up with spring (from y 34, opacity 0, rotate -5; stiffness 210, damping 20) and development begins: a MotionValue develop goes 0 → 1 over ~9s via useAnimationFrame (base rate 1/9 per second). Map develop to the photo's CSS filter — saturate 0.15→1, contrast 0.72→1, brightness 1.22→1, blur 1.5→0px, eased with smoothstep so color blooms late — while a milky #f5f0e6 veil overlay fades opacity 0.94→0 (steepest between 0 and 0.85). The scene is pure CSS (three cycling scenes 山野晨光/海边落日/城市入夜: layered linear-gradient sky, a glowing sun disc with colored box-shadow, and a clip-path polygon ridge/skyline silhouette). Shake detection: on pointermove over the frame, track horizontal direction reversals within 140ms; each reversal adds 0.35 to a boost ref (capped 2.2) that multiplies the development rate 6× and decays exponentially (~1.6/s); while boost > 0.25 show a '摇晃加速中' mono chip in the caption. Caption shows 显影中 N% (state synced via useMotionValueEvent, only on integer change) then the scene name; a 1px hairline progress bar under the caption scales X with develop. Button becomes 再拍一张 after the first print.
```
