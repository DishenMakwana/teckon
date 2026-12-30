---
name: data-layer-caching
description: Static-first data layer split across src/lib/company.ts (COMPANY), src/lib/testimonials.ts (6 TESTIMONIALS), and src/lib/data.ts (38 PRODUCTS, 15 BLOG_POSTS, 10 EVENTS, re-exporting COMPANY and TESTIMONIALS), paired with process-local Map + React.cache server helpers in src/lib/db.ts and shared utilities in src/lib/utils.ts. Use when modifying catalog/blog schemas, leaf data modules, cached data readers, or shared formatting/experience helpers.
status: Verified
routes: []
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: Static Data Layer, Caching & Utilities (`data-layer-caching`)

## Scope & Boundaries

- **Use when**: Modifying `src/lib/company.ts`, `src/lib/testimonials.ts`, `src/lib/data.ts`, `src/lib/db.ts`, `src/lib/utils.ts`, or shared domain contracts under `src/types/company-info.ts` and `src/types/database.ts`.
- **Do NOT use when**: Modifying fuzzy search scoring (`product-catalog` / `src/lib/search.ts`) or phone validation (`contact-inquiry` / `src/utils/countryCodes.ts`).

## A. Feature Overview & Page Docs

- **Purpose:** Single source of truth for all site content (zero external database overhead) paired with memoized server readers and pure formatting/merge utilities.
- **Users:** Internal dependency consumed by all Server Components, route metadata generators, sitemap generator, and interactive client modules.
- **Companion Page Docs:** Referenced across all docs in [`project-brain/pages/index.md`](../../pages/index.md).

## B. Complete Functionality

1. **Static Content Store (`src/lib/data.ts`):**
   - `COMPANY: CompanyInfo` — legal/brand identity (`Shreeji Hydraulics`, `Teckon®`), Rajkot HQ address, phone numbers, WhatsApp, social URLs, certifications, `founded: 2000`.
   - `PRODUCTS: Product[]` — **38** catalog items (`12` with `mostUsed: true`, `9` with `stockStatus: "limited"`).
   - `BLOG_POSTS: BlogPost[]` — **15** technical articles.
   - `EVENTS: CompanyEvent[]` — **10** trade-show/expo entries.
   - `TESTIMONIALS: Testimonial[]` — **6** customer reviews.
2. **Cached Server Readers (`src/lib/db.ts`):**
   - `localCache: Map<string, unknown>` + `getOrSetCache<T>(key, fetcher)`.
   - Exported `React.cache`-wrapped readers: `getProducts`, `getProductBySlug`, `getBlogPosts`, `getBlogPostBySlug`, `getHomePageData`, `getProductDetailPageData`, `getBlogDetailPageData`.
   - Internal `React.cache`-wrapped helpers: `getRelatedProducts` (default `limit = 4`), `getRelatedBlogPosts` (default `limit = 2`), `getCompanyInfo`.
3. **Shared Utilities (`src/lib/utils.ts`):**
   - `getYearsOfExperience(currentYear = 2026)`
   - `getExperienceText(suffix = "+")`
   - `formatDate(dateStr)` (`en-IN` long date)
   - `buildDisplaySpecs(specs, weight?, material?)`

## C. Business Logic & Key Formulas

- **Cache Lookup (`getOrSetCache` in `src/lib/db.ts`):**
  - If `localCache.has(key)` → return cached entry immediately.
  - Otherwise call `fetcher()`, store under `key`, return result.
  - Note: `localCache` has **no TTL, no max-size eviction, and no cross-instance invalidation** (acceptable because source arrays are immutable static bundles).
- **Cache Keys:** `"all_products"`, `"product_${slug}"`, `"related_products_${category}_${currentSlug}_${limit}"`, `"all_blog_posts"`, `"blog_post_${slug}"`, `"related_blog_posts_${currentSlug}_${limit}"`, `"company_info"`.
- **Experience Calculation (`src/lib/utils.ts`):**
  - `CURRENT_RUNNING_YEAR = 2026`
  - `getYearsOfExperience(currentYear = 2026) = Math.max(0, (currentYear || 2026) - COMPANY.founded)`.
  - `getExperienceText(suffix = "+") = "${getYearsOfExperience()}${suffix}"`.
- **Related Records:**
  - `getRelatedProducts`: same `category`, excluding `currentSlug`, sliced to `limit` (`4`).
  - `getRelatedBlogPosts`: excluding `currentSlug`, sliced to `limit` (`2`).

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>COMPANY, PRODUCTS(38), BLOG_POSTS(15), EVENTS(10), TESTIMONIALS(6)"] --> Map["localCache: Map&lt;string, unknown&gt;"]
  Map --> RC["React.cache() wrappers<br/>src/lib/db.ts"]
  RC --> RSC["Server Components<br/>generateStaticParams / generateMetadata"]
  Data --> Client["Client Components<br/>useProductFilters, ProductsCarousel, EventsClient, Testimonials, BlogSection"]
```

## E. Key Types & Interfaces

From `src/types/database.ts` and `src/types/company-info.ts`:

```typescript
export interface HomePageData {
  products: Product[];
  blogs: BlogPost[];
  company: CompanyInfo;
}

export interface ProductDetailPageData {
  product: Product | undefined;
  related: Product[];
}

export interface BlogDetailPageData {
  post: BlogPost | undefined;
  related: BlogPost[];
}

export interface CompanyInfo {
  name: string;
  brand: string;
  brandFull: string;
  tagline: string;
  headline?: string;
  subTagline?: string;
  wholesalerBrands?: string[];
  url: string;
  founded: number;
  email: string;
  phones: CompanyPhoneInfo;
  whatsapp: string;
  address: CompanyAddressInfo;
  social: CompanySocialInfo;
  certifications: string[];
}
```

## F. Frontend & Backend Implementation

- **Static data stores:** `src/lib/company.ts` (`COMPANY` leaf module), `src/lib/testimonials.ts` (`TESTIMONIALS` leaf module), `src/lib/data.ts` (1,670+ lines: `PRODUCTS`, `BLOG_POSTS`, `EVENTS`, re-exporting `COMPANY` and `TESTIMONIALS`). Splitting `COMPANY` and `TESTIMONIALS` keeps client chunks free of `PRODUCTS` / `BLOG_POSTS` / `EVENTS` on routes that only need brand info or testimonials.
- **Server caching layer:** `src/lib/db.ts` (uses `react` `cache` + module-level `Map`).
- **Shared utilities:** `src/lib/utils.ts`.
- **Domain type files:** `src/types/*.ts` (18 kebab-case modules).

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. All collections are typed TypeScript arrays compiled into the Next.js bundle:

| Collection | Count | Key Identifier | Primary Consumers |
| --- | --- | --- | --- |
| `COMPANY` | 1 object | `COMPANY.url` | `src/lib/company.ts` (re-exported by `data.ts`) — `layout.tsx`, `Footer.tsx`, `HeroSection.tsx`, `StatsStrip.tsx`, `ContactClient.tsx`, `ProductB2BPanel.tsx`, `sitemap.ts`, `robots.ts`, `utils.ts`, all JSON-LD blocks |
| `PRODUCTS` | 38 items | `product.slug` | `db.ts`, `sitemap.ts`, `useProductFilters.ts`, `src/app/page.tsx` (passes 9-item slice to `ProductsCarousel.tsx`) |
| `BLOG_POSTS` | 15 items | `post.slug` | `db.ts`, `sitemap.ts`, `src/app/page.tsx` & `src/app/blog/page.tsx` (strip `content` to `BlogPostSummary`) |
| `EVENTS` | 10 items | `event.name` | `src/app/events/page.tsx` (passes `events` prop to `EventsClient.tsx`) |
| `TESTIMONIALS` | 6 items | `testimonial.name` | `src/lib/testimonials.ts` (re-exported by `data.ts`) — `Testimonials.tsx` |

## H. Edge Cases, Guardrails & Verification

- **Do NOT** treat `localCache` as persistent or shared across serverless instances — it is strictly process-local.
- **Do NOT** duplicate `PRODUCTS`, `BLOG_POSTS`, `EVENTS`, or `TESTIMONIALS` arrays inside components — always import from `src/lib/data.ts` or `src/lib/db.ts`.
- **Do NOT** mutate arrays returned by `getOrSetCache` in place — `getProducts` and `getBlogPosts` shallow-clone at cache write time (`[...PRODUCTS]`), not on subsequent reads.
- **Remember to bump** `CURRENT_RUNNING_YEAR` in `src/lib/utils.ts` each calendar year (currently `2026`).
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/lib/company.ts` | Leaf export: `COMPANY` (avoids bundling catalog/blog data in client components) |
| `src/lib/testimonials.ts` | Leaf export: `TESTIMONIALS` (avoids bundling `PRODUCTS` on `/`) |
| `src/lib/data.ts` | Static exports: `PRODUCTS`, `BLOG_POSTS`, `EVENTS` (+ re-exports `COMPANY`, `TESTIMONIALS`) |
| `src/lib/db.ts` | `localCache`, `getOrSetCache`, `React.cache` page & entity readers |
| `src/lib/utils.ts` | `getYearsOfExperience`, `getExperienceText`, `formatDate`, `buildDisplaySpecs` |
| `src/types/database.ts` | `HomePageData`, `ProductDetailPageData`, `BlogDetailPageData` |
| `src/types/company-info.ts` | `CompanyInfo`, `CompanyEvent` |
