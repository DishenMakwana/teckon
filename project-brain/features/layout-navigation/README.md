---
name: layout-navigation
description: Global app shell comprising RootLayout (Outfit font weights 400–900, env-gated GTM/GA4, SpeedInsights, Organization JSON-LD), Navbar dual-column mega-menu and mobile drawer, Footer (lazy badge images), QuickAccessRail, shared UI primitives (SafeImage with preload support, HoverCard, BreadcrumbBar, BackToTop), and custom 404/error boundaries. Use when modifying global chrome, navigation, error pages, or shared UI primitives.
status: Verified
routes: ["/", "/not-found"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: Layout, Navigation & Shared UI (`layout-navigation`)

## Scope & Boundaries

- **Use when**: Modifying `src/app/layout.tsx`, `Navbar.tsx`, `Footer.tsx`, `QuickAccessRail.tsx`, `SafeImage.tsx`, `HoverCard.tsx`, `BreadcrumbBar.tsx`, `BackToTop.tsx`, `not-found.tsx`, `NotFoundClient.tsx`, or `error.tsx`.
- **Do NOT use when**: Modifying route-specific business logic (`product-catalog`, `contact-inquiry`, etc.) or metadata file routes (`seo-aeo-metadata`).

## A. Feature Overview & Page Docs

- **Purpose:** Provides consistent branding (`Teckon®`), navigation across all routes and 9 product categories, floating quick-inquiry actions, graceful 404/error recovery, and reusable UI wrappers.
- **Users:** All visitors on every route.
- **Companion Page Doc:** [`project-brain/pages/not-found-and-error.md`](../../pages/not-found-and-error.md)

## B. Complete Functionality

1. **RootLayout (`src/app/layout.tsx`):** Loads `Outfit` Google Font (`--font-outfit`, weights `400`–`900`; unused `300` removed), sets `suppressHydrationWarning` on `<html>` (for the synchronous pre-paint `<head>` script tagging `data-preloader-skip="1"` or `data-preloader-active="1"`), exports typed `viewport: Viewport` (`width: "device-width"`, `initialScale: 1`, `maximumScale: 5`), sets `icons.apple: "/apple-icon.png"`, mounts `GoogleTagManager` and `GoogleAnalytics` only when `NEXT_PUBLIC_GTM_ID` / `NEXT_PUBLIC_GA_ID` are non-empty, renders `Organization`/`LocalBusiness` JSON-LD (reading `COMPANY` from `@/lib/company`), `Preloader` (in `<Suspense fallback={<div className="teckon-preloader" aria-hidden="true" />}>`), `Navbar` (in `<Suspense fallback={<div className="h-16 bg-[#0B0F19]" />}>`), `main`, `Footer`, `QuickAccessRail`, `BackToTop`, and `SpeedInsights` (in `<Suspense>`).
2. **Articulated CAD Blueprint Preloader (`Preloader.tsx`, `preloaderConfig.ts`, `teckonLogoPaths.ts`):** Reintroduced 2026-12-29 as an ultra-lightweight inline SVG + pure CSS GPU-composited Style 2 wireframe → solid fill animation (solid `#0B0F19` navy background with no grid overlay, `#FFBE00` gold trace, digging-in excavator strike with white/gold sparks, `O`-ring recoil, `27px` `QUALITY SPARES • SHREEJI HYDRAULICS` sub-tagline, `520px` progress bar, centered `100dvh` stage `min(520px, 86vw)`). Uses **clean geometric vector paths** (`5,316 → 1,315` chars, `-75.3%`, razor-straight `T`/`E`/`K`/`N` edges, smooth curves on `C`/`O`/`®`, `2px` seam overlaps on `T`→`E` and `E`→`C`; mirrored in `public/brand/teckon-preloader-dark.svg`). Configurable via `PRELOADER_SPEED_MS = 2300` (`--pl-scale`), locks scroll and hides `<header>` (`data-preloader-active="1"`, `z-index: 9999`), replays on initial load, refresh/hard refresh, brand logo clicks (`triggerPreloader()`), and route changes (`usePathname()`), bypasses under `prefers-reduced-motion: reduce`, and exposes an `Always skip` button backed by `localStorage` (`teckon_preloader_always_skip`).
3. **Navbar (`Navbar.tsx`):** Sticky `h-16` dark header matching `Footer.tsx` (`bg-teckon-dark-blue text-white border-b border-white/10`, scroll shadow `shadow-xl shadow-black/40` when `window.scrollY > 20`), flush yellow `<BrandLogo variant="yellow" preload />` PNG mark (`/brand/teckon-logo-yellow.png`, `1050×319`), 8 top-level links (`text-sm font-semibold`, `text-white/70 hover:text-[#FFBE00] hover:bg-white/5`, active `text-[#FFBE00] bg-white/10 font-bold`), `Get Quote` gold CTA, 720px **inverted** dual-column Products mega-menu (dark `#0B0F19` catalog panel, `#FFBE00` `CATEGORY CATALOG` header, 9 category rows inverting on hover to `hover:bg-white text-[#0B0F19]` with icon badge `bg-[#0B0F19] text-[#FFBE00]`, right `Telemetry & Force Bench` card inverted to white `#FFFFFF` with `#0B0F19` badge/heading/link), click-outside listener (`dropdownRef`), pathname-change auto-close, and dark `#0B0F19` mobile slide-out drawer with `<BrandLogo variant="yellow" />`.
4. **Footer (`Footer.tsx`):** Brand info with lazy `<BrandLogo variant="yellow" />` PNG mark (`/brand/teckon-logo-yellow.png`, `1050×319`; imports `COMPANY` from `@/lib/company`), category/navigation links, contact details, lazy-loaded certification badges (`iso-certified.webp`, `make-in-india.webp` use `loading="lazy"`), and social links.
5. **QuickAccessRail (`QuickAccessRail.tsx`):** Desktop-only (`hidden md:flex`) right-edge floating rail with WhatsApp (`919426915578`), Call Now (`+916351879842`), and Inquiry (`/contact`) tabs.
6. **Shared UI Primitives (`src/components/ui/`):**
   - `BrandLogo.tsx`: RSC-safe `next/image` wrapper for `yellow` (`/brand/teckon-logo-yellow.png`, used flush on dark `Navbar` & `Footer`) and `dark-badge` (`/brand/teckon-logo-dark-badge.png`, kept for light-background email header in `src/app/actions/contact.ts`) with exact `width`/`height` (zero CLS), `preload` support for above-the-fold Navbar, and default lazy loading for Footer.
   - `SafeImage.tsx`: Wraps `next/image`, catches `onError` to render styled fallback text, and omits `loading="lazy"` whenever `preload` or `priority` is true (prevents Next.js 16 `E803` error when mixing `preload` with `loading="lazy"`).
   - `HoverCard.tsx`: Client `motion.div` wrapper (`whileHover={{ y: -4 }}`, spring `stiffness: 380, damping: 35, mass: 0.8`) for server-rendered cards.
   - `BreadcrumbBar.tsx`: Renders Home icon link + chevron-separated crumbs (last crumb or link-less item rendered in `#FFBE00`).
   - `BackToTop.tsx`: Appears when `window.scrollY > 300`; smooth-scrolls to top.
7. **Error & 404 Boundaries:**
   - `src/app/not-found.tsx` (RSC metadata wrapper) → `NotFoundClient.tsx` (minimalist yellow 404 block, Framer Motion stagger, links to `/`, `/products`, `/contact`).
   - `src/app/error.tsx` (framework-required `"use client"` boundary) displays optional `error.digest`, `reset` retry button, and Home link.

## C. Business Logic & Key Formulas

- **Scroll Thresholds:**
  - `Navbar`: `scrolled = window.scrollY > 20`.
  - `BackToTop`: `visible = window.scrollY > 300`.
- **SafeImage Loading Rule (`SafeImage.tsx`):**
  - `imageLoading = loading || (preload || priority ? undefined : "lazy")`.

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  Root["src/app/layout.tsx<br/>Outfit + Env-gated GTM/GA + JSON-LD"] --> Nav["Navbar.tsx<br/>Mega-Menu + Mobile Drawer"]
  Root --> Main["main > Active Route"]
  Root --> Foot["Footer.tsx"]
  Root --> Rail["QuickAccessRail.tsx"]
  Root --> Top["BackToTop.tsx"]
  Main -->|notFound()| NF["not-found.tsx -> NotFoundClient.tsx"]
  Main -->|runtime throw| Err["error.tsx (reset)"]
```

## E. Key Types & Interfaces

From `src/types/navbar.ts`, `src/types/ui.ts`, and `src/types/page.ts`:

```typescript
export interface ProductCategory {
  name: string;
  href: string;
  desc: string;
  icon: ComponentType<{ className?: string; size?: number }>;
}

export interface NavLink {
  name: string;
  href: string;
  dropdown?: ProductCategory[];
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbBarProps {
  items: BreadcrumbItem[];
}

export interface SafeImageProps extends Omit<ImageProps, "onError"> {
  fallbackText?: string;
}

export interface HoverCardProps {
  children: React.ReactNode;
  className?: string;
}

export interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}
```

## F. Frontend & Backend Implementation

- **Shell:** `src/app/layout.tsx`, `Navbar.tsx`, `Footer.tsx`, `QuickAccessRail.tsx`.
- **Shared UI:** `src/components/ui/SafeImage.tsx`, `HoverCard.tsx`, `BreadcrumbBar.tsx`, `BackToTop.tsx`.
- **Boundaries:** `src/app/not-found.tsx`, `src/components/not-found/NotFoundClient.tsx`, `src/app/error.tsx`.
- **Server Actions / API routes:** None.

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. `RootLayout` and `Footer` read `COMPANY` from `src/lib/company.ts`. `Navbar` and `Footer` list all 9 product categories synchronized with `src/lib/data.ts` and `ProductsClient.tsx` (including `l770` labeled `"L&T / JD (Tata JD)"`).

## H. Edge Cases, Guardrails & Verification

- **Do NOT** reintroduce blocking full-screen preloaders in `RootLayout` (hurts LCP/INP on every route).
- **Do NOT** set `loading="eager"` on `Footer.tsx` badges (would preload them on every route).
- **Do NOT** remove `<Suspense>` wrappers around `Navbar` or `SpeedInsights` in `RootLayout`.
- **Do NOT** convert `src/app/error.tsx` to a Server Component (Next.js requires error boundaries to be `"use client"`).
- **Do NOT** let `Navbar` `productCategories` query params diverge from `ProductsClient.tsx` / `data.ts`.
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/app/layout.tsx` | Root HTML shell (`suppressHydrationWarning`), pre-paint preloader script, Outfit font (400–900), env-gated GTM/GA, SpeedInsights, `Organization` JSON-LD |
| `src/components/layout/Preloader.tsx` | Style 2 CAD blueprint digging-in overlay, `Always skip`, header lock & route/logo replay |
| `src/components/layout/preloaderConfig.ts` | Single-line `PRELOADER_SPEED_MS = 2300` control, `localStorage` skip helpers & replay event |
| `src/components/layout/teckonLogoPaths.ts` | Clean geometric SVG vector paths (mirrored in `public/brand/teckon-preloader-dark.svg`) |
| `src/components/layout/Navbar.tsx` | Sticky dark `#0B0F19` header matching Footer, inverted 720px mega-menu, click-outside & route-change close, dark mobile drawer |
| `src/components/layout/Footer.tsx` | Global footer navigation and company contact details |
| `src/components/layout/QuickAccessRail.tsx` | Floating desktop WhatsApp / Call / Inquiry rail |
| `src/components/ui/BrandLogo.tsx` | Shared `next/image` brand logo wrapper (`yellow` for dark surfaces, `dark-badge` for email) |
| `src/components/ui/SafeImage.tsx` | Error-resilient `next/image` wrapper with priority loading handling |
| `src/components/ui/HoverCard.tsx` | Client motion wrapper for server-rendered cards |
| `src/components/ui/BreadcrumbBar.tsx` | Accessible breadcrumb navigation bar |
| `src/components/ui/BackToTop.tsx` | Scroll-to-top button appearing after `300px` |
| `src/app/not-found.tsx` | Server metadata wrapper for 404 route |
| `src/components/not-found/NotFoundClient.tsx` | Minimalist animated 404 UI |
| `src/app/error.tsx` | Global client error boundary with `digest` and `reset` |
| `src/app/globals.css` | Theme tokens, animations, scrollbar, print CSS |
| `src/types/navbar.ts` | `ProductCategory`, `NavLink` |
| `src/types/ui.ts` | `BreadcrumbItem`, `BreadcrumbBarProps`, `SafeImageProps`, `HoverCardProps` |
| `src/types/page.ts` | `ErrorProps` |
