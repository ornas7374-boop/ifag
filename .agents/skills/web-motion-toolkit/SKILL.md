---
name: "web-motion-toolkit"
description: "Add premium site-wide motion beyond GSAP: Lenis smooth scroll, Barba page transitions, Lottie and Rive animations, Spline 3D embeds, and how to wire them together."
---

# Web motion toolkit

Condensed from github.com/freshtechbro/claudedesignskills (MIT; locomotive-scroll, barba-js, lottie-animations, rive-interactive, spline-interactive, web3d-integration-patterns), with the smooth-scroll section updated to Lenis. Pair with gsap-motion, gsap-scroll-text-svg and threejs-cinematic.

## Pick the right tool
| Need | Use |
|---|---|
| Smooth, weighted scrolling | **Lenis** (or GSAP ScrollSmoother) |
| Animated route changes on a multi-page static site | **Barba.js** + GSAP (or the native View Transitions API) |
| Designer-made vector animation from After Effects | **Lottie** (dotLottie) |
| Interactive vector animation with states and inputs | **Rive** |
| 3D scene built visually, no code | **Spline** |
| Coded 3D, shaders, full control | Three.js (threejs-cinematic) |
One library per job. Don't stack two smooth-scroll libraries or two animation engines on the same element.

## Lenis smooth scroll + ScrollTrigger
```html
<script src="https://unpkg.com/lenis/dist/lenis.min.js"></script>
<link rel="stylesheet" href="https://unpkg.com/lenis/dist/lenis.css">
```
```js
const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);
// anchors: lenis.scrollTo("#section", { offset: -80, duration: 1.2 })
// modals: lenis.stop() / lenis.start(); nested scroll areas: add data-lenis-prevent
```
Lenis keeps native scroll, so ScrollTrigger needs no scrollerProxy. Disable it under `prefers-reduced-motion`. (Locomotive Scroll v5 is built on Lenis; its old v4 `data-scroll-container` + scrollerProxy setup is legacy.)

## Barba.js page transitions
```html
<body data-barba="wrapper">
  <header>…persistent nav…</header>
  <main data-barba="container" data-barba-namespace="home">…page content…</main>
</body>
```
```js
barba.init({
  transitions: [{
    name: "curtain",
    async leave({ current }) {
      await gsap.to(".curtain", { scaleY: 1, transformOrigin: "bottom", duration: 0.6, ease: "expo.inOut" });
    },
    async enter({ next }) {
      window.scrollTo(0, 0);
      await gsap.to(".curtain", { scaleY: 0, transformOrigin: "top", duration: 0.6, ease: "expo.inOut" });
    }
  }],
  views: [{ namespace: "home", afterEnter() { initHome(); } }]
});
barba.hooks.beforeLeave(() => ScrollTrigger.getAll().forEach(t => t.kill()));
barba.hooks.after(() => { ScrollTrigger.refresh(); lenis?.resize(); });
```
- Hook order: `before → beforeLeave → leave → afterLeave → beforeEnter → enter → afterEnter → after`; first load uses `once`.
- `sync: true` runs leave and enter together (crossfade).
- Rules: `from: { namespace: ["home"] }, to: { namespace: ["work"] }` for route-specific transitions.
- Re-init page scripts, analytics, and ScrollTriggers in `afterEnter`; kill the old ones in `beforeLeave`.
- Keep transitions under ~1.2s total and make the static nav work without JS.

## Lottie (dotLottie)
```html
<canvas id="lt" style="width:320px;height:320px"></canvas>
<script type="module">
import { DotLottie } from "https://cdn.jsdelivr.net/npm/@lottiefiles/dotlottie-web/+esm";
const anim = new DotLottie({ canvas: document.getElementById("lt"), src: "/anim/hero.lottie", autoplay: false, loop: false });
</script>
```
- Prefer `.lottie` (compressed) over raw JSON.
- Scroll-scrub: in a ScrollTrigger `onUpdate`, call `anim.setFrame(self.progress * (anim.totalFrames - 1))`.
- Hover segments: play a frame range on enter, reverse on leave.
- Heavy pages: `DotLottieWorker` moves rendering off the main thread. Pause offscreen.
- Only use real animation files the user provides or that are licensed; never invent a URL.

## Rive (stateful interactive vector)
```js
import { Rive } from "@rive-app/canvas";
const r = new Rive({ src: "/rive/button.riv", canvas, stateMachines: "Main", autoplay: true,
  onLoad: () => { r.resizeDrawingSurfaceToCanvas(); const hover = r.stateMachineInputs("Main").find(i => i.name === "hover"); canvas.onpointerenter = () => hover.value = true; canvas.onpointerleave = () => hover.value = false; } });
```
State machines take inputs (boolean, number, trigger); events report back. Good for interactive icons, toggles, and characters that react to the cursor.

## Spline (visual 3D)
```js
import { Application } from "https://unpkg.com/@splinetool/runtime/build/runtime.js";
const app = new Application(canvas);
await app.load("https://prod.spline.design/<id>/scene.splinecode");
const obj = app.findObjectByName("Cube");
gsap.to(obj.rotation, { y: Math.PI, scrollTrigger: { trigger: "#hero", scrub: true } });
```
Or the zero-code `<spline-viewer url="…">` web component. Lazy-load below the fold, show a poster image until loaded, and keep scenes light (Spline exports can be heavy on mobile).

## Wiring it together
- One clock: drive Lenis from `gsap.ticker`; drive Three.js from `renderer.setAnimationLoop`; don't run competing rAF loops for the same element.
- One owner per property: if GSAP animates `transform`, CSS transitions must not also touch it.
- Page lifecycle: init on enter, kill and dispose on leave (ScrollTriggers, Lottie/Rive instances, WebGL renderers).
- Reduced motion: no smooth scroll, no scrubbed pins, transitions become short fades, Lottie and Rive show a still frame.
- Verify by recording real scrolls and navigations on desktop and mobile; check console errors and that every page still works with JS disabled or slow.