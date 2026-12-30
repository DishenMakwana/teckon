# Coding & Design Patterns

This document captures recurring patterns in this codebase. Agents and developers must follow these patterns to keep the project consistent.

---

## 1. Client vs. Server Components
- **Rule:** By default, all pages and components in `src/app/` are React Server Components (RSC) to maximize performance and SEO.
- **Page Folder Structure Rule:** Route folders under `src/app/` contain Next.js routing, metadata, and layout files. The existing `src/app/actions/` folder owns Server Actions. Framework-required client boundaries such as `error.tsx` stay in their convention location.
- **Component File Location Rule:** Put feature client UI in `src/components/<feature>/`; keep route wrappers server rendered. `EventsClient` and `NotFoundClient` follow this boundary. Import components using `@/components/`. Small shared client wrappers such as `HoverCard` may receive server-rendered children.
- Keep Client Components as small and nested as possible to maximize server rendering.

---

## 2. Static Data Management
- **Rule:** Do not hardcode product listings, reviews, or blogs directly inside pages.
- **Pattern:** Import them from `src/lib/data.ts`.
  ```typescript
  import { products, blogs, reviews } from '@/lib/data';
  ```
- If writing code that filters or displays these collections, do so programmatically.

---

## 3. URL Parameter Synchronization
- **Rule:** Product filters must sync with URL queries to allow sharing and back/forward navigation.
- **Pattern:** Use a combination of `useSearchParams`, `usePathname`, and `useRouter` to update the URL when a filter changes.
  ```typescript
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  function handleFilterChange(key: string, value: string) {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    replace(`${pathname}?${params.toString()}`);
  }
  ```

---

## 4. UI Layout & Responsive Design
- **Rule:** Design mobile-first using Tailwind CSS.
- **Pattern:**
  - Standard container: `container mx-auto px-4 md:px-8`
  - Responsive grids: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
  - Subtle hover transitions: `transition-all duration-300 hover:shadow-lg`

---

## 5. Metadata and SEO
- **Rule:** Every route should have optimized page metadata.
- **Pattern:** For static pages, export a metadata object:
  ```typescript
  import { Metadata } from 'next';

  export const metadata: Metadata = {
    title: 'Page Title | BrandName',
    description: 'Optimize page meta description with keywords.',
  };
  ```

---

## 6. Prettier Formatting (MUST FOLLOW)

**Config:** `.prettierrc`

All code written to `src/**/*.{ts,tsx}` files **must** comply with these rules at write-time:

| Rule             | Value   | What it means                                              |
|------------------|---------|------------------------------------------------------------|
| `semi`           | `true`  | Always end statements with a semicolon.                    |
| `trailingComma`  | `"es5"` | Add trailing commas in objects, arrays, and function params where ES5 allows. |
| `tabWidth`       | `2`     | Indent with **2 spaces**, never tabs.                      |
| `printWidth`     | `80`    | Use Prettier’s **80-column target**. It is not a hard limit for long strings or JSX attributes. |

### Formatting guidance
- **JSX attributes:** If a JSX element has multiple props that exceed 80 chars on one line, break each prop onto its own line:
  ```tsx
  // ✅ Correct — each prop on its own line
  <div
    className="flex items-center gap-1.5 bg-amber-50 border border-amber-200/60 rounded-lg px-3 py-2"
    onClick={handleClick}
  >

  // ❌ Wrong — exceeds 80 chars on one line
  <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200/60 rounded-lg px-3 py-2" onClick={handleClick}>
  ```
- **String literals / template strings:** Keep their content intact; let Prettier choose safe wrapping.
- **Ternary expressions:** Multi-line ternaries are preferred when the single-line form would exceed 80 chars.
- **Import statements:** If a single import has many named exports, Prettier will wrap them across lines.

---

## 7. ESLint Rules

**Config:** `eslint.config.mjs` (flat config format)

- Extends **`eslint-config-next/core-web-vitals`** and **`eslint-config-next/typescript`**.
- **Live config note (verified 2026-12-29):** `eslint.config.mjs` currently enforces `@typescript-eslint/no-explicit-any: "error"` and `@typescript-eslint/no-unused-vars` (plus 5 `"off"` overrides). It does **not** yet include custom `@typescript-eslint/typedef`, `@typescript-eslint/explicit-function-return-type`, `src/types/` placement, or `@/` alias rules — `npm test` (`scripts/quality-gates.test.mjs`) therefore currently fails 5/6 assertions. Run `npm run typecheck` for fresh Next.js route types and strict TypeScript checks.
- **Key rules to remember:**
  - No unused variables or imports.
  - React hooks rules (exhaustive deps, rules of hooks).
  - No `<img>` — use `next/image` (`<Image>`).
  - Use `next/link` for app navigation. Native anchors are allowed for external URLs, phone/email links, and resource documents such as `/sitemap.xml`. Never nest links.
  - Properly escape entities in JSX (use `&amp;` not `&`, `{" "}` for spaces).
  - No explicit `any`; use a specific domain type or `unknown` and narrow it.

---

## 8. Husky Pre-Commit Pipeline

**Hook:** `.husky/pre-commit`

Every `git commit` triggers this pipeline **before** the commit is accepted:

```
Step 1 → npm run lint    (runs: eslint --max-warnings=0)
Step 2 → npm run format  (runs: prettier --write "src/**/*.{ts,tsx}")
```

*(Verified 2026-12-29: `package.json` does not define `format:check`, and `.husky/pre-commit` does not yet invoke `typecheck` or `npm test`.)*

### What this means for agents writing code:
1. **Write ESLint-clean code on the first pass.** If `npm run lint` fails, the commit is rejected.
2. **Follow Prettier rules when writing code.** Although `npm run format` auto-formats `src/**/*.{ts,tsx}` on commit, writing pre-formatted code avoids unintended diffs.
3. **Never skip or disable these hooks.** They are the project's quality gate.
4. **Test before committing** — run `npm run lint`, `npm run format`, `npm run typecheck`, `npm test`, and `npm run build` manually as applicable.

---

## 9. Mandatory Post-Update Check

- **Rule:** After making any code changes, developers and agents **MUST** execute:
  ```bash
  npm run lint
  npm run format
  ```
  This guarantees codebase consistency and verifies zero syntax/style regressions.

---

## 10. TypeScript ownership and quality gates

`project-brain/standards/typescript.md` is the single authority for typing rules. Explicit function arguments/returns and object/array declarations are required by policy. Deterministic primitive inference and generic hook/destructuring inference are allowed. Domain interfaces/type aliases live in `src/types/` and use named exports and `@/types/` imports.

**Live enforcement drift (verified 2026-12-29):** `eslint.config.mjs` currently enforces `no-explicit-any` and `no-unused-vars` alongside Next.js presets, not the custom annotation/placement/alias rules asserted by `scripts/quality-gates.test.mjs` (`npm test` currently reports `1 passed, 5 failed`). `npm run typecheck` regenerates Next.js route definitions before compiling. Do not bypass hooks.
