# Careers Page (`/careers`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/careers/page.tsx` (Server Component, canonical `/careers`, `WebPage` JSON-LD).
- **URL Params:** None (hash anchors: `#careers-hero`, `#culture`, `#opportunities`).
- **Implemented Capabilities:**
  - Hero banner, 3 Culture Value cards (`Growth Mindset`, `Collaborative Culture`, `Reward Excellence`), and HR resume submission card with direct `mailto:` link (`shreejihyd4008@gmail.com`).

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>COMPANY"] --> Page["src/app/careers/page.tsx (RSC)"]
  Inline["cultureValues (3)"] --> Page
  Page --> UI["Culture Cards + HR mailto CTA + WebPage JSON-LD"]
```

## 3. Function-by-Function Deep Walkthroughs

- **Pure Static Rendering:** Maps `cultureValues: CultureValue[]` into 3 cards and renders an anchor CTA pointing to `mailto:shreejihyd4008@gmail.com?subject=Resume%20Submission%20...`.

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Hero Banner | `src/app/careers/page.tsx` | Static JSX | None | `/images/careers-hero.webp` |
| Culture Cards (3) | `src/app/careers/page.tsx` | `v.title`, `v.desc`, `v.icon` | `.map` | Inline constant `cultureValues` |
| Resume `mailto:` Button | `src/app/careers/page.tsx` | Static `href` | None | Hardcoded HR email |
| `WebPage` JSON-LD | `src/app/careers/page.tsx` | `careersSchema` | Inline object | `COMPANY.url` |

## 5. State, URL Sync, Caching & MV Hooks

- **State / URL Sync / Caching / MVs:** None — pure static RSC.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** add a live form/backend ATS without explicit scope approval — HR email uses `mailto:`.
- **Known legacy string:** Line 148 uses URL-encoded `Teckon%E2%84%A2` (`™`) in the `mailto:` subject query string.

## 7. Extension Playbook & Source References

**Adding a culture value:** Append a `CultureValue` (`src/types/careers.ts`) to `cultureValues` in `src/app/careers/page.tsx`.

| File | Responsibility |
| --- | --- |
| `src/app/careers/page.tsx` | Careers RSC, culture cards, HR `mailto:` CTA, `WebPage` JSON-LD |
| `src/types/careers.ts` | `CultureValue` interface |
