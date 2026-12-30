# Events Page (`/events`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/events/layout.tsx` (owns server `metadata`, canonical `/events`) + `src/app/events/page.tsx` (RSC emitting `ItemPage` + `ItemList` JSON-LD and passing `events={EVENTS}` to `EventsClient`).
- **URL Params:** None (hash anchors: `#events-hero`, `#timeline`, `#cta`).
- **Implemented Capabilities:**
  - Alternating vertical exhibition timeline displaying all 10 entries from `EVENTS` with Framer Motion `whileInView` reveal animations, center year badges, watermark years, and lazy-loaded photography.
  - Emits `ItemPage` + `ItemList` JSON-LD from `EVENTS` and provides a `mailto:` CTA to schedule expo meetings.

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  Layout["src/app/events/layout.tsx<br/>(metadata)"] --> Page["src/app/events/page.tsx (RSC)"]
  Data["src/lib/data.ts<br/>EVENTS (10)"] --> Page
  Co["src/lib/company.ts<br/>COMPANY"] --> Page
  Page --> Schema["ItemPage + ItemList JSON-LD"]
  Page --> Client["src/components/events/EventsClient.tsx<br/>(events prop)"]
  Client --> TL["Alternating Timeline Cards<br/>(i % 2 reverse)"]
```

## 3. Function-by-Function Deep Walkthroughs

### A. Alternating Timeline & JSON-LD Mapping — `EventsClient.tsx`

- **Source:** `src/components/events/EventsClient.tsx`
- **Layout Parity Rule:** `i % 2 === 0 ? "" : "md:flex-row-reverse"` alternates content card and image card on desktop around the central vertical year badge (`hidden md:flex md:w-[8%]`).
- **Schema `startDate`:** Formats each event year as `` `${event.year}-01-01` `` inside `itemListElement` (`@type: "Event"`).

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Hero Banner | `EventsClient.tsx` | Static JSX | None | `/images/events-tradeshow.webp` |
| Event Content Card | `EventsClient.tsx` | `event.name`, `year`, `location`, `description` | `.map` | `EVENTS` (`src/lib/data.ts`) |
| Center Year Badge | `EventsClient.tsx` | `event.year` | `.map` | `EVENTS` |
| Event Photo Card | `EventsClient.tsx` | `event.image`, `event.name` | `next/image` (`loading="lazy"`) | `EVENTS` |
| `ItemPage` JSON-LD | `EventsClient.tsx` | `eventsListSchema` | `.map` over `EVENTS` | `EVENTS` + `COMPANY.url` |

## 5. State, URL Sync, Caching & MV Hooks

- **State / URL Sync / Caching / MVs:** None. Static import of `EVENTS` and `COMPANY`.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** move `export const metadata` into `EventsClient.tsx` — keep it in `src/app/events/layout.tsx` (server component).
- Do **NOT** omit `viewport={{ once: true, margin: "-100px" }}` on timeline `whileInView` animations.

## 7. Extension Playbook & Source References

**Adding a new trade-show entry:** Append a `CompanyEvent` (`src/types/company-info.ts`) object to `EVENTS` in `src/lib/data.ts` and add the corresponding image under `public/images/`. Timeline and JSON-LD update automatically.

| File | Responsibility |
| --- | --- |
| `src/app/events/layout.tsx` | Server metadata owner for `/events` |
| `src/app/events/page.tsx` | RSC wrapper emitting `ItemPage` JSON-LD and passing `EVENTS` prop |
| `src/components/events/EventsClient.tsx` | Timeline UI (`events` prop) |
| `src/types/company-info.ts` | `CompanyEvent` interface |
