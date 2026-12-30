---
name: global-presence-map
description: Interactive Pan-India supply network section featuring a viewport-gated dynamic SVG India map (@svg-maps/india) highlighting Gujarat, Rajasthan, Maharashtra, and Madhya Pradesh with hover/click state details panel. Use when modifying `#presence`, state coverage info, or IndiaMapChart styling.
status: Verified
routes: ["/#presence"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: Global Presence Map (`global-presence-map`)

## Scope & Boundaries

- **Use when**: Modifying `GlobalPresence.tsx`, `IndiaMapChart.tsx`, highlighted Indian states, city hubs, or `@svg-maps/india` rendering.
- **Do NOT use when**: Modifying homepage KPI counters (`home-landing`) or rajkot office Google Maps embed (`contact-inquiry`).

## A. Feature Overview & Page Docs

- **Purpose:** Visually communicates Teckon®'s Pan-India B2B distribution footprint anchored in Rajkot, Gujarat.
- **Users:** Prospective dealers and fleet buyers verifying regional delivery reach.
- **Companion Page Doc:** [`project-brain/pages/home.md`](../../pages/home.md)

## B. Complete Functionality

1. **Viewport-Gated Lazy Loading (`GlobalPresence`):** Observes section `#presence` with Framer Motion `useInView(ref, { once: true, margin: "-100px" })` and mounts the `ssr: false` `IndiaMapChart` dynamic bundle only once scrolled into view. Both the pre-`inView` placeholder and dynamic loading fallback use `h-[500px]` to prevent CLS jumps.
2. **Highlighted Distribution States (`IndiaMapChart`):** Uses `@svg-maps/india` vector geometry to highlight 4 primary states (`gj`, `rj`, `mh`, `mp`):
   - `gj` — Gujarat (`Rajkot (HQ)`, `Primary Supply Hub`, `#FFBE00`)
   - `rj` — Rajasthan (`Jaipur & Jodhpur`, `Key Distribution Partner`, `#FF9D3D`)
   - `mh` — Maharashtra (`Pune & Mumbai`, `Distribution Hub`, `#FF6B35`)
   - `mp` — Madhya Pradesh (`Indore & Bhopal`, `Central Network Node`, `#E84393`)
3. **Interactive State Selection:** Supports both hover and click selection; defaults to `selected = "gj"`. Shows a dynamic active state details card beneath the map.

## C. Business Logic & Key Formulas

- **Active state precedence:** `const activeId = selected ?? hovered;`
  - Selected state takes priority over hover unless `selected` is cleared (`null`).
- **Highlighted state lookup:** `HIGHLIGHT: Set<string> = new Set(["gj", "rj", "mh", "mp"])`.
- **Static Tailwind class maps:** `GLOW_CLASSES`, `PANEL_STYLE_CLASSES`, `ICON_BG_CLASSES`, `TEXT_COLOR_CLASSES`, and `BADGE_BG_CLASSES` map state codes (`gj`, `rj`, `mh`, `mp`) to full static class strings so Tailwind v4 JIT retains every utility class.

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  Scroll["Scroll into #presence<br/>(useInView -100px)"] --> GP["GlobalPresence.tsx"]
  GP --> Dyn["next/dynamic (ssr: false)<br/>IndiaMapChart.tsx"]
  Pkg["@svg-maps/india"] --> Dyn
  User["Hover / Click State"] --> State["selected ?? hovered"]
  State --> Lookup["STATE_INFO[activeId] + Class Maps"]
  Lookup --> Panel["Active State Details Card"]
```

## E. Key Types & Interfaces

From `src/types/home.ts`:

```typescript
export interface StateInfo {
  name: string;
  city: string;
  role: string;
  icon: ComponentType<{ className?: string }>;
  color: string;
}

export interface MapLocation {
  id: string;
  state: string;
  note: string;
}
```

## F. Frontend & Backend Implementation

- **Section wrapper:** `src/components/home/GlobalPresence.tsx` (`"use client"`, `dynamic(..., { ssr: false })`).
- **Map component:** `src/components/home/IndiaMapChart.tsx` (`"use client"`, imports `@svg-maps/india`).
- **Backend / APIs:** None.

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. State metadata lives in `STATE_INFO` inside `src/components/home/IndiaMapChart.tsx`.

## H. Edge Cases, Guardrails & Verification

- **Do NOT** construct Tailwind classes dynamically (e.g. `` `bg-[${info.color}]` ``) — always add entries to the static `*_CLASSES` lookup maps so Tailwind v4 includes them in CSS output.
- **Do NOT** remove `ssr: false` from the `IndiaMapChart` dynamic import unless confirming `@svg-maps/india` bundle cost and hydration match.
- **Do NOT** remove `useInView` viewport gating without considering homepage initial JS payload.
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/components/home/GlobalPresence.tsx` | `#presence` section, viewport gating (`useInView`), `ssr: false` dynamic loader |
| `src/components/home/IndiaMapChart.tsx` | `@svg-maps/india` SVG rendering, state hover/click state, class lookup maps, details panel |
| `src/types/home.ts` | `StateInfo`, `MapLocation` interfaces |
