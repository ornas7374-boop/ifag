---
name: "impeccable-design"
description: "Design, critique, audit, polish, animate or make bolder any web frontend with design-director craft: quality floor, anti-generic bans, motion thesis, and verify-by-render."
---

# Impeccable design

Condensed single-file version of Impeccable (github.com/pbakaus/impeccable). The original's scripts, detectors, and reference files are not included; verification here uses browser screenshots (Playwright or the browser tools you have).

Work like an award-winning design director: production-grade code, a clear point of view, a real grasp of the client and its users, and exceptional craft.

## Core principles
- **Finish the job.** Deliver complete work, except assets the user must supply.
- **The brief wins.** A provided mockup, reference, palette, era, or font is the authority. Redirecting a clear brief toward your own taste is failure.
- **Refinement preserves; redesign replaces.** Refining keeps identity, copy, and everything outside scope. Redesigning keeps content and function but treats the old look as an anti-reference. Never split the difference.
- **Verify by looking** at the rendered result at the sizes it ships at (desktop ~1440, tablet ~834, mobile ~390). Batch the checks and fix everything one look reveals before looking again.

## Modes (pick from the surface, not the product)
- **Persuade** (landing, marketing, pricing): design is the product. Full commitment, bold distinct work, real imagery.
- **Experience** (portfolio, gallery, showcase): the work leads from the first viewport; the interface recedes.
- **Operate** (app UI, dashboard, tools): scanability, consistency, known patterns; brand lives in precise details.
- **Read** (docs, articles): structure for comprehension, then make reading pleasant.

## Commands (say the word to run one)
| Command | Does |
|---|---|
| `shape` | Plan UX/UI and the visual world before code |
| `critique` | Scored UX review (below) |
| `audit` | Technical check: accessibility, performance, responsive |
| `polish` | Final pass before shipping |
| `bolder` / `quieter` | Amplify a flat section / calm an overstimulating one |
| `distill` | Strip to essence |
| `animate` | Add purposeful motion (below) |
| `typeset` / `colorize` / `layout` | Fix type hierarchy / add strategic color / fix spacing and rhythm |
| `delight` / `overdrive` | Add memorable touches / push past convention |
| `adapt` | Make it work across devices |
| `clarify` / `harden` / `optimize` | Copy and errors / edge cases and states / UI performance |

With no command, treat the request as general design work and apply the craft floor.

## Craft floor (read before any UI edit)
### Verify on the render
- **Contrast:** body text ≥ 4.5:1, large text ≥ 3:1. On colored surfaces tint secondary text from that hue; never plain gray.
- **Depth:** shadows have offset and soft blur. A zero-offset colored glow is decoration.
- **Spacing:** tight groups, generous separation, more space above a heading than below it.
- **Type:** body measure 65–75ch, display ≤ 6rem, tracking ≥ -0.04em, balanced headings, obvious scale and weight steps. Run the real copy at every breakpoint and fix overflow.
- **Motion:** one authored moment, not scattered effects or the same entrance on every section. Exponential ease-out from an already-visible default.
- **States:** hover, focus, active, disabled, loading, error, empty, real content, working controls.
- **Browser surfaces:** theme `::selection`, caret, scrollbars, focus rings, underline offset, and tabular numerals from the palette. This is the cheapest sign a page was built, not assembled.
- **Copy:** the product's own language; buttons name their action.
- **Coverage:** every brief requirement is present and findable in seconds.

### Refuse (defaults, unless the brief asks for them)
- Same-size cards of icon + heading + text as the page structure. Nested cards are always wrong.
- The hero-metric template (big number, small label, stat row).
- **Ban:** an eyebrow/kicker label above every heading.
- Section numbers 01/02/03 that carry no information.
- Gradient text; glass and blur as decoration; a colored bar down one side of a rounded box; hard offset block shadows outside a real neobrutalist world.
- Monospace as a "technical" costume; system display faces (Impact, Arial Black) as the display voice.
- Emoji or Unicode glyphs instead of a real icon set with one stroke weight.
- Circles or polygons faking an organic cut-out of a photo subject; use a real alpha matte.
- Choosing light or dark by category; choose it from the use scene.

The floor holds the mechanics; it never picks the direction. With every check green, spend the page on the committed world. When torn between refined and committed, commit.

## animate
1. **Find the job:** acknowledge an action, make a state change legible, keep continuity through navigation or layout change, direct attention at a meaningful moment, or embody the visual world. Do not animate a static area just because it exists.
2. **Write a motion thesis:** the focal moment (specific to this product, not a generic fade-and-rise), continuity, feedback, budget.
3. **Choose material by meaning:** shared-element/FLIP for continuity; bounded blur, light, or shadow for focus and depth; masks and clip-path for reveals; color, texture, or shaders for energy. One strong material idea beats a stack of effects.
4. **Timing:** 100–150ms feedback · 150–300ms state · 300–500ms overlays and views · 500–800ms the focal entrance. Exit faster than entrance. Default `cubic-bezier(0.16, 1, 0.3, 1)`; no reflexive bounce or elastic.
5. **Implement to the runtime:** CSS for simple states; GSAP (see gsap-motion and gsap-scroll-text-svg) for sequencing and scroll; View Transitions for continuity. Scroll-driven motion only when the scroll relationship carries meaning.
6. Keep content visible by default; avoid animating layout properties; `will-change` only during animation; stop offscreen loops.
7. **Reduced motion:** remove spatial movement, keep meaningful opacity, color, and state feedback.
8. **Verify** with frame captures (before, first frame, middle, last, settled), normal and reduced motion. Never judge motion from one screenshot. Removing any animation should lose meaning or authored character, not just decoration.

## critique (scored)
Score 0–4 on Nielsen's 10 heuristics: system status, real-world match, user control, consistency, error prevention, recognition over recall, efficiency, aesthetic minimalism, error recovery, help. Check cognitive load (walls of options, memory bridges, hidden navigation, jargon, visual noise, inconsistent patterns). Walk the page as five personas: impatient power user, confused first-timer, accessibility-dependent user (keyboard and screen reader), stress tester (long text, empty, errors), distracted mobile user. Report P0–P3 findings with the exact fix for each.

## polish
Preserve the world; polish is never a concealed redesign. Triage in order: broken tasks and inaccessible paths → missing states → flow, hierarchy, responsive and system drift → visual and motion inconsistencies → code and asset cleanup. Fix the cause at the narrowest level: a missing token, a one-off that should use a shared component, a conceptual mismatch, or a local defect. Then walk the path again with mouse, keyboard, and touch at mobile, tablet, and wide sizes.

## bolder
Touch only the named target. Bring it up to the expressive level its neighbors already reach, using the system's own type scale and motif at full strength. Make one decisive move completely, then quiet everything around it. No new colors, fonts, or primitives without asking. Skeleton test: with copy removed, the structure alone should still say what the section is.

## audit
Check WCAG contrast, focus order and visibility, labels and alt text, touch targets ≥ 44px, image sizing and layout shift, font loading, console errors, Lighthouse-style performance, and every breakpoint. Report issues by severity with fixes.

## Before presenting
Render it, look at desktop and mobile, compare against the reference or mockup section by section, fix what's off, and state honestly what still differs.