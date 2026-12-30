# Home Page (`/`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/page.tsx` (async Server Component, inherits default metadata from `src/app/layout.tsx`, emits `WebSite` JSON-LD).
- **URL Params:** None (supports hash anchors: `#hero`, `#catalogue`, `#about`, `#why-choose-us`, `#diagnostics`, `#industries`, `#partners`, `#presence`, `#testimonials`, `#latest-blog`, `#cta`).
- **Implemented Capabilities:**
  - Hero banner, animated 4-card KPI strip (`StatsStrip`), Swiper 9-category product carousel (`ProductsCarousel`), About & Why Choose Us sections with dynamic experience years (`getExperienceText()`).
  - Interactive hydraulic cylinder physics simulator (`DiagnosticsBench` via `DiagnosticsBenchLoader`, `ssr: false`).
  - Inline 3-card Industries grid wrapped in `HoverCard`, partners CSS marquee, viewport-gated interactive India SVG map (`GlobalPresence` → `IndiaMapChart`, `ssr: false`).
  - Customer testimonials carousel/grid (`Testimonials`), latest blog preview (`BlogSection`), and bottom quote CTA.

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>PRODUCTS(38), BLOG_POSTS(15)"] --> DB["src/lib/db.ts<br/>getHomePageData()"]
  DB --> Page["src/app/page.tsx<br/>HomePage (RSC)"]
  Page --> Carousel["ProductsCarousel.tsx<br/>(9 deterministic category items)"]
  Page --> BlogSec["BlogSection.tsx<br/>(3 BlogPostSummary items)"]
  TestiLeaf["src/lib/testimonials.ts<br/>TESTIMONIALS(6)"] --> Testi["Testimonials.tsx"]
  Presets["PRESETS (DiagnosticsBench.tsx)"] --> Sim["stats + gaugeRotation + cylinderDims"]
  SVG["@svg-maps/india + STATE_INFO"] --> Map["IndiaMapChart.tsx<br/>(useInView gated, ssr: false, h-[500px])"]
  Utils["src/lib/utils.ts<br/>getYearsOfExperience / getExperienceText"] --> Stats["StatsStrip / AboutSection / WhyChooseUs"]
```

## 3. Function-by-Function Deep Walkthroughs

### A. `stats` (`useMemo`) — `DiagnosticsBench.tsx`

- **Source & Signature:** `src/components/home/DiagnosticsBench.tsx` — `const stats: SimulationStats = useMemo((): SimulationStats => { ... }, [values])`
- **Input Variables Table:**

| Variable | Type | Source | Unit / Default |
| --- | --- | --- | --- |
| `values.bore` | `number` | `PRESETS` or `customBore` | `mm` (preset `90–120`, slider `40–200`, default custom `100`) |
| `values.rod` | `number` | `PRESETS` or `customRod` | `mm` (preset `50–85`, slider `20–(bore-10)`, default custom `60`) |
| `values.stroke` | `number` | `PRESETS` or `customStroke` | `mm` (preset `840–1060`, slider `100–2000`, default custom `1000`) |
| `values.pressure` | `number` | `PRESETS` or `customPressure` | `bar` (preset `200–343`, slider `50–400`, default custom `200`) |
| `values.flow` | `number` | `PRESETS` or `customFlow` | `L/min` (preset `70–120`, slider `20–200`, default custom `80`) |

- **Step-by-Step Logic & Precedence:**
  1. Convert `bore`, `rod`, and `stroke` from `mm` to `cm` (`/ 10`).
  2. Compute circular areas: `areaPush = π * (boreCm / 2)²`, `areaRod = π * (rodCm / 2)²`, `areaPull = areaPush - areaRod`.
  3. Compute force in kgf (`pressure * area`) and convert to metric tons (`/ 1000`).
  4. Compute push-stroke displacement volume in liters (`(areaPush * strokeCm) / 1000`).
  5. Compute extend time in seconds (`(60 * volumeLiters) / flow`).
  6. Round each output via `parseFloat(x.toFixed(2))`.
- **Mathematical Formula & Worked Example (`jcb-3dx-lift`):**
  - `bore = 110 mm (11 cm)`, `rod = 70 mm (7 cm)`, `stroke = 1025 mm (102.5 cm)`, `pressure = 250 bar`, `flow = 80 L/min`.
  - `areaPush ≈ 95.03 cm²`, `areaRod ≈ 38.48 cm²`, `areaPull ≈ 56.55 cm²`.
  - `pushForceTons ≈ 23.76`, `pullForceTons ≈ 14.14`, `volumeLiters ≈ 9.74`, `extendTimeSec ≈ 7.31`.
- **Return Object → UI Display Mapping:**

| Returned Field | UI Component & Section | Formatter |
| --- | --- | --- |
| `pushForceTons` | `DiagnosticsBench` Readout Grid Card 1 | `{stats.pushForceTons} TONS` |
| `pullForceTons` | `DiagnosticsBench` Readout Grid Card 2 | `{stats.pullForceTons} TONS` |
| `volumeLiters` | `DiagnosticsBench` Readout Grid Card 3 | `{stats.volumeLiters} LTR` |
| `extendTimeSec` | `DiagnosticsBench` Readout Grid Card 4 & Hz badge | `{stats.extendTimeSec} SEC` / `x{(1 / Math.max(0.3, stats.extendTimeSec)).toFixed(1)}Hz` |

### B. `gaugeRotation` & `cylinderDims` (`useMemo`) — `DiagnosticsBench.tsx`

- **Source & Signature:** `src/components/home/DiagnosticsBench.tsx`
- **Formulas:**
  - `gaugeRotation = -97 + Math.min(Math.max(values.pressure / 400, 0), 1) * 194` (degrees around `(110, 110)`).
  - `barrelWidth = 85 + (values.stroke - 100) * (80 / 1900)`.
  - `barrelHeight = 20 + (values.bore - 40) * (36 / 160)`.
  - `rodHeight = Math.min(8 + (values.rod - 20) * (32 / 170), barrelHeight - 6)`.
  - `pistonX = (barrelX + 2) + extension * ((barrelX + barrelWidth - pistonWidth - 2) - (barrelX + 2))`.
  - `rodTipX = barrelX + barrelWidth + endCapWidth + extension * pistonRange`.
- **UI Mapping:** Drives Framer Motion needle rotation and SVG `<rect>`/`<circle>`/`<line>` attributes on the `viewBox="0 0 320 140"` blueprint.

### C. `Counter` & `getYearsOfExperience` — `StatsStrip.tsx` / `src/lib/utils.ts`

- **Source & Signature:** `export function getYearsOfExperience(currentYear: number = 2026): number` and `Counter({ end, duration = 2000 })`.
- **Formula:** `getYearsOfExperience = Math.max(0, (currentYear || 2026) - COMPANY.founded)`. `Counter` uses cubic ease-out `1 - (1 - min(elapsed / duration, 1))³` via `requestAnimationFrame` triggered once `useInView` fires.
- **UI Mapping:** `StatsStrip` cards display `26+`, `6+`, `5,000+`, `99%` via `count.toLocaleString()`.

### D. `ProductsCarousel` Category Sampling — `ProductsCarousel.tsx`

- **Source:** `src/components/home/ProductsCarousel.tsx`
- **Logic:** Module-level `defaultProducts` picks the first `PRODUCTS` entry per category for deterministic SSR. On mount (`useEffect` + `setTimeout(..., 0)`), replaces `products` with one random item per category from `categoriesList` (9 categories).

### E. `IndiaMapChart` State Lookup — `IndiaMapChart.tsx`

- **Source:** `src/components/home/IndiaMapChart.tsx`
- **Logic:** `const activeId = selected ?? hovered;` (default `selected = "gj"`). Looks up `STATE_INFO[activeId]` and static class maps (`GLOW_CLASSES`, `PANEL_STYLE_CLASSES`, `ICON_BG_CLASSES`, `TEXT_COLOR_CLASSES`, `BADGE_BG_CLASSES`).

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| KPI Counter Cards (4) | `StatsStrip.tsx` | `stat.end`, `stat.suffix` | `Counter`, `getYearsOfExperience` | Inline `stats` + `COMPANY.founded` |
| Category Carousel (9 slides) | `ProductsCarousel.tsx` → `ProductCard.tsx` | `product.*` | `defaultProducts` + mount sampler | `PRODUCTS` (`src/lib/data.ts`) |
| About / WhyChooseUs Experience Badge | `AboutSection.tsx`, `WhyChooseUs.tsx` | experience string | `getExperienceText()` | `COMPANY.founded` (`2000`) |
| Diagnostics Push/Pull/Vol/Time Cards | `DiagnosticsBench.tsx` | `stats.*` | `stats` `useMemo` | `PRESETS` or custom sliders |
| Pressure Gauge Needle | `DiagnosticsBench.tsx` | `gaugeRotation` | `gaugeRotation` `useMemo` | `values.pressure` (`bar`) |
| Cylinder Blueprint SVG | `DiagnosticsBench.tsx` | `cylinderDims.*` | `cylinderDims` `useMemo` + RAF | `values.*` + `extension` |
| Industries Cards (3) | `src/app/page.tsx` → `HoverCard.tsx` | `ind.title`, `ind.description` | Static map | Inline `industries` array |
| India Map State Details Card | `IndiaMapChart.tsx` | `activeInfo` | `selected ?? hovered` | `STATE_INFO` + `@svg-maps/india` |
| Testimonials | `Testimonials.tsx` | `name`, `company`, `quote`, `rating` | Static map | `TESTIMONIALS` (`src/lib/data.ts`) |
| Latest Blog Preview | `BlogSection.tsx` | `post.*` | `formatDate` | `BLOG_POSTS` (`src/lib/data.ts`) |

## 5. State, URL Sync, Caching & MV Hooks

- **URL Sync:** None (only hash anchor navigation `#diagnostics`, `#catalogue`, etc.).
- **Local State:** `DiagnosticsBench` (`activePreset`, `custom*`, `extension`, `direction`, `isSimulating`), `IndiaMapChart` (`hovered`, `selected`), `ProductsCarousel` (`products`, `clickedSlug`), `BlogSection` (`clickedSlug`).
- **Cache Hooks:** `HomePage` calls `await getHomePageData()` (`src/lib/db.ts`: `localCache` keys `"all_products"`, `"all_blog_posts"`, `"company_info"` + `React.cache`). Note: client widgets import `src/lib/data.ts` directly.
- **Materialized Views:** None.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** randomize `ProductsCarousel` during render (breaks hydration).
- Do **NOT** remove `ssr: false` from `DiagnosticsBenchLoader` or `IndiaMapChart` dynamic imports.
- Do **NOT** remove the `10 mm` bore-rod clearance clamp or `Math.max(0.3, stats.extendTimeSec)` animation floor in `DiagnosticsBench.tsx`.
- Do **NOT** use dynamic Tailwind string interpolation inside `IndiaMapChart.tsx`.
- Do **NOT** add CSS `transform` transitions on Framer Motion `whileHover` card containers (`StatsStrip`: `y: -4`, `WhyChooseUs`: `y: -4`, `BlogSection`: `y: -6`, `HoverCard`: `y: -4`); keep transitions scoped to `transition-[box-shadow,background-color,border-color]`.

## 7. Extension Playbook & Source References

**Adding a new homepage section:**
1. Create client/server component in `src/components/home/<Name>.tsx` with a unique `id="..."` attribute.
2. Add any new interface to `src/types/home.ts`.
3. Import via `next/dynamic(..., { ssr: true })` (or a `ssr: false` client loader if browser-only) in `src/app/page.tsx`.
4. Wrap interactive/Swiper sections in `<Suspense>` with a height-matched fallback.
5. Run `npm run lint && npm run typecheck && npm test && npm run build`.

| File | Responsibility |
| --- | --- |
| `src/app/page.tsx` | Home RSC, dynamic imports, `WebSite` JSON-LD, `#industries`, `#cta` |
| `src/components/home/HeroSection.tsx` | Hero banner (`#hero`) |
| `src/components/home/StatsStrip.tsx` | Animated KPI counters |
| `src/components/home/ProductsCarousel.tsx` | 9-category Swiper carousel |
| `src/components/home/AboutSection.tsx` | Brand overview (`#about`) |
| `src/components/home/WhyChooseUs.tsx` | USP grid (`#why-choose-us`) |
| `src/components/home/DiagnosticsBenchLoader.tsx` | `ssr: false` loader |
| `src/components/home/DiagnosticsBench.tsx` | Cylinder simulator & telemetry lab |
| `src/components/home/PartnersMarquee.tsx` | Brand marquee (`#partners`) |
| `src/components/home/GlobalPresence.tsx` | Viewport-gated map section (`#presence`) |
| `src/components/home/IndiaMapChart.tsx` | Interactive `@svg-maps/india` chart |
| `src/components/home/Testimonials.tsx` | Customer testimonials (`#testimonials`) |
| `src/components/home/BlogSection.tsx` | Latest blog preview (`#latest-blog`) |
