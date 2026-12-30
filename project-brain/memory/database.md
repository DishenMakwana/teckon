# Database Memory

Source: extracted from `.agents/` — mirrors real project state.

## Data Layer
No external DB. Content is split across leaf modules `src/lib/company.ts` (`COMPANY`), `src/lib/testimonials.ts` (`TESTIMONIALS`), and `src/lib/data.ts` (`PRODUCTS`, `BLOG_POSTS`, `EVENTS`, re-exporting `COMPANY` and `TESTIMONIALS`); server readers may use the existing cached `src/lib/db.ts` helpers.

```typescript
import { PRODUCTS, BLOG_POSTS, TESTIMONIALS, EVENTS } from '@/lib/data';
```

## Collections
| Collection | Count | Key Fields |
|-----------|-------|-----------|
| `PRODUCTS` | 38 items | `slug`, `name`, `model`, `ref`, `categoryLabel`, `image`, `specs`, `weight`, `material`, `mostUsed` |
| `BLOG_POSTS` | 15 items | `slug`, `title`, `image`, `category` |
| `TESTIMONIALS` | 6 items | client name, company, quote, rating |
| `EVENTS` | 10 items | `type`, `name`, `year`, `location`, `image`, `description` |

## Image Paths
- Products: `/images/products/[slug].webp`
- Blogs: `/images/blog/*.webp`

## Category Labels (must match filter labels exactly)
- Harmonized across `data.ts`, `ProductsClient.tsx`, `Navbar.tsx`, `Footer.tsx`, `ProductsCarousel.tsx` (including `l770` → `"L&T / JD (Tata JD)"`)
- 9 categories total (1 product selected per category in carousel on mount)

## Special Fields
- `mostUsed: true` — marks popular/customer-choice products
- `categoryLabel` — must match listing filter labels exactly (enforced)
- `specs` — key-value object, values cast to string for TS compliance

## Constraints
- Never hardcode product/blog/review data inside components — always import from `data.ts`
- Filter/display programmatically
