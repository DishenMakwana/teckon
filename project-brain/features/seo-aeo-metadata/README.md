---
name: seo-aeo-metadata
description: Technical SEO, Answer Engine Optimization (AEO), and Generative Engine Optimization (GEO) via Next.js App Router sitemap.ts, robots.ts (allowing retrieval bots, blocking AI training crawlers), manifest.ts, icon/OG image conventions, JSON-LD structured data, public/llms*.txt, GTM/GA4, and Vercel Speed Insights. Use when modifying crawlers, sitemaps, manifest, OG images, or analytics.
status: Verified
routes: ["/sitemap.xml", "/robots.txt", "/manifest.webmanifest", "/llms.txt", "/llms-full.txt"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: SEO, AEO/GEO, Metadata & Analytics (`seo-aeo-metadata`)

## Scope & Boundaries

- **Use when**: Modifying `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`, App Router image/icon conventions (`favicon.ico`, `icon.png`, `apple-icon.png`, `opengraph-image.png`, `twitter-image.png`), `public/llms.txt`, `public/llms-full.txt`, `public/google24a92a9faa42e176.html`, or analytics tags in `src/app/layout.tsx`.
- **Do NOT use when**: Modifying page-level UI layout or component copy (`home-landing`, `company-pages`, etc.).

## A. Feature Overview & Page Docs

- **Purpose:** Ensures strong search indexing, rich social sharing previews (WhatsApp, LinkedIn, X/Twitter), AI retrieval-engine citations (ChatGPT, Claude, Perplexity), and blocks unlicensed AI model-training scrapers.
- **Users:** Search engines, AI retrieval assistants, social preview crawlers, and site analytics owners.
- **Companion Page Docs:** Cross-cutting across all docs in [`project-brain/pages/index.md`](../../pages/index.md).

## B. Complete Functionality

1. **Dynamic XML Sitemap (`src/app/sitemap.ts`):**
   - Outputs 10 static routes (`/`, `/about`, `/products`, `/quality`, `/events`, `/careers`, `/blog`, `/contact`, `/terms`, `/privacy-policy`), 38 product routes (`/products/[slug]`), and 15 blog routes (`/blog/[slug]`) — **63 URLs total**.
   - Includes Next.js 15.1+ `images` sitemap extensions for products, blog posts, home, and about.
2. **AEO / GEO `robots.txt` (`src/app/robots.ts`):**
   - **Allowed (retrieval/citation + previews):** `*`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Applebot-Extended`, `FacebookBot` (all allow `/`, disallow `/_next/image`).
   - **Blocked (AI training crawlers):** `GPTBot`, `Google-Extended`, `anthropic-ai`, `CCBot`, `Meta-ExternalAgent`, `Bytespider`, `Amazonbot`, `cohere-ai`, `AI2Bot`, `Diffbot`, `omgili`, `Scrapy` (disallow `/`).
   - Advertises `sitemap: "${COMPANY.url}/sitemap.xml"`.
3. **Web App Manifest (`src/app/manifest.ts`):**
   - `name: "Shreeji Hydraulics"`, `short_name: "Teckon®"`, `display: "standalone"`, `background_color: "#0B0F19"`, `theme_color: "#FFBE00"`, icons `48x48`, `192x192`, `512x512`.
4. **Static Metadata Assets:**
   - App Router conventions under `src/app/`: `favicon.ico`, `icon.png`, `apple-icon.png`, `opengraph-image.png`, `twitter-image.png`.
   - Public AI summaries & verification: `public/llms.txt`, `public/llms-full.txt`, `public/google24a92a9faa42e176.html`, `public/og-image.png`, `public/teckon.png`, `public/teckon.ico`.
5. **Analytics & Telemetry (`src/app/layout.tsx`):**
   - `GoogleTagManager` (`NEXT_PUBLIC_GTM_ID`) and `GoogleAnalytics` (`NEXT_PUBLIC_GA_ID`) are gated so they render only when their env var is non-empty; Vercel `SpeedInsights` renders inside `<Suspense>`.
6. **Redesigned Social & Black+Gold Icon Assets:** `src/app/opengraph-image.png`, `src/app/twitter-image.png`, and `public/og-image.png` (`1200×630`, **`214.5 KB`** each, rebuilt via Chromium CSS Flexbox layout for mathematically centered right-column alignment, even `Shreeji Hydraulics | teckon.vercel.app` spacing, and full left hydraulic hero framing). Favicons/app icons are unified on black `#0B0F19` + gold `#FFBE00` (`19%` rounded RGBA for `public/teckon.png`, `icon-192.png`, `icon-48.png`, `src/app/icon.png`, `teckon.ico`, `favicon.ico`; opaque `180×180` for iOS `src/app/apple-icon.png`). Alternate logos and gold icon backups live under `public/archive/`.
7. **JSON-LD Strategy:** Every route emits server-rendered `<script type="application/ld+json">` (`Organization`/`LocalBusiness` in `RootLayout`, plus route-specific `WebSite`, `CollectionPage`, `Product`, `Blog`, `BlogPosting`, `AboutPage`, `ContactPage`, `ItemPage`, and `WebPage`).
8. **HTTP Security, Crawler & Caching Headers (`next.config.ts`):**
   - `securityHeaders` (`Record<"key" | "value", string>[]`) applied to `/(.*)`: `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `X-DNS-Prefetch-Control: on`, `Strict-Transport-Security` (2 years + subdomains + preload).
   - `/_next/image` sets `X-Robots-Tag: noindex`.
   - `/images/(.*)` sets `Cache-Control: public, max-age=31536000, immutable`; root favicon/manifest/`brand/*.png` assets use `max-age=86400, stale-while-revalidate=604800`.
   - Runtime flags: `reactStrictMode: true`, `poweredByHeader: false`, `cacheComponents: true`, `reactCompiler: true`, `images.formats: ["image/avif", "image/webp"]`, `experimental.viewTransition: true`, `experimental.optimizePackageImports: ["lucide-react", "framer-motion"]`.

## C. Business Logic & Key Formulas

- **Sitemap Priorities:** `/` → `1.0`; main static routes (`/about`, `/products`, `/quality`, `/events`, `/careers`, `/blog`, `/contact`) → `0.8`; `/products/[slug]` → `0.7`; `/blog/[slug]` → `0.6`; `/terms` & `/privacy-policy` → `0.4`.
- **Blog `lastModified`:** Uses deterministic ISO date strings derived from the latest `BLOG_POSTS` date (`${date}T00:00:00.000Z`) instead of uncached `new Date()`, so `/sitemap.xml` prerenders as **Static (`○`)** under `cacheComponents: true`.
- **Crawler Exception Rule:** `FacebookBot` stays **allowed** because blocking it breaks OG link previews across Facebook, Instagram, and WhatsApp; Meta's dedicated training bot (`Meta-ExternalAgent`) is blocked separately.

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>COMPANY, PRODUCTS(38), BLOG_POSTS(15)"] --> SM["src/app/sitemap.ts<br/>63 URLs + images"]
  Data --> RB["src/app/robots.ts<br/>Allow Retrieval / Block Training"]
  Data --> MF["src/app/manifest.ts"]
  Data --> Layout["src/app/layout.tsx<br/>Metadata + Org JSON-LD + GTM/GA + SpeedInsights"]
  Public["public/llms.txt &amp; llms-full.txt"] --> Bots["AI Retrieval Bots<br/>(ChatGPT-User, ClaudeBot, PerplexityBot)"]
```

## E. Key Types & Interfaces

Uses Next.js built-in types (`Metadata`, `Viewport`, `MetadataRoute.Sitemap`, `MetadataRoute.Robots`, `MetadataRoute.Manifest`) and `COMPANY` (`CompanyInfo`), `Product`, `BlogPost` from `src/types/`.

```typescript
// Next.js MetadataRoute signatures used across app convention files
export default function sitemap(): MetadataRoute.Sitemap;
export default function robots(): MetadataRoute.Robots;
export default function manifest(): MetadataRoute.Manifest;
```

## F. Frontend & Backend Implementation

- **Metadata route files:** `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/manifest.ts`.
- **Root metadata & analytics:** `src/app/layout.tsx`.
- **Headers & compiler config:** `next.config.ts` (typed `headers()` returning `securityHeaders`, `X-Robots-Tag`, `Cache-Control`, plus `optimizePackageImports`).
- **Static assets:** `src/app/favicon.ico`, `src/app/icon.png`, `src/app/apple-icon.png`, `src/app/opengraph-image.png`, `src/app/twitter-image.png`, `public/llms.txt`, `public/llms-full.txt`, `public/google24a92a9faa42e176.html`.

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. `sitemap.ts` and `robots.ts` read `COMPANY`, `PRODUCTS`, and `BLOG_POSTS` directly from `src/lib/data.ts`.

## H. Edge Cases, Guardrails & Verification

- **Do NOT** replace `src/app/sitemap.ts` with a custom `sitemap.xml` App Router `route.ts` handler — that legacy pattern caused Google Search Console `"Temporary processing error"` conflicts.
- **Do NOT** block `FacebookBot` in `robots.ts` — it powers WhatsApp/Facebook/Instagram link previews.
- **Do NOT** delete `public/google24a92a9faa42e176.html` (Google Search Console ownership verification).
- **Do NOT** hardcode GTM/GA IDs in source — keep them in `NEXT_PUBLIC_GTM_ID` / `NEXT_PUBLIC_GA_ID`.
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/app/sitemap.ts` | Native Next.js XML sitemap (63 routes + image extensions) |
| `src/app/robots.ts` | AEO/GEO crawler allow/disallow policy + sitemap pointer |
| `src/app/manifest.ts` | PWA web app manifest |
| `src/app/layout.tsx` | Root metadata, typed `Viewport`, `Organization`/`LocalBusiness` JSON-LD, GTM/GA4, `SpeedInsights` |
| `next.config.ts` | `securityHeaders`, `X-Robots-Tag`, `Cache-Control` rules, `cacheComponents`, `reactCompiler`, `optimizePackageImports` |
| `public/llms.txt` | Concise AI-readable brand summary |
| `public/llms-full.txt` | Full AI-readable brand & catalog summary |
| `public/google24a92a9faa42e176.html` | Google Search Console site verification file |
