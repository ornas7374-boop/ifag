---
name: "gsap-scroll-text-svg"
description: "Build scroll storytelling and text/SVG motion with GSAP: ScrollTrigger, pinning, scrub, horizontal scroll, ScrollSmoother, SplitText, Flip, DrawSVG, MorphSVG."
---

# GSAP scroll, text and SVG

Condensed from the official GreenSock skills (github.com/greensock/gsap-skills, MIT). Use with **gsap-motion** for tweens, timelines, and performance.

All plugins are free and ship in the `gsap` package (`gsap/ScrollTrigger`, `gsap/SplitText`, ...) or on the CDN (`https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js`). Register once before use:
```js
gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText, Flip, DrawSVGPlugin, MorphSVGPlugin);
```

## ScrollTrigger basics
```js
gsap.to(".box", {
  x: 500,
  scrollTrigger: {
    trigger: ".box",
    start: "top 80%",      // "triggerPos viewportPos"
    end: "bottom 20%",
    toggleActions: "play none none reverse" // onEnter onLeave onEnterBack onLeaveBack
  }
});
```
- start/end: `"top top"`, `"center center"`, `"bottom 80%"`, `500` (px), `"+=300"`, `"+=100%"`, `"max"`, `"clamp(top bottom)"`, or a function.
- Key options: `trigger, start, end, endTrigger, scrub (true | seconds), toggleActions, pin, pinSpacing, horizontal, scroller, markers (dev only), once, id, refreshPriority, toggleClass, snap ({ snapTo: "labels", duration, ease }), containerAnimation`.
- Callbacks: `onEnter, onLeave, onEnterBack, onLeaveBack, onUpdate(self → self.progress, self.direction, self.getVelocity()), onToggle, onRefresh`.
- Standalone: `ScrollTrigger.create({...})` and drive UI from `self.progress`.
- Use **either** `scrub` **or** `toggleActions`, never both.

## Scroll storytelling patterns
**Pinned scrubbed scene** (the core of cinematic scroll):
```js
const tl = gsap.timeline({
  scrollTrigger: { trigger: ".scene", start: "top top", end: "+=2000", scrub: 1, pin: true }
});
tl.to(".scene .bg", { scale: 1.2 })
  .from(".scene .caption", { yPercent: 100, autoAlpha: 0 }, "<0.2")
  .to(".scene .product", { rotationY: 25, x: "-20vw" });
```
Pin the section, animate its **children**, never the pinned element itself.

**Parallax:** `gsap.to(".layer", { yPercent: -30, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } })`. Use `ease: "none"` for scroll-linked motion.

**Batch reveals** (instead of one ScrollTrigger per card):
```js
ScrollTrigger.batch(".card", {
  start: "top 85%", interval: 0.1, batchMax: 4,
  onEnter: els => gsap.to(els, { autoAlpha: 1, y: 0, stagger: 0.1, overwrite: true }),
  onLeaveBack: els => gsap.set(els, { autoAlpha: 0, y: 40, overwrite: true })
});
```
Batched callbacks receive `(elements, triggers)`.

**Fake horizontal scroll:**
```js
const track = document.querySelector(".h-track");
const scrollTween = gsap.to(track, {
  x: () => -(track.scrollWidth - window.innerWidth),
  ease: "none",                         // REQUIRED
  scrollTrigger: { trigger: ".h-section", pin: true, scrub: 1, start: "top top",
    end: () => "+=" + (track.scrollWidth - window.innerWidth), invalidateOnRefresh: true }
});
gsap.from(".h-item .title", { y: 80, scrollTrigger: { containerAnimation: scrollTween, trigger: ".h-item", start: "left center" } });
```
No pin or snap on containerAnimation triggers.

## Smooth scroll
- **ScrollSmoother** (built in, no proxy needed): structure `<div id="smooth-wrapper"><div id="smooth-content">…</div></div>` with fixed elements outside. `ScrollSmoother.create({ smooth: 1.2, effects: true })`, then use `data-speed="0.8"` / `data-lag="0.2"` for parallax.
- **Lenis** (or another third-party scroller): `lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);`. For custom scrollers that are not window-based, use `ScrollTrigger.scrollerProxy()` and register `ScrollTrigger.update` as their listener. Try `pinType: "fixed"` if pins jitter, `"transform"` if pins don't stick.
- **ScrollToPlugin** for anchors: `gsap.to(window, { duration: 1, scrollTo: { y: "#section", offsetY: 80 } })`.

## Refresh and cleanup
- Create ScrollTriggers top-to-bottom in page order, or set `refreshPriority`.
- Call `ScrollTrigger.refresh()` after fonts, images, or dynamic content change layout (resize is automatic). Example: `document.fonts.ready.then(() => ScrollTrigger.refresh())`.
- Kill on page change: `ScrollTrigger.getAll().forEach(t => t.kill())`. In React use `useGSAP()` from `@gsap/react`.
- Remove `markers` in production.

## SplitText (kinetic typography)
```js
SplitText.create(".hero-title", {
  type: "lines, words", mask: "lines", autoSplit: true,
  onSplit(self) {
    return gsap.from(self.lines, { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.08 });
  }
});
```
- Split only what you animate. `mask: "lines"` gives clean masked reveals.
- With custom fonts, use `autoSplit: true` and create the animation **inside onSplit and return it**, or split after `document.fonts.ready`.
- `aria: "auto"` (default) keeps it readable for screen readers. Avoid `text-wrap: balance` on split text. For chars without words, set `smartWrap: true`. To stop kerning shift: `font-kerning: none`.
- Arabic and other connected scripts: split by **words or lines only**, never chars, or the letter joining breaks.
- `ScrambleTextPlugin`: `scrambleText: { text: "New", chars: "01", revealDelay: 0.5 }`.

## Flip (layout transitions)
```js
const state = Flip.getState(".item");
container.classList.toggle("grid--expanded"); // change the DOM
Flip.from(state, { duration: 0.6, ease: "power2.inOut", absolute: true, nested: true });
```
Use for filtering grids, expanding cards, and shared-element style transitions.

## SVG
- **DrawSVG**: the element needs a visible stroke. `gsap.from("#path", { drawSVG: 0, duration: 1.5 })`; `drawSVG: "20% 80%"` shows a segment.
- **MorphSVG**: `gsap.to("#a", { morphSVG: "#b", duration: 1 })`. Run `MorphSVGPlugin.convertToPath("circle, rect")` first. If it twists, use `{ shape: "#b", type: "rotational" }` or set `shapeIndex` (log it with `shapeIndex: "log"`).
- **MotionPath**: `motionPath: { path: "#curve", align: "#curve", autoRotate: true }`.

## Other plugins worth knowing
`Draggable` + `InertiaPlugin` (sliders, throwable cards) · `Observer` (wheel/touch-driven slide sections without native scroll) · `CustomEase` / `CustomWiggle` / `CustomBounce` · `Physics2D` · `GSDevTools` (dev only).

## Do not
- Put a ScrollTrigger on a tween nested in a timeline.
- Use an ease other than `none` for containerAnimation or scroll-linked parallax.
- Animate the pinned element itself.
- Use a plugin without registering it.
- Ship markers or GSDevTools.
- Scroll-jack the reader: every pinned scene must end in a reasonable distance and work with keyboard and reduced motion (under reduced motion, drop scrub/pin and show the end state).