# Quality Page (`/quality`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/quality/page.tsx` (Server Component, canonical `/quality`, `WebPage` JSON-LD).
- **URL Params:** None (hash anchors: `#quality-hero`, `#process`, `#certifications`, `#cta`).
- **Implemented Capabilities:**
  - Hero banner, 6-stage manufacturing process grid (`01 Design & Development` → `06 Final Testing`) wrapped in `HoverCard`, 4 certifications/accreditations cards, and CTA linking to `/contact`.

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>COMPANY"] --> Page["src/app/quality/page.tsx (RSC)"]
  Inline["Inline constants:<br/>steps (6), certs (4)"] --> Page
  Page --> Cards["HoverCard Process Grid + Certifications Grid + WebPage JSON-LD"]
```

## 3. Function-by-Function Deep Walkthroughs

- **Pure Static Rendering:** `QualityPage` runs no runtime calculations or data aggregations. It maps typed `steps: StepItem[]` (`01`–`06`) and `certs: CertItem[]` directly into JSX and serializes `qualitySchema` using `COMPANY.url`.

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Hero Banner | `src/app/quality/page.tsx` | Static JSX | None | `/images/quality-manufacturing.webp` |
| 6-Stage Process Cards | `src/app/quality/page.tsx` → `HoverCard.tsx` | `step.num`, `title`, `description`, `icon` | `.map` | Inline constant `steps` |
| Certification Cards (4) | `src/app/quality/page.tsx` | `cert.title`, `desc`, `icon` | `.map` | Inline constant `certs` |
| `WebPage` JSON-LD | `src/app/quality/page.tsx` | `qualitySchema` | Inline object | `COMPANY.url` |

## 5. State, URL Sync, Caching & MV Hooks

- **State / URL Sync / Caching / MVs:** None — pure static RSC.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** mix CSS transform transitions onto `HoverCard` containers animated by Framer Motion `whileHover`.
- Do **NOT** omit `BreadcrumbBar` or `alternates: { canonical: "/quality" }`.

## 7. Extension Playbook & Source References

**Adding a manufacturing stage or certification:** Append an item matching `StepItem` or `CertItem` (`src/types/quality.ts`) to `steps` or `certs` in `src/app/quality/page.tsx`, then run `npm run lint && npm run typecheck && npm test && npm run build`.

| File | Responsibility |
| --- | --- |
| `src/app/quality/page.tsx` | Quality RSC, 6-stage process, 4 certifications, `WebPage` JSON-LD |
| `src/components/ui/HoverCard.tsx` | Client motion wrapper for process cards |
| `src/types/quality.ts` | `StepItem`, `CertItem` |
