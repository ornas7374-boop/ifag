---
name: tailwind-v4
description: "Write, review or migrate Tailwind CSS v4 styles: CSS-first config with @import \"tailwindcss\", @theme tokens, @utility, @custom-variant, @source, dark mode, container queries, v3 to v4 renames, and the class patterns that silently break. Use whenever the work touches Tailwind classes, globals.css, a tailwind.config file, design tokens or a v3 to v4 upgrade, even if the user only says 'style this' in a Tailwind project."
---

# Tailwind CSS v4

Written from the official docs (github.com/tailwindlabs/tailwindcss.com, `src/docs/`, commit 7f92c22). Models trained mostly on v3 write v3 code that compiles but does nothing in v4; this skill is the correction.

## First, check what the project uses

- `package.json`: `tailwindcss` major version, and `@tailwindcss/postcss` (PostCSS, Next.js), `@tailwindcss/vite` (Vite) or `@tailwindcss/cli`.
- The main stylesheet (Next.js: `app/globals.css`). v4 starts with `@import "tailwindcss";`. If it has `@tailwind base;` it is still v3: do not mix the two syntaxes.
- A `tailwind.config.js` is not read in v4 unless the CSS loads it with `@config "./tailwind.config.js";`. Put new tokens in `@theme`, not in the JS file.
- Browser floor: Safari 16.4, Chrome 111, Firefox 128 (it relies on `@property` and `color-mix()`).

## Configuration lives in CSS

```css
@import "tailwindcss";

@theme {
  --font-display: "Satoshi", sans-serif;
  --color-sand-500: oklch(0.84 0.07 80);
  --breakpoint-3xl: 120rem;
  --ease-snappy: cubic-bezier(0.2, 0, 0, 1);
  --animate-fade-in: fade-in 0.3s ease-out;
  @keyframes fade-in { from { opacity: 0 } to { opacity: 1 } }
}
```

Each namespace creates utilities or variants:

```
--color-*        bg-*, text-*, border-*, fill-* ...
--font-*         font-sans, font-display
--text-*         text-xl
--font-weight-*  font-bold
--tracking-*     tracking-wide
--leading-*      leading-tight
--breakpoint-*   sm: md: lg: ...
--container-*    @sm: @md: and max-w-md
--spacing        p-4 = calc(var(--spacing) * 4), any integer works
--radius-*       rounded-lg
--shadow-*       shadow-md      --inset-shadow-*  inset-shadow-xs
--drop-shadow-*  drop-shadow-md --blur-*          blur-md
--perspective-*  --aspect-*     --ease-*          --animate-*
```

- Override one value: redefine it (`--breakpoint-sm: 30rem;`).
- Drop a whole default namespace: `--color-*: initial;` then define your own. Drop everything: `--*: initial;`.
- A token that points at another variable (runtime theming, fonts from `next/font`): use `@theme inline { --font-sans: var(--font-inter); }`, otherwise the utility resolves the variable where it is defined and falls back wrongly.
- Tokens need to exist at runtime even when unused: `@theme static { ... }`.
- `@theme` is for values that should make utilities. Plain CSS variables that should not make utilities go in `:root`.
- In custom CSS and JS read tokens as variables: `var(--color-sand-500)`, `getComputedStyle(document.documentElement).getPropertyValue("--shadow-xl")`. `theme()` and `resolveConfig` are deprecated or removed.

## Custom utilities and variants

```css
@utility container-narrow { margin-inline: auto; max-width: 64rem; }   /* simple */
@utility tab-* { tab-size: --value(--tab-size-*, integer, [integer]); } /* theme, bare, arbitrary */

@custom-variant dark (&:where(.dark, .dark *));            /* class-based dark mode */
@custom-variant theme-midnight (&:where([data-theme="midnight"] *));

.card { background: white; @variant dark { background: black; } }
```

- `@layer utilities { .x {} }` no longer makes a variant-aware utility. Use `@utility`.
- `@layer base` and `@layer components` are native cascade layers; component classes can still be overridden by utilities.
- `@apply` works, but a CSS module, Vue/Svelte `<style>` or any separately bundled CSS must start with `@reference "../app/globals.css";` (or `@reference "tailwindcss";`) to see the tokens.
- `--alpha(var(--color-x) / 50%)` and `--spacing(4)` are the build-time helpers for custom CSS.
- Legacy JS plugins: `@plugin "@tailwindcss/typography";`.

## Class detection

- Tailwind scans source files as text. Every class must appear whole in the source:

```tsx
// breaks: bg-red-600 never appears as text
<div className={`bg-${color}-600`} />

// works
const tone = { red: "bg-red-600 hover:bg-red-500", blue: "bg-blue-600 hover:bg-blue-500" };
<div className={tone[color]} />
```

- Ignored by default: `.gitignore`d paths, `node_modules`, binaries, CSS files, lock files.
- Add a source: `@source "../node_modules/@acme/ui";`. Exclude: `@source not "../legacy";`. Base path: `@import "tailwindcss" source("../src");`.
- Safelist (replaces v3 `safelist`): `@source inline("{hover:,focus:,}underline");`, ranges like `@source inline("{hover:,}bg-red-{50,{100..900..100},950}");`.

## v3 habits that are wrong in v4

```
v3                         v4
@tailwind base/...         @import "tailwindcss"
shadow-sm / shadow         shadow-xs / shadow-sm
rounded-sm / rounded       rounded-xs / rounded-sm
blur-sm, drop-shadow-sm    blur-xs, drop-shadow-xs
outline-none               outline-hidden   (outline-none now really removes it)
ring (3px, blue)           ring-3 ring-blue-500   (ring is 1px currentColor)
bg-[--brand]               bg-(--brand)
!bg-red-500                bg-red-500!
first:*:pt-0               *:first:pt-0   (variants now read left to right)
grid-cols-[1fr,2fr]        grid-cols-[1fr_2fr]
bg-opacity-50              bg-black/50    (all *-opacity-* utilities removed)
transform-none             rotate-none / scale-none / translate-none
transition-[opacity,transform]  add translate,scale,rotate to the list
```

Other changed defaults:
- `border-*` and `divide-*` default to `currentColor`: always give a color (`border border-stone-200`).
- `hover:` only applies on devices that can hover. Never hide essential actions behind hover.
- Buttons get `cursor: default`; add `cursor-pointer` where wanted.
- Placeholder color is the text color at 50%.
- `space-y-*` and `divide-y-*` now use `:not(:last-child)`; prefer `flex flex-col gap-*`.
- The `hidden` attribute wins over `block` and `flex`.
- `container` has no `center` or `padding` options; extend it with `@utility container { ... }`.
- `corePlugins` and `separator` are gone. Sass, Less and Stylus are not supported alongside v4.

For a real migration run `npx @tailwindcss/upgrade` (Node 20+) on a new branch, then review the diff in a browser.

## Variants worth knowing

- Mobile first: unprefixed = all sizes, `md:` = 48rem and up. Ranges: `md:max-xl:`. Below a size: `max-md:`.
- Container queries are built in: `@container` on the parent, `@md:` on children, `@max-md:`, named `@container/main` + `@lg/main:`.
- State: `group-hover:`, `peer-invalid:`, `has-[:checked]:`, `not-focus:`, `in-focus:` (implicit group), `group-hover/item:` for nested groups.
- `data-[state=open]:` or bare boolean `data-active:`, `aria-expanded:`, `open:`, `inert:`, `starting:` (`@starting-style` entry transitions).
- `motion-safe:` and `motion-reduce:` for reduced motion, `forced-colors:`, `print:`, `pointer-coarse:`.
- RTL: prefer logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `rounded-s-*`). `rtl:` and `ltr:` exist for the rest. In this repo the UI is Arabic RTL, so physical `ml-`/`mr-`/`left-`/`right-` are almost always a bug.
- Arbitrary: `[mask-type:luminance]`, `[&>*]:p-2`, `supports-[display:grid]:`.

## Before you finish

1. Classes are whole strings (search for template literals that build class names).
2. No v3 names from the table above.
3. Tokens live in `@theme`, and runtime-swapped values use `@theme inline`.
4. Spacing and colors come from tokens, not one-off arbitrary values.
5. Look at the result in a browser at the project's test sizes; Tailwind errors are silent.
