# Page & Calculation Documentation Index

Route-by-route deep documentation following [`project-brain/templates/page-template.md`](../templates/page-template.md). Every page doc traces real data sources (`src/lib/data.ts`, `src/lib/db.ts`, Server Actions, external APIs) down to visible UI cards, formulas, and extension checklists.

| Page Doc | Route | Entrypoint | Owning Feature(s) |
| --- | --- | --- | --- |
| [`home.md`](home.md) | `/` | `src/app/page.tsx` | `home-landing`, `diagnostics-bench`, `global-presence-map` |
| [`products.md`](products.md) | `/products` | `src/app/products/page.tsx` | `product-catalog` |
| [`product-detail.md`](product-detail.md) | `/products/[slug]` | `src/app/products/[slug]/page.tsx` | `product-detail` |
| [`blog.md`](blog.md) | `/blog` | `src/app/blog/page.tsx` | `blog-editorial` |
| [`blog-detail.md`](blog-detail.md) | `/blog/[slug]` | `src/app/blog/[slug]/page.tsx` | `blog-editorial` |
| [`contact.md`](contact.md) | `/contact` | `src/app/contact/page.tsx` | `contact-inquiry` |
| [`about.md`](about.md) | `/about` | `src/app/about/page.tsx` | `company-pages` |
| [`quality.md`](quality.md) | `/quality` | `src/app/quality/page.tsx` | `company-pages` |
| [`events.md`](events.md) | `/events` | `src/app/events/page.tsx` | `company-pages` |
| [`careers.md`](careers.md) | `/careers` | `src/app/careers/page.tsx` | `company-pages` |
| [`privacy-policy.md`](privacy-policy.md) | `/privacy-policy` | `src/app/privacy-policy/page.tsx` | `legal-policies` |
| [`terms.md`](terms.md) | `/terms` | `src/app/terms/page.tsx` | `legal-policies` |
| [`not-found-and-error.md`](not-found-and-error.md) | 404 / error boundary | `src/app/not-found.tsx`, `src/app/error.tsx` | `layout-navigation` |

See [`project-brain/features/index.md`](../features/index.md) for cross-cutting feature specifications.
