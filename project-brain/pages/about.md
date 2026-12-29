# About Page (`/about`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/about/page.tsx` (Server Component, canonical `/about`, `AboutPage` + `Organization` JSON-LD).
- **URL Params:** None (hash anchors: `#about-hero`, `#pillars`, `#leadership`, `#vision-mission`, `#values`, `#cta`).
- **Implemented Capabilities:**
  - Hero banner with dynamic years of experience (`getYearsOfExperience()`).
  - 3 Innovation Pillars cards, 2 Founder cards (`Mr. J.C. Patel`, `Mr. Alpesh Patel`) with direct `tel:` pills, sticky Vision & Mission cards wrapped in `HoverCard`, 5 Core Values grid, and bottom quote CTA.

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>COMPANY"] --> Utils["src/lib/utils.ts<br/>getYearsOfExperience()"]
  Inline["Inline constants:<br/>pillars, founders, values"] --> Page["src/app/about/page.tsx (RSC)"]
  Utils --> Page
  Data --> Page
  Page --> UI["AboutPage HTML + AboutPage JSON-LD<br/>HoverCard (Vision/Mission)"]
```

## 3. Function-by-Function Deep Walkthroughs

### A. `getYearsOfExperience` — `src/lib/utils.ts`

- **Source & Signature:** `export function getYearsOfExperience(currentYear: number = 2026): number`
- **Formula:** `Math.max(0, (currentYear || 2026) - COMPANY.founded)` → `26`.
- **UI Mapping:** Interpolated in hero subtitle (`"over 26 years supplying..."`).

### B. Founder Phone Link Formatting — `src/app/about/page.tsx`

- **Logic:** Strips whitespace via `founder.phone.replace(/\s+/g, "")` inside `tel:` links (`+919426202945`, `+919426915578`).

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Hero Experience Subtitle | `src/app/about/page.tsx` | years integer | `getYearsOfExperience()` | `COMPANY.founded` (`2000`) |
| Innovation Pillars (3) | `src/app/about/page.tsx` | `pillars[]` | `.map` | Inline constant `pillars` |
| Founder Cards (2) & `tel:` Pills | `src/app/about/page.tsx` | `founders[]` | `.phone.replace(/\s+/g, "")` | Inline constant `founders` |
| Vision & Mission Cards | `src/app/about/page.tsx` → `HoverCard.tsx` | static copy | None | Inline JSX |
| Core Values Grid (5) | `src/app/about/page.tsx` | `values[]` | `.map` | Inline constant `values` |
| `AboutPage` JSON-LD | `src/app/about/page.tsx` | `aboutSchema` | Inline object | `COMPANY` + founder names |

## 5. State, URL Sync, Caching & MV Hooks

- **State / URL Sync / Caching / MVs:** None — pure static RSC.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** hardcode `"26"` in hero copy — keep `getYearsOfExperience()`.
- Do **NOT** add CSS transform transitions directly onto `HoverCard` containers (conflicts with Framer Motion `whileHover`).

## 7. Extension Playbook & Source References

**Adding a core value or pillar:** Append an entry typed with `ValueItem` or `Pillar` (`src/types/about.ts`) to the inline array in `src/app/about/page.tsx` and run `npm run lint && npm run typecheck && npm test && npm run build`.

| File | Responsibility |
| --- | --- |
| `src/app/about/page.tsx` | About RSC, `AboutPage` JSON-LD, pillars, founders, vision/mission, values |
| `src/components/ui/HoverCard.tsx` | Client motion wrapper for Vision & Mission cards |
| `src/lib/utils.ts` | `getYearsOfExperience` |
| `src/types/about.ts` | `Pillar`, `ValueItem`, `Founder` |
