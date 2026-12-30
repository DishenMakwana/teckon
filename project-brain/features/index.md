# Feature Documentation Index

Master discovery table for every implemented feature in the Teckon® (`Shreeji Hydraulics`) codebase. All features are verified against the live static-first Next.js 16 (App Router) codebase.

> **Architecture note:** Teckon® has no PostgreSQL database, Materialized Views, or REST API routes. Content originates from static arrays in `src/lib/data.ts` (`PRODUCTS`: 38, `BLOG_POSTS`: 15, `EVENTS`: 10, `TESTIMONIALS`: 6, plus `COMPANY`), optionally read via process-local `Map` + `React.cache` helpers in `src/lib/db.ts`. The only server mutation is the `sendInquiryAction` Server Action (`src/app/actions/contact.ts`) calling Resend.

| Feature Slug | Status | Routes | Server Actions / External Integrations | Data Collections | Key Dependencies | Last Verified |
| --- | --- | --- | --- | --- | --- | --- |
| [`home-landing`](home-landing/README.md) | Verified | `/` | None | `PRODUCTS`, `BLOG_POSTS`, `TESTIMONIALS`, `COMPANY` | `data-layer-caching`, `diagnostics-bench`, `global-presence-map`, `product-catalog`, `layout-navigation` | `2026-12-29` |
| [`diagnostics-bench`](diagnostics-bench/README.md) | Verified | `/#diagnostics` | None (client-only RAF simulation) | Inline `PRESETS` array | `home-landing` | `2026-12-29` |
| [`global-presence-map`](global-presence-map/README.md) | Verified | `/#presence` | None | Inline `STATE_INFO` + `@svg-maps/india` | `home-landing` | `2026-12-29` |
| [`product-catalog`](product-catalog/README.md) | Verified | `/products` | None | `PRODUCTS` (38 items: 12 `mostUsed`, 9 `limited`) | `data-layer-caching`, `layout-navigation` | `2026-12-29` |
| [`product-detail`](product-detail/README.md) | Verified | `/products/[slug]` | WhatsApp `wa.me` deep link (bulk RFQ) | `PRODUCTS`, `COMPANY` | `data-layer-caching`, `layout-navigation` | `2026-12-29` |
| [`blog-editorial`](blog-editorial/README.md) | Verified | `/blog`, `/blog/[slug]` | None | `BLOG_POSTS` (15 items), `COMPANY` | `data-layer-caching`, `layout-navigation` | `2026-12-29` |
| [`contact-inquiry`](contact-inquiry/README.md) | Verified | `/contact` | `sendInquiryAction` → Resend API; Google Maps iframe; WhatsApp / `mailto:` / `tel:` | `COMPANY` | `data-layer-caching`, `layout-navigation` | `2026-12-29` |
| [`company-pages`](company-pages/README.md) | Verified | `/about`, `/quality`, `/events`, `/careers` | `mailto:` resume link, `tel:` founder calls | `EVENTS` (10 items), `COMPANY` | `data-layer-caching`, `layout-navigation` | `2026-12-29` |
| [`legal-policies`](legal-policies/README.md) | Verified | `/privacy-policy`, `/terms` | Clipboard API, `window.print()` | `COMPANY` (metadata only) | `layout-navigation` | `2026-12-28` |
| [`layout-navigation`](layout-navigation/README.md) | Verified | Global shell, `/not-found`, error boundary | WhatsApp / `tel:` rail links | `COMPANY` | `seo-aeo-metadata` | `2026-12-29` |
| [`data-layer-caching`](data-layer-caching/README.md) | Verified | None (internal layer) | None | `COMPANY` (`company.ts`), `TESTIMONIALS` (`testimonials.ts`), `PRODUCTS`, `BLOG_POSTS`, `EVENTS` (`data.ts`) | `src/types/*.ts` | `2026-12-29` |
| [`seo-aeo-metadata`](seo-aeo-metadata/README.md) | Verified | `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest`, `/llms.txt`, `/llms-full.txt` | GTM, GA4, Vercel Speed Insights | `COMPANY`, `PRODUCTS`, `BLOG_POSTS` | `data-layer-caching`, `next.config.ts` | `2026-12-29` |

## Companion Page Docs

See [`project-brain/pages/index.md`](../pages/index.md) for route-level data-to-UI lineage matrices and function-by-function walkthroughs.
