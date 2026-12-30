# 404 & Global Error Boundaries (`not-found.tsx`, `error.tsx`) — Deep Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **404 Route:** `src/app/not-found.tsx` (Server Component exporting 404 `metadata`, renders `NotFoundClient`).
- **Error Boundary:** `src/app/error.tsx` (framework-required `"use client"` boundary accepting `error` and `reset`).
- **Implemented Capabilities:**
  - Minimalist dark-mode 404 screen with animated `#FFBE00` `404` badge and quick links to `/`, `/products`, and `/contact`.
  - Global runtime error screen logging `error` to `console.error`, displaying optional `error.digest`, and offering `Try again` (`reset()`) and `Home` (`/`).

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  Missing["Unknown Route / notFound()"] --> NF["src/app/not-found.tsx<br/>(RSC metadata)"]
  NF --> NFC["NotFoundClient.tsx<br/>Staggered Framer Motion 404"]
  Throw["Unhandled Render/Runtime Error"] --> Err["src/app/error.tsx<br/>('use client')"]
  Err --> Reset["reset() Retry / Link to '/'"]
```

## 3. Function-by-Function Deep Walkthroughs

- **`NotFoundClient` (`src/components/not-found/NotFoundClient.tsx`):** Uses 3 typed `Variants` (`containerVariants` `staggerChildren: 0.15`, `itemVariants`, `blockVariants` with spring hover/tap). Zero runtime calculations.
- **`ErrorPage` (`src/app/error.tsx`):** Calls `console.error("Root layout error caught:", error)` inside `useEffect([error])`; conditionally displays `Reference: {error.digest}` when Next.js attaches a digest.

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Animated `404` Yellow Block | `NotFoundClient.tsx` | `blockVariants` | Framer Motion | Static |
| 404 Action Buttons | `NotFoundClient.tsx` | `/`, `/products`, `/contact` | `next/link` | Static |
| Error Digest Pill | `src/app/error.tsx` | `error.digest` | Conditional render | Next.js error boundary |
| `Try again` Button | `src/app/error.tsx` | `reset` | `onClick={reset}` | Next.js error boundary |

## 5. State, URL Sync, Caching & MV Hooks

- **State / URL Sync / Caching / MVs:** None.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** convert `src/app/error.tsx` to a Server Component (framework requires `"use client"`).
- Do **NOT** move `metadata` from `src/app/not-found.tsx` into `NotFoundClient.tsx`.
- Do **NOT** display raw `error.stack` to users in `src/app/error.tsx`.

## 7. Extension Playbook & Source References

**Adding a route-specific error/not-found page:** Create `not-found.tsx` or `error.tsx` inside the target `src/app/<route>/` directory while reusing the same dark glassmorphic visual language.

| File | Responsibility |
| --- | --- |
| `src/app/not-found.tsx` | Server metadata wrapper for 404 |
| `src/components/not-found/NotFoundClient.tsx` | Animated 404 UI |
| `src/app/error.tsx` | Global client error boundary with `digest` and `reset` |
| `src/types/page.ts` | `ErrorProps` interface |
