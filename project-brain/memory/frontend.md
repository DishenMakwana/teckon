# Frontend Memory

Source: extracted from `.agents/` — mirrors real project state.

## Tech Stack
- Next.js 16 App Router (RSC default)
- TypeScript
- Tailwind CSS (`tailwind.config.ts`, `src/app/globals.css`)
- Framer Motion (animations)
- Lucide React (icons)
- Swiper (carousel)
- Font: Outfit

## Component Locations
- Feature clients → `src/components/<feature>/`; route wrappers remain server rendered. Framework-required client `error.tsx` stays in `src/app/`.
- `src/app/` owns routing/metadata conventions and the established `actions/` folder.
- Import via `@/components/` alias

## Key Components
| Component | Path | Purpose |
|-----------|------|---------|
| `EventsClient.tsx` | `src/components/events/` | Event timeline behind server route |
| `NotFoundClient.tsx` | `src/components/not-found/` | Animated 404 behind server metadata wrapper |
| `HoverCard.tsx` | `src/components/ui/` | Card motion boundary accepting server-rendered children |
| `SafeImage.tsx` | `src/components/ui/` | Error-resilient `next/image` wrapper honoring `preload` and `priority` |
| `BrandLogo.tsx` | `src/components/ui/` | Shared `next/image` brand logo wrapper (`yellow` for dark shell, `dark-badge` for email) |
| `Preloader.tsx` | `src/components/layout/` | Style 2 clean-vector digging-in preloader (`PRELOADER_SPEED_MS = 2300`, `Always skip`) |
| `Navbar.tsx` | `src/components/layout/` | Dark `#0B0F19` sticky header matching Footer, inverted 720px mega-menu (rows invert white on hover), dark mobile drawer |
| `ProductsClient.tsx` | `src/components/products/` | Dark `#0B0F19` catalog filter bar (pills/toggles invert white on hover), pagination, IntersectionObserver |
| `ProductB2BPanel.tsx` | `src/components/products/` | Fitment checker, delivery estimator, RFQ form |
| `ProductImageViewer.tsx` | `src/components/products/` | Lightbox, zoom, pan via Framer Motion |
| `BlogList.tsx` | `src/components/blog/` | Search + dropdown filter, bento hero layout |
| `ScrollProgressBar.tsx` | `src/components/ui/` | Blog article reading progress bar |
| `DiagnosticsBench.tsx` | `src/components/home/` | SVG cylinder sim, RAF animation loop, telemetry |
| `IndiaMapChart.tsx` | `src/components/home/` | Interactive SVG India map, state details panel |
| `GlobalPresence.tsx` | `src/components/home/` | Two-col grid, states list + map |
| `ProductsCarousel.tsx` | `src/components/home/` | Swiper, 4 slides desktop, 9 category cards |
| `PrivacyPolicyClient.tsx` | `src/components/privacy-policy/` | Sticky sidebar, keyword search, print |
| `TermsClient.tsx` | `src/components/terms/` | Sticky sidebar, TL;DR panel, copy-link |
| `ContactClient.tsx` | `src/components/contact/` | Form left, Map+Hours right, IST business hours |

## Animation Patterns
- Listing card entry: `hidden → visible → exit` spring variants; preserve existing tuning.
- Card container hover: `whileHover`, with no CSS transform transition on that container. Server cards reuse HoverCard. Decorative image/icon CSS effects remain allowed.
- Filter transitions: directional organic spring slide-up + fade (no index-based stagger)
- Use typed Variants or narrow `type: "spring"` where inference would widen it; inline contextually typed transitions need no redundant assertion.
- `AnimatePresence` on filter result lists

## Styling Conventions
- Mobile-first Tailwind
- Container: `container mx-auto px-4 md:px-8`
- Grids: `grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6`
- Glassmorphic dropdowns: `bg-white/95 backdrop-blur-lg border border-gray-100/80 shadow-2xl p-1.5`
- Product card images: `object-contain`, `p-4`, data-driven backgroundColor with `#F2F3F4` fallback.
- Product card image container: `h-44`; blog/other card image sizing follows the owning component.
- Keep catalog card titles/descriptions clamped and buttons aligned using the owning component’s layout.
- Use `border-gray-200` not `border-gray-150` (invalid Tailwind class)

## Image Assets
- Products: `public/images/products/[slug].webp` (38 products)
- Blogs: `public/images/blog/*.webp` (15 posts, 1024x512 2:1 ratio)
- Banners: `public/images/*.webp` (7 pages, 1376x275 5:1 ratio)
- Logo & Icons (black `#0B0F19` + gold `#FFBE00`): `public/brand/teckon-logo-yellow.png`, `public/brand/teckon-logo-dark-badge.png`, `public/brand/teckon-logo-lockup-yellow.png`, `public/brand/teckon-mark-dark.png`, `public/brand/teckon-preloader-dark.svg`, rounded `public/teckon.png` / `icon-192.png` / `icon-48.png` / `src/app/icon.png` / `favicon.ico` / `teckon.ico`, opaque `src/app/apple-icon.png` (`180×180`).
- OG/Twitter Cards (`1200×630`, `214.5 KB`): `src/app/opengraph-image.png`, `src/app/twitter-image.png`, `public/og-image.png`.
- Archived alternates: `public/archive/`.

## Print Styles
- `@media print` in `globals.css` hides layout shells, sidebars, hero headers
- Direct `window.print()` (no blank window)
