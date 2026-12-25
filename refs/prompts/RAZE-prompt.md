# RAZE: full build prompt (design, motion and emotion)

Build a premium, highly animated, multi-page website for **RAZE**, a cosmic modeling agency. Copy is in English. It must feel like an award-winning creative studio made it: dark, quiet, cinematic, a little mysterious. Every movement should feel alive and intentional, never decorative.

---

## 1. Emotion and art direction

- **Mood:** born in the dark, made for the light. Deep night-violet space, figures half-lost in shadow, light leaking from faces, hands and stars. The visitor should feel *watched, invited and pulled inward*.
- **Feeling of motion:** slow, heavy, breathing. Things drift, inhale and turn like living bodies or heavy stone, never bounce. A fast entrance settles into a slow rest (fast in, slow out).
- **Story arc of the home page:** a figure awakens, the camera falls into the light between its hands, the light becomes the agency's story, beauty is declared, the visitor gets a closer look at a face made of light, the divisions are presented, a path to joining is drawn, then a field of stars invites them to join.
- **Rules:** one authored focal moment per section; no generic fade-ups everywhere; no glassmorphism, gradient text or stock imagery; every effect must have a reason.

## 2. Visual system

- **Colours:** background `#141318`, void `#050406`, ink `#f5f2f8`, lines `rgba(245,242,248,.16)`, panel `#1d1c1f`, violet `#b65cff`, deep violet `#5b1f8f`, pill `#d8d5da`. The bust section uses `#14091d` with `#ead8ff`.
- **Type:** Inter only. Headlines mix a *thin* weight with a **bold** weight in the same line ("We're not just **a modeling agency**"). Display headings start with a large drop cap. Labels are small, uppercase, widely tracked.
- **Grid:** two dashed vertical guide lines at 26.1% and 74.9% of the width run through the whole page and frame the content.
- **Ease:** `cubic-bezier(.16,1,.3,1)` / GSAP `expo.out` for arrivals, `power2.inOut` / `sine.inOut` for breathing and idle loops.
- **Nav:** a rounded pill (Home, About, Services, Hiring) top left with a sliding light highlight on the active item; "Become A Member" pill plus a user icon top right. Magnetic hover on the buttons.
- **Cursor:** a small custom dot cursor that grows into a labelled circle ("Join", "Next") over key links.
- **Logo:** RAZE is a hand-drawn SVG stroke logo that draws itself in (DrawSVG) on load.

## 3. Tech stack

- Vanilla HTML, CSS and JS with hash routes: `#home #about #services #hiring #join`.
- GSAP 3.13 (ScrollTrigger, SplitText, DrawSVG, MotionPath, matchMedia), Lenis smooth scroll driven from `gsap.ticker`, Three.js 0.170 as an ES module (importmap). Vendor every library locally.
- Every WebGL canvas pauses when off screen (IntersectionObserver) and has a static image fallback.
- Don't fetch `data:` URIs (some hosts block them by CSP). Load model data as same-origin JSON and decode it yourself.

## 4. Page transitions

A **portal**: clicking any route link opens a circle (`clip-path: circle()`) that grows from the exact click point and covers the screen in the void colour. The new page is revealed from it, its headings arriving word by word out of blur. All ScrollTriggers are killed and rebuilt per route.

## 5. Home page, section by section

### 5.1 Hero: the awakening figure (WebGL)

- A full-screen Three.js shader plate of the hooded figure with the galaxy face.
- **Living body:** the shader warps the head, the hands and the chest (breathing) with soft masks around each joint, following an 8-second choreography: the head tilts, the hands open, the chest rises.
- **Pointer scrub (desktop ≥1024px):** the horizontal mouse movement scrubs that choreography (`delta / innerWidth × 0.8 × duration`, clamped). Below 1024px it auto-plays back and forth. A thin "Move to awaken" playhead bar shows the position.
- **It looks at you:** the figure clearly follows the pointer. When the mouse goes right, the head turns and slides right while the whole body leans after it (more at the top, anchored at the bottom). Left does the same to the left, and up and down tilt the head slightly. Smooth it heavily (lerp .06) so it feels like a living body, not a cursor follower. With no movement for 2.5s, it slowly glances left and right by itself. On touch it follows the finger.
- **Cosmos inside:** stars twinkle inside the face and the glow between the hands pulses. A pointer parallax moves the depth layers.
- **Dense light dust:** about 4,200 glowing particles (1,800 on phones) rise from the light above the hands, in violet and white, with additive blending.
  - When the pointer moves, they **scatter away from it**: a radial push plus a slight swirl, inside a radius of about 190–350px.
  - The faster the pointer moves, the stronger and brighter the scatter. A slow move barely parts them; a quick flick blasts them open.
  - Then they drift back into their rising flow.
- **Pro camera (like brand TikTok reels):** a virtual camera dolly-zooms toward the pointer on fast moves (fast in, slow out), with a slight gimbal roll and depth-masked 2.5D parallax. The UI layer rides the same camera. On touch it drifts by itself.
- **UI on top:** the drawn RAZE logo, a round glowing "Sign Up" orb, a typewriter tagline with a blinking caret, and the "Who We Are?" row with a Sign In pill and a mail button.
- **Scroll:** the hero pins. The figure first lifts into the mockup layout, then the frame **docks**: it shrinks smoothly into the image area of the next chapter card, so the hero literally becomes the first chapter picture.

### 5.2 Chapters: pinned story card

- One large card pinned for three chapters: "We're not just **a modeling agency**", "We build **faces of the future**", "We open **every runway**".
- Each chapter swaps the title, the body copy and the image with a blur-to-sharp crossfade, plus a counter (01/03) and a progress bar.
- Chapter 1's image is the docked hero; chapter 2 is the **walking figure**; chapter 3 is the **muse head**. Both are living WebGL plates (see 5.3).
- Phones: text on top, picture below, all three chapters pinned, and the text fades in only once the pin starts.

### 5.3 Belief: the living muse

- Headline "**W**e Believe Beauty Knows No Boundaries." The drop cap focuses first, then the words light up one by one with scroll (word-light scrub).
- Under it, a big portrait of the muse rendered in its own WebGL canvas. She is **always moving**:
  - she breathes;
  - her head turns gently toward the pointer;
  - her hair and the smoke around her drift;
  - her eyes glow, pulse and blink.
- She uses the same camera rig as the hero: she zooms and follows the pointer, and drifts by herself on touch.
- The frame is `min(100svh, 62vw)` tall (phones `min(80svh, 130vw)`), and the head fills about half of it. Below the chin she fades into violet light.

### 5.4 Marquee

A huge outlined/solid text strip whose speed and direction follow scroll velocity.

### 5.5 "Look closer": the dithered bust (Three.js)

- A full-screen pinned section, background `#14091d`, two-colour dither in `#ead8ff`. It shows a real 3D head scan (Lee Perry-Smith, CC BY 3.0, with the credit on the page).
- **Render:** pass 1 is a lit render of the head (strong key light top-left, rim light, very low ambient) into a low-resolution target. Pass 2 outputs two colours only: an 8×8 Bayer dither in the light and a 12fps noise stipple in the shadow, with a ±4% breathing threshold and 4% grain. The result is upscaled with `image-rendering: pixelated` (3px cells).
- **Intro:** a ghost copy of the headline merges into the real one, the brightness rises from .7 to 1, the head "prints in" over 1.2s and rotates from 20° to 0 over 1.4s, and the corner labels decode letter by letter.
- **Cursor follow:** ±40° on Y and ±15° on X, smoothed like heavy stone (lerp .05).
- **Idle:** after 3s without movement the head eases to centre over 2s, then sways ±8° on a 6s loop.
- **Touch:** the head follows the finger (±25°/±10°) and eases home in 1.5s on release. Use the gyroscope where permitted.
- **Hover:** hovering the head sharpens the cells from 3px to 2px. Fast movement coarsens them to 4px.
- **Scroll:** while pinned, the head turns to 90°, shrinks to .7 and dissolves into bigger pixels.
- **Copy:**
  - top left: "Where creativity meets the runway"
  - bottom right: "Imagination knows no bounds."
  - corner labels: "RAZE / 002" and "Move to look"
  - link: "Become a member", with a scramble effect on hover.

### 5.6 Divisions: horizontal scroll

"**D**ivisions built for every orbit". Pin the section and scroll horizontally through four cards: Runway, Editorial, Digital Avatars, Talent Lab. Each has an image, a short line and an arrow link. Card titles arrive as the track passes them (containerAnimation).

### 5.7 Path: from first light to launch

"**F**rom first light to launch". A glowing dot travels along a curved SVG orbit path (MotionPath, scrubbed). Each step lights up as the dot reaches it.

### 5.8 CTA: star field

A canvas of slowly drifting, twinkling stars behind a big RAZE logo. The "Become a member" (light) and "We're hiring" (ghost) buttons rise in once on enter, are magnetic, and have a fill-wipe hover.

## 6. Inner pages

- **About:** page hero "**B**orn in the dark, made for the light", a manifesto whose lines blur into focus, a values grid, and the "**O**ur orbit" timeline. It ends with a big "Next → Services" link.
- **Services:** "**E**verything between you and the runway", a service list, and a **"What sort of service?"** brief. The visitor picks multi-select pills, a "ready" banner appears, and "Let's go" pre-fills the join form. Next → Hiring.
- **Hiring:** "**W**ork behind the light", job list rows filterable by team (Talent, Studio, Digital) with hover arrows, and the "**W**hy RAZE" perks. Next → Become a member.
- **Join:** a 3-step demo form with step progress and validation, saved to `localStorage` (`raze.join`). Nothing is sent to a server.

## 7. Text motion everywhere

- Display headings and page titles reveal **word by word out of blur** (SplitText), the drop cap focusing first.
- Manifesto, belief and chapter swaps also use blur-to-sharp.
- Small labels decode or scramble in.
- Never split by characters for connected scripts such as Arabic.

## 8. Responsive rules

- Test at 1440×900, at a **short wide laptop pane of about 1300×560**, and at a 390×844 phone.
- On short wide screens (aspect >1.75), shrink the hero image height and scale the chapter card to fit the viewport height. Who-row font sizes use `min(vw, vh)`.
- Phones get a portrait-first layout:
  - the dock transition still runs;
  - chapters stack text over image;
  - nothing overlaps or clips;
  - every feature and animation stays.
- **Reduced motion:** no pins or scrubs, static plates, short opacity fades only.

## 9. Quality gate

Render and inspect every section at all three sizes. Record real scrolls and pointer moves, and check frames at start, middle and settled. Make sure there are no console errors, no broken assets and no layout shifts, and that the pins are created in page order. Every button and route must work.
