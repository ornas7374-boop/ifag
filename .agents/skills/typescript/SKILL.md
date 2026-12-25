---
name: typescript
description: "Write and review strict, modern TypeScript (5.x to 7): typing data from APIs and Supabase, narrowing and discriminated unions, generics, satisfies, as const, utility types, tsconfig for Next.js and bundlers, and the 6.0/7.0 default changes. Use whenever you write or fix .ts or .tsx code, design types for props, API payloads or database rows, see a type error, or touch tsconfig.json, even if the user doesn't say 'TypeScript'."
---

# TypeScript

Written from the official handbook and release notes (github.com/microsoft/TypeScript-Website, `packages/documentation/copy/en/`, commit 0f42ac7). Check the version first: `node_modules/typescript/package.json`. This repo pins `typescript@^5` (5.9.3 installed); npm `latest` is 7.x, the native Go compiler.

## The goal

Types exist so that wrong code fails to compile and readers can trust a signature. Prefer the type checker proving something over a comment claiming it. Every `any`, `as` and `!` is a place where that proof stops; keep them rare, local and justified.

## Rules that matter most

1. **`strict: true`**, never turned off to silence errors. Worth adding: `noUncheckedIndexedAccess` (arrays and records may be `undefined`), `noImplicitOverride`, `exactOptionalPropertyTypes` when the codebase can bear it.
2. **`unknown` at the edges, never `any`.** `fetch().json()`, `JSON.parse`, `localStorage`, form data, webhook bodies and `catch (e)` are `unknown` until checked. Validate with a schema (Zod, Valibot) or a type guard, then the rest of the code is typed for free.
3. **Narrow instead of asserting.** `typeof`, `instanceof`, `in`, `Array.isArray`, equality, truthiness, and discriminated unions narrow automatically. `as X` only after a check the compiler can't see; `as unknown as X` is a bug in waiting.
4. **Model states as discriminated unions**, not bags of optional fields:

```ts
type Booking =
  | { status: "pending"; requestedAt: string }
  | { status: "confirmed"; confirmedAt: string; total: number }
  | { status: "cancelled"; reason: string };

function label(b: Booking): string {
  switch (b.status) {
    case "pending": return "Waiting";
    case "confirmed": return `${b.total} SAR`;
    case "cancelled": return b.reason;
    default: { const never: never = b; return never; } // new status = compile error
  }
}
```

5. **`satisfies` to check without widening**, `as const` to keep literals:

```ts
const routes = { home: "/", trips: "/trips" } as const satisfies Record<string, `/${string}`>;
type Route = (typeof routes)[keyof typeof routes]; // "/" | "/trips"
```

6. **Derive types instead of repeating them.** `typeof value`, `keyof T`, `T[K]`, `ReturnType<typeof fn>`, `Awaited<ReturnType<typeof fetchTrip>>`, `Parameters<typeof fn>[0]`, `ComponentProps<typeof Button>`. One source of truth, the rest follows.
7. **Let inference work.** Annotate exported function parameters and return types of public APIs; leave locals and callbacks inferred. Don't annotate what the compiler already knows.
8. **`type` vs `interface`:** either is fine; use `interface` for object shapes others extend, `type` for unions, mapped and conditional types. Be consistent within a file.
9. **Avoid `enum` and `namespace`** in new code. Use string literal unions or `as const` objects. They are runtime syntax that `--erasableSyntaxOnly` (TS 5.8, for Node's type stripping) rejects, along with parameter properties and `import x = require()`.
10. **`import type`** for type-only imports; with `verbatimModuleSyntax` the compiler enforces it and the emitted imports stay exactly as written.

## Utility types

```
Partial<T> Required<T> Readonly<T>     shape modifiers
Pick<T,K> Omit<T,K>                     select / drop keys
Record<K,V>                             dictionary (with noUncheckedIndexedAccess)
Exclude<U,X> Extract<U,X> NonNullable<T>   filter unions
ReturnType Parameters Awaited InstanceType   derive from functions/classes
NoInfer<T> (5.4)                        stop a parameter from driving inference
```

## Generics

- Add a type parameter only when it links two places (input to output, or two inputs). A generic used once is just `unknown` with extra steps.
- Constrain it: `<T extends { id: string }>`.
- `const T` parameters (5.0) infer literal types without the caller writing `as const`.
- Mapped and template literal types (`{ [K in keyof T as `on${Capitalize<K & string>}`]: ... }`) are powerful; use them in library-like code, not in everyday components.

## Newer features to use

```
satisfies                 4.9  check a value against a type, keep its literal type
const type params         5.0  <const T>
using / await using       5.2  auto-dispose resources (Symbol.dispose)
NoInfer                   5.4  keep a parameter from driving inference
closure narrowing         5.4  narrowing survives into callbacks after the last assignment
inferred type predicates  5.5  arr.filter(x => x !== undefined) now narrows
--erasableSyntaxOnly      5.8  forbid enums, namespaces, parameter properties
import defer              5.9
```

## React and Next.js

- Props: `type Props = { ... }` plus `ComponentProps<"button">` to extend native elements; `children: React.ReactNode`.
- Don't type components as `React.FC`; type the props parameter.
- Events: `React.ChangeEvent<HTMLInputElement>`, `React.FormEvent<HTMLFormElement>`.
- `useState<Trip | null>(null)` when the initial value doesn't show the full type.
- Next.js App Router: `params` and `searchParams` are Promises in Next 15+; `await` them.
- Server actions and route handlers receive untrusted input: parse, don't cast.
- Supabase: generate types (`supabase gen types typescript`) and pass `Database` to `createClient<Database>()`; use `Tables<"bookings">` style helpers instead of hand-written row types.

## tsconfig

For a bundler or Next.js app: `"module": "esnext"`, `"moduleResolution": "bundler"`, `"noEmit": true`, `"isolatedModules": true`, `"jsx": "react-jsx"` (Next writes `preserve`), `"strict": true`, `"skipLibCheck": true`. Use `paths` without `baseUrl`.

TypeScript 6.0 changed defaults and deprecated options that TypeScript 7 removes:
- Defaults: `strict: true`, `module: esnext`, `target` = latest ES, `types: []` (list `@types` packages explicitly, e.g. `"types": ["node"]`), `rootDir: "."`, `noUncheckedSideEffectImports: true`.
- Deprecated: `target: es5`, `downlevelIteration`, `moduleResolution: node`/`node10`/`classic`, `module: amd`/`umd`/`systemjs`/`none`, `baseUrl`, `outFile`, `esModuleInterop: false`, `allowSyntheticDefaultImports: false`, import `asserts`.
- Upgrading from 5.x: fix these first, then try 6.0, then 7 (`@typescript/native-preview`).

## When a type error appears

Read the last line of the error first: it names the exact property that failed. Fix the data or the type, in that order of preference. Don't add `// @ts-ignore`; if a suppression is truly needed use `// @ts-expect-error` with a reason, so it fails when no longer needed.

## Before you finish

Run the project's type check (`npx tsc --noEmit`, or the build), and confirm no new `any`, `as`, `!` or `@ts-` comments were added without a reason.
