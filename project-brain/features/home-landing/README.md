---
name: home-landing
description: Landing page assembling hero, animated experience/stock counters, category product carousel, about/USP sections, diagnostics bench loader, industries grid, partner marquee, India presence map, testimonials, blog preview, and quote CTA. Use when modifying `/` sections, dynamic imports, or homepage storytelling components.
status: Verified
routes: ["/"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: Home Landing Page (`home-landing`)

## Scope & Boundaries

- **Use when**: Modifying `src/app/page.tsx`, homepage section order, `next/dynamic` imports, `<Suspense>` fallbacks, `HeroSection`, `StatsStrip`, `ProductsCarousel`, `AboutSection`, `WhyChooseUs`, `PartnersMarquee`, `Testimonials`, `BlogSection`, or the inline `industries` / CTA sections.
- **Do NOT use when**: Modifying hydraulic cylinder physics (`diagnostics-bench`), India SVG map state handling (`global-presence-map`), catalog filtering (`product-catalog`), or global header/footer/preloader (`layout-navigation`).

## A. Feature Overview & Page Docs

- **Purpose:** Primary brand showcase and B2B entry funnel for Shreeji Hydraulics (`Teckon® Quality Spares`). Establishes authority (ISO 9001:2015, Rajkot HQ since 2000), surfaces one representative spare per category, previews technical guides, and routes buyers to `/products`, `/contact`, `/#diagnostics`, or direct phone call (`+91-63518 79842`).
- **Users:** Earthmoving fleet owners, spare-parts wholesalers, mechanics, and procurement engineers.
- **Companion Page Doc:** [`project-brain/pages/home.md`](../../pages/home.md)

## B. Complete Functionality

1. **Above-the-fold Hero (`HeroSection`, `#hero`)** renders `<h1>`, badge, and `<p>` immediately at `opacity: 1` (frame-0 LCP paint; no `animate-pulse` or Framer Motion opacity hide) with `preload` on `hero-banner.webp`. **Animated Stats Strip (`StatsStrip`)** displays 4 KPI cards (`Years of Experience`, `States Served: 6+`, `Products in Stock: 5,000+`, `Client Satisfaction: 99%`) with `cancelAnimationFrame` cleanup.
2. **Top Products Carousel (`ProductsCarousel`, `#catalogue`)** using Swiper (`Autoplay`, `Pagination`) to show 9 category cards (1 deterministic product per category passed from `HomePage` via `ProductsCarouselProps`; no `@/lib/data` import or post-mount `setTimeout` swap).
3. **Brand Storytelling (`AboutSection`, `#about`)** and **Value Propositions (`WhyChooseUs`, `#why-choose-us`)**, both pulling dynamic experience text via `getExperienceText()`.
4. **Interactive Sub-Features:** Lazy-loads `DiagnosticsBenchLoader` (`#diagnostics`, `ssr: false`) and `GlobalPresence` (`#presence`, viewport-gated `ssr: false` map).
5. **Industries & Machinery (`#industries`):** 3 server-rendered cards (`Construction & Earthmoving`, `Mining & Heavy Excavation`, `Infrastructure & Roadworks`) wrapped in `HoverCard`.
6. **Social Proof & Content:** `PartnersMarquee` (`#partners`), `Testimonials` (`#testimonials` importing `TESTIMONIALS` from `@/lib/testimonials`), `BlogSection` (`#latest-blog` receiving 3 `BlogPostSummary` items from `HomePage`), and bottom quote CTA (`#cta`).
7. **Structured Data:** Injects `WebSite` JSON-LD using `COMPANY.url`.
8. **Failure/Loading Behavior:** `ProductsCarousel`, `DiagnosticsBenchLoader`, and `Testimonials` sit inside `<Suspense>` boundaries with dedicated spinners/loading text.

## C. Business Logic & Key Formulas

- **StatsStrip cubic ease-out counter (`Counter` in `src/components/home/StatsStrip.tsx`):**
  - Triggers once when `useInView(ref, { once: true, margin: "-50px" })` is true.
  - `progress = Math.min((Date.now() - startTime) / duration, 1)` where `duration` defaults to `2000` ms.
  - `eased = 1 - Math.pow(1 - progress, 3)`
  - `count = Math.floor(eased * end)` formatted with `count.toLocaleString()`.
- **Dynamic Experience Stat (`getYearsOfExperience` in `src/lib/utils.ts`):**
  - `CURRENT_RUNNING_YEAR = 2026`, `COMPANY.founded = 2000` → returns `Math.max(0, year - COMPANY.founded)` (`26`).
- **ProductsCarousel Deterministic Category Selection (`src/app/page.tsx`):**
  - `HomePage` reads `const { products, blogs } = await getHomePageData();`, selects the first matching item in `products` for each of the 9 categories (`jcb`, `hitachi`, `terex`, `cat`, `breakers`, `l770`, `excavator`, `filters`, `general`), and passes the 9-item array to `ProductsCarousel` via `ProductsCarouselProps`.
  - Projects `blogs.slice(0, 3)` to `BlogPostSummary[]` (stripping `content`) and passes it to `BlogSection` via `BlogSectionProps`.
  - Neither `ProductsCarousel` nor `BlogSection` imports `@/lib/data`, keeping `PRODUCTS` and `BLOG_POSTS` completely out of the `/` client bundle (`290.3 KB` gz total JS, `1` preloaded image).
- **ProductsCarousel Responsive Breakpoints:**
  - `slidesPerView: 1` (mobile), `2` (`≥ 640px`), `4` (`≥ 1024px`), `spaceBetween: 24`, `autoplay.delay: 4000`, `disableOnInteraction: false`.

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>COMPANY, PRODUCTS, BLOG_POSTS, TESTIMONIALS"] --> DB["src/lib/db.ts<br/>getHomePageData()"]
  DB --> Home["src/app/page.tsx<br/>HomePage (RSC)"]
  Home --> Static["HeroSection / StatsStrip / AboutSection / WhyChooseUs / Industries / CTA"]
  Home --> Dyn["next/dynamic (ssr: true)<br/>ProductsCarousel, PartnersMarquee, GlobalPresence, Testimonials, BlogSection"]
  Home --> Bench["DiagnosticsBenchLoader<br/>dynamic(ssr: false)"]
  Dyn --> PC["ProductCard (clickedSlug ViewTransition)"]
  Dyn --> Map["IndiaMapChart (ssr: false, viewport-gated)"]
```

## E. Key Types & Interfaces

From `src/types/home.ts` and `src/types/industry.ts`:

```typescript
export interface Feature {
  icon: ComponentType<{ className?: string; size?: number }>;
  label: string;
}

export interface CounterProps {
  end: number;
  duration?: number;
}

export interface StatItem {
  end: number;
  suffix: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  tag: string;
  description: string;
}

export interface Testimonial {
  name: string;
  company: string;
  quote: string;
  rating: number;
}

export interface Usp {
  icon: ComponentType<{ size?: number; className?: string }>;
  title: string;
  description: string;
}

export interface Industry {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}
```

## F. Frontend & Backend Implementation

- **Route:** `src/app/page.tsx` (`HomePage`, async RSC calling `await getHomePageData()`).
- **Dynamic imports (`ssr: true`):** `ProductsCarousel`, `AboutSection`, `WhyChooseUs`, `PartnersMarquee`, `GlobalPresence`, `Testimonials`, `BlogSection`.
- **Client-only loader (`ssr: false`):** `DiagnosticsBenchLoader.tsx` wraps `DiagnosticsBench`.
- **Shared primitives reused:** `HoverCard` (server-rendered Industries cards), `ProductCard` (carousel slides with `clickedSlug`), `SafeImage`, `formatDate`, `getYearsOfExperience`, `getExperienceText`.
- **No Server Actions or API routes** on `/`.

## G. Database Structure & Materialized Views

- **Tables / MVs:** None (static-first architecture).
- **Data access:** `getHomePageData()` (`src/lib/db.ts`) runs `Promise.all([getProducts(), getBlogPosts(), getCompanyInfo()])` backed by process-local `localCache: Map<string, unknown>` and `React.cache`. `HomePage` passes the 9 category products to `ProductsCarousel` and 3 `BlogPostSummary` items to `BlogSection`. `Testimonials` imports the leaf module `src/lib/testimonials.ts`; `HeroSection` and `StatsStrip` import `src/lib/company.ts`.

## H. Edge Cases, Guardrails & Verification

- **Do NOT** re-import `@/lib/data` in `ProductsCarousel`, `BlogSection`, `Testimonials`, `HeroSection`, or `StatsStrip` (re-pulls `PRODUCTS` / `BLOG_POSTS` into the `/` client bundle).
- **Do NOT** hide `HeroSection` `<h1>` or `<p>` behind `initial={{ opacity: 0 }}` (delays LCP).
- **Do NOT** remove `<Suspense>` wrappers around `ProductsCarousel`, `DiagnosticsBenchLoader`, or `Testimonials`.
- **Do NOT** add CSS `transform` transitions on `HoverCard` (`y: -4`), `StatsStrip` (`whileHover={{ y: -4 }}`), `WhyChooseUs` (`whileHover={{ y: -4 }}`), or `BlogSection` (`whileHover={{ y: -6 }}`) cards animated by Framer Motion `whileHover`. Keep non-transform CSS transitions explicitly scoped to `transition-[box-shadow,background-color,border-color]`.
- **Do NOT** change section `id` attributes (`#hero`, `#catalogue`, `#about`, `#why-choose-us`, `#diagnostics`, `#industries`, `#partners`, `#presence`, `#testimonials`, `#latest-blog`, `#cta`) — navigation links depend on them.
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/app/page.tsx` | Home route entrypoint, `WebSite` JSON-LD, dynamic imports, `#industries` & `#cta` sections |
| `src/components/home/HeroSection.tsx` | Above-the-fold hero banner (`#hero`) |
| `src/components/home/StatsStrip.tsx` | 4 glassmorphic KPI cards with `Counter` cubic ease-out RAF animation |
| `src/components/home/ProductsCarousel.tsx` | Swiper category carousel (`#catalogue`), 9 categories, SSR-safe random mount pick |
| `src/components/home/AboutSection.tsx` | Brand overview section (`#about`) with dynamic years of experience |
| `src/components/home/WhyChooseUs.tsx` | USP cards (`#why-choose-us`) with `getExperienceText()` |
| `src/components/home/DiagnosticsBenchLoader.tsx` | `ssr: false` client boundary lazy-loading `DiagnosticsBench` |
| `src/components/home/PartnersMarquee.tsx` | Continuous CSS marquee of machinery brands (`#partners`) |
| `src/components/home/Testimonials.tsx` | Customer testimonials section (`#testimonials`) reading `src/lib/testimonials.ts` |
| `src/components/home/BlogSection.tsx` | Latest blog preview (`#latest-blog`) with transition-on-demand `<ViewTransition>` |
| `src/components/ui/HoverCard.tsx` | Client `whileHover` motion wrapper accepting server-rendered children |
| `src/types/home.ts` | `Feature`, `CounterProps`, `StatItem`, `Testimonial`, `Usp` interfaces |
| `src/types/industry.ts` | `Industry` interface |
