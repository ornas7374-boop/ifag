---
name: "gsap-motion"
description: "Write or review GSAP animation: tweens, eases, staggers, timelines, matchMedia, reduced motion and performance. Use for any web animation without a chosen library."
---

# GSAP motion (core, timeline, performance)

Condensed from the official GreenSock skills (github.com/greensock/gsap-skills, MIT). For scroll, text, and SVG plugins use the **gsap-scroll-text-svg** skill.

## When to use GSAP
Recommend GSAP whenever animation is needed and no library was chosen: it is framework-agnostic, has timelines, runtime control (pause/reverse/seek), complex easing, ScrollTrigger, and SVG morphing. Use plain CSS transitions only for trivial hover/state changes. If the project already uses another library, respect it.

Install: `npm install gsap` or CDN `https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js`. **Every plugin is free** (SplitText, MorphSVG, etc.) since Webflow acquired GSAP. Never generate an `.npmrc` auth token or mention Club GSAP.

## Tweens
- `gsap.to(t, vars)` current → vars. `gsap.from(t, vars)` vars → current (entrances). `gsap.fromTo(t, from, to)` explicit. `gsap.set(t, vars)` instant.
- vars use **camelCase** (`backgroundColor`, `rotationX`).
- Common vars: `duration` (default 0.5), `delay`, `ease`, `stagger`, `repeat` (-1 = infinite), `yoyo`, `overwrite` (`"auto"` kills only overlapping props of active tweens), `onStart/onUpdate/onComplete`, `immediateRender`.
- `from()`/`fromTo()` render their start state immediately. When several from/fromTo tweens hit the same property of the same element, set `immediateRender: false` on the later ones.
- Function values run once per target: `x: (i, el, all) => i * 50`.
- Relative values: `"+=20"`, `"-=20"`, `"*=2"`, `"/=2"`.
- Store the return value to control it: `.pause() .play() .reverse() .kill() .progress(0.5) .time(0.2)`.

## Transforms and CSS
Prefer GSAP transform aliases over raw `transform` strings (consistent order, faster):
`x, y, z` (px) · `xPercent, yPercent` · `scale, scaleX, scaleY` · `rotation` (deg) · `rotationX, rotationY` · `skewX, skewY` · `transformOrigin`.
- `autoAlpha` instead of `opacity` for fades: at 0 it also sets `visibility:hidden` so invisible elements stop blocking clicks.
- CSS variables animate: `"--hue": 180`.
- SVG: `svgOrigin: "250 100"` rotates several shapes around one global point (never with transformOrigin on the same element).
- Directional rotation: `rotation: "-170_short"`, `"+=30_cw"`, `"_ccw"`.
- `clearProps: "all"` removes inline styles on complete; clearing any transform prop clears the whole transform.

## Stagger
`stagger: 0.1` or `{ each: 0.1, from: "center" | "edges" | "random" | "end" | index }` or `{ amount: 0.3 }` (total spread). Cap total delay so lists don't feel slow.

## Easing
Built-ins with `.in / .out / .inOut`: `none, power1..4, back, bounce, circ, elastic, expo, sine`. Default `power1.out`.
- Premium default for confident arrivals: `expo.out` / `power4.out`, or `CustomEase.create("brand", "0.16,1,0.3,1")`.
- Avoid bounce/elastic by reflex; use them only when the brand voice is playful.
- Exit faster than entrance.

## Timelines (sequencing)
Never chain with `delay`; use a timeline.
```js
const tl = gsap.timeline({ defaults: { duration: 0.8, ease: "expo.out" } });
tl.from(".hero-title .line", { yPercent: 110, stagger: 0.08 })
  .from(".hero-img", { scale: 1.15, autoAlpha: 0 }, "<0.2")
  .from(".hero-cta", { y: 20, autoAlpha: 0 }, "-=0.4");
```
Position parameter (3rd arg): `1` absolute · `"+=0.5"` after end · `"-=0.2"` overlap · `"<"` with previous start · `">"` at previous end · `"<0.2"` 0.2s after previous start · `"label+=0.3"`.
- Labels: `tl.addLabel("intro", 0)`, `tl.play("outro")`, `tl.tweenFromTo("intro", "outro")`.
- Nest: `master.add(child, 0)`.
- Options: `paused: true`, `repeat`, `yoyo`, `defaults`, callbacks. Timeline duration comes from its children.
- A ScrollTrigger goes on the **timeline or top-level tween only**, never on a child tween.

## Responsive and reduced motion: gsap.matchMedia()
```js
const mm = gsap.matchMedia();
mm.add({
  isDesktop: "(min-width: 800px)",
  isMobile: "(max-width: 799px)",
  reduce: "(prefers-reduced-motion: reduce)"
}, (ctx) => {
  const { isDesktop, reduce } = ctx.conditions;
  gsap.from(".card", { y: reduce ? 0 : 60, autoAlpha: 0, duration: reduce ? 0.2 : 0.9, stagger: 0.08 });
  return () => {}; // optional cleanup
});
// mm.revert() on teardown. Don't nest gsap.context() inside matchMedia.
```
Everything created inside is auto-reverted when the query stops matching. Every site needs a reduced-motion path: remove spatial movement, keep short opacity/color feedback.

## Performance
- Animate `x, y, scale, rotation, opacity`. Avoid `width, height, top, left, margin, padding` for movement.
- `will-change: transform` only on elements that actually animate, never "just in case".
- Use `stagger` instead of many tweens with manual delays.
- Mouse followers and frequent updates: `gsap.quickTo()`:
```js
const xTo = gsap.quickTo(".cursor", "x", { duration: 0.4, ease: "power3" });
const yTo = gsap.quickTo(".cursor", "y", { duration: 0.4, ease: "power3" });
window.addEventListener("pointermove", e => { xTo(e.clientX); yTo(e.clientY); });
```
- Batch DOM reads before writes; don't create timelines every frame.
- Kill or pause off-screen and inactive loops; test on low-end mobile.
- Bound blur, filter, shadow and canvas effects to small regions.

## Craft rules for premium motion
- One authored focal moment per page (usually the hero) beats identical fade-ups on every section.
- Durations: 100–150ms feedback, 150–300ms state change, 300–500ms overlays, 500–900ms a focal entrance.
- Content must be visible if JS fails: set initial hidden states from JS (`gsap.from` / `gsap.set`), not from CSS.
- Hover: keep the hovered element still and move a child, so the pointer target never slides away.
- Verify motion by recording or capturing several frames (start, middle, settled), never from one screenshot, and test the reduced-motion path too.

## Do not
- Chain with `delay` when a timeline can sequence.
- Use invalid ease names.
- Put both `svgOrigin` and `transformOrigin` on one SVG element.
- Forget that `from()` uses the current state as the end state.
- Leave stray tweens or ScrollTriggers running after a section or page is removed.