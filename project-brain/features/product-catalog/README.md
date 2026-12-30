---
name: product-catalog
description: Searchable, URL-synced B2B hydraulic spare parts catalog with tokenized Levenshtein fuzzy search, weighted relevance ranking, round-robin category interleaving, Customer Choice/Limited stock toggles, horizontal scroll fades, infinite scroll pagination, and transition-on-demand ViewTransitions. Use when modifying `/products`, search ranking, filters, or `ProductCard`.
status: Verified
routes: ["/products"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: Product Catalog (`product-catalog`)

## Scope & Boundaries

- **Use when**: Modifying `src/app/products/page.tsx`, `ProductsClient.tsx`, `ProductCard.tsx`, `useProductFilters.ts`, `src/lib/search.ts`, or product category identifiers.
- **Do NOT use when**: Modifying individual product detail specs, zoom viewer, or RFQ WhatsApp panel (`product-detail`).

## A. Feature Overview & Page Docs

- **Purpose:** Lets wholesale buyers and mechanics search and filter all 38 catalog SKUs by part name, machine model, OEM ref, cross-references, specs, category, popularity (`mostUsed`), or stock availability (`limited`).
- **Users:** B2B buyers, dealers, and maintenance technicians.
- **Companion Page Doc:** [`project-brain/pages/products.md`](../../pages/products.md)

## B. Complete Functionality

1. **URL-Backed Filters (`useProductFilters`):** Reads and updates `/products` query params:
   - `category` (`all` default, deleted from URL when `"all"`)
   - `search` (300 ms debounced URL push via `useDebouncedCallback`; local `searchVal` updates immediately)
   - `mostUsed=true` ("Customer Choice" toggle; 12 items flagged in `PRODUCTS`)
   - `limited=true` ("Limited" stock toggle; 9 items flagged in `PRODUCTS`)
2. **Fuzzy Search & Weighted Ranking (`searchProducts`):** Ranks matches across 8 fields, supporting prefix, substring, and typo-tolerant Levenshtein matching.
3. **Round-Robin Category Interleaving:** When `active === "all"`, interleaves products evenly across categories to avoid same-category clustering.
4. **Infinite Scroll Pagination:** Initially renders 12 cards; `IntersectionObserver` (`threshold: 0.1`) loads +12 after a simulated `100 ms` delay and resets to 12 whenever filters change.
5. **Transition-on-Demand `<ViewTransition>`:** Sets `view-transition-name: product-image-<slug>` only on the clicked card (`clickedSlug`) to prevent typing/filtering frame drops.
6. **Dark Filter Bar & Inverted Pill Hover (`ProductsClient.tsx`):** Search bar, toggles (`Customer Choice`, `Limited`), and horizontal category tab strip sit inside a dark `#0B0F19` container (`border-white/10 shadow-xl`) with dark left/right scroll fade chevrons (`checkScroll`, ±5 px threshold). Inactive toggles and category pills invert cleanly to white on hover (`hover:bg-white hover:text-[#0B0F19]`); active states highlight in `#FFBE00` (or `amber-400` for `Limited`) with `#0B0F19` text.
7. **Structured Data:** Server page emits `CollectionPage` + `ItemList` JSON-LD covering all 38 products.
8. **Category ID → Display Label Parity (10 tabs):**
   - `all` → `All Products`
   - `jcb` → `JCB Spares`
   - `hitachi` → `Hitachi Parts`
   - `terex` → `Terex Parts`
   - `cat` → `CAT Components`
   - `breakers` → `Breakers & Tippers`
   - `l770` → `L&T / JD (Tata JD)` *(harmonized across `src/lib/data.ts`, `ProductsClient.tsx`, `Navbar.tsx`, and `Footer.tsx`; ID `l770` unchanged)*
   - `excavator` → `Excavator Parts`
   - `filters` → `Filters & Service`
   - `general` → `General Hydraulics`

## C. Business Logic & Key Formulas

### 1. Fuzzy Token Scoring (`src/lib/search.ts`)

- **Tokenization:** `text.toLowerCase().split(/[^a-z0-9]/).filter(Boolean)`.
- **Term-to-word score (`scoreTermAgainstWord`):**
  1. Exact match (`term === word`): `score = 1.0`
  2. Prefix match (`word.startsWith(term)`): `score = 0.8 * (term.length / word.length)`
  3. Substring match (`word.includes(term)`): `score = 0.6 * (term.length / word.length)`
  4. Fuzzy match (`term.length >= 3`): `maxAllowedDistance = term.length === 3 ? 1 : 2`. If `distance <= maxAllowedDistance`: `sim = 1 - distance / Math.max(term.length, word.length)`, `score = 0.4 * sim`.
  5. Otherwise: `{ score: 0, matched: false }`.
- **Field Weights (`FIELD_WEIGHTS`):**
  - `name: 10`, `model: 8`, `ref: 8`, `crossReferences: 6`, `categoryLabel: 5`, `category: 5`, `specs: 3`, `description: 1`.
- **Ranking Precedence:**
  - For each query term, keep only the **single highest** `weightedScore = score * weight` across all fields/words; sum into `totalScore` and increment `matchedTermsCount`.
  - Filter out items where `matchedTermsCount === 0`.
  - Sort by `b.matchedTermsCount - a.matchedTermsCount` first, then `b.totalScore - a.totalScore`.

### 2. Round-Robin Category Interleaving (`useProductFilters.ts`)

```text
if active !== "all": return filtered
group filtered by product.category into groups
maxLen = max length of any group
for i = 0 .. maxLen - 1:
  for each cat in Object.keys(groups):
    if groups[cat][i] exists: push groups[cat][i] to interleaved
return interleaved
```

### 3. Pagination Reset Fingerprint (`useProductFilters.ts`)

- `filterFingerprint = "${active}|${searchVal}|${showMostUsed}|${showLimited}"`
- When `filterFingerprint !== prevFingerprint` (render-phase update), resets `visibleCount = 12` and `loadingMore = false`.

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  URL["URL Query Params<br/>?category&amp;search&amp;mostUsed&amp;limited"] --> Hook["useProductFilters()"]
  Data["src/lib/data.ts<br/>PRODUCTS (38)"] --> Search["searchProducts(PRODUCTS, searchVal)"]
  Hook --> Search
  Search --> Filter["Filter: category, mostUsed, limited"]
  Filter --> Interleave["Round-Robin Interleave<br/>(when active === 'all')"]
  Interleave --> PageSlice["Slice(0, visibleCount)"]
  PageSlice --> UI["ProductsClient.tsx<br/>ProductCard + IntersectionObserver"]
  UI -->|300ms debounce / click| URL
```

## E. Key Types & Interfaces

From `src/types/product.ts`, `src/types/product-filters.ts`, `src/types/product-search.ts`, and `src/types/product-components.ts`:

```typescript
export interface Product {
  slug: string;
  name: string;
  model: string;
  ref: string;
  category: string;
  categoryLabel: string;
  description: string;
  image: string;
  backgroundColor?: string;
  specs: Record<string, string>;
  weight?: string;
  material?: string;
  crossReferences?: string[];
  mostUsed?: boolean;
  stockStatus?: "limited" | "in-stock" | "out-of-stock";
}

export interface FieldWeights {
  name: number;
  model: number;
  ref: number;
  crossReferences: number;
  categoryLabel: number;
  category: number;
  specs: number;
  description: number;
}

export interface ScoredProductItem {
  product: Product;
  matchedTermsCount: number;
  totalScore: number;
}

export interface UseProductFiltersReturn {
  active: string;
  showMostUsed: boolean;
  showLimited: boolean;
  searchVal: string;
  setSearchVal: React.Dispatch<React.SetStateAction<string>>;
  handleSearch: (term: string) => void;
  clearSearch: () => void;
  handleCategoryChange: (categoryId: string) => void;
  handleMostUsedToggle: () => void;
  handleLimitedToggle: () => void;
  displayList: Product[];
  visibleCount: number;
  loadingMore: boolean;
  loadMore: () => void;
}
```

## F. Frontend & Backend Implementation

- **Route wrapper (RSC):** `src/app/products/page.tsx` (`export const unstable_instant = false`, calls `getProducts()`, emits JSON-LD, wraps `ProductsClient` in `<Suspense>`).
- **Catalog client:** `src/components/products/ProductsClient.tsx` (`ProductsClient` wraps `ProductsContent` in `<Suspense>`; decorative `opacity-15` hero bg lazy-loads).
- **Card component:** `src/components/products/ProductCard.tsx` (motion `whileHover`, hover specs overlay showing top 3 `specs`, `LIMITED` badge, `ViewTransition` gated by `clickedSlug`, lazy-loaded images by default).
- **State hook:** `src/hooks/useProductFilters.ts`.
- **Search engine:** `src/lib/search.ts`.
- **Backend / Server Actions:** None.

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. `ProductsPage` reads `getProducts()` (`src/lib/db.ts` cache key `"all_products"`); `useProductFilters` imports `PRODUCTS` directly from `src/lib/data.ts` on the client.

## H. Edge Cases, Guardrails & Verification

- **Do NOT** change category IDs (`jcb`, `hitachi`, `terex`, `cat`, `breakers`, `l770`, `excavator`, `filters`, `general`) without updating `data.ts`, `ProductsClient.tsx`, `ProductsCarousel.tsx`, and `Navbar.tsx` together.
- **Do NOT** apply `view-transition-name` unconditionally to every card — keep it gated by `clickedSlug === product.slug` to prevent browser snapshot lag during typing/filtering.
- **Do NOT** remove `<Suspense>` around `useSearchParams` consumers.
- **Do NOT** widen `export const unstable_instant = false` to `: boolean` (breaks Next.js 16 typegen).
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/app/products/page.tsx` | Server route wrapper, metadata, `CollectionPage` JSON-LD, `unstable_instant = false` |
| `src/components/products/ProductsClient.tsx` | Search bar, category tab strip with scroll fades, toggles, grid, `IntersectionObserver` sentinel |
| `src/components/products/ProductCard.tsx` | Animated catalog card, specs hover overlay, `LIMITED` badge, transition-on-demand `<ViewTransition>` |
| `src/hooks/useProductFilters.ts` | URL param sync, debounced search, filter memo, interleaving, pagination reset & `loadMore` |
| `src/lib/search.ts` | `getLevenshteinDistance`, `tokenize`, `scoreTermAgainstWord`, `FIELD_WEIGHTS`, `searchProducts` |
| `src/types/product.ts` | `Product`, `ProductSpecsInput` |
| `src/types/product-filters.ts` | `UseProductFiltersReturn` |
| `src/types/product-search.ts` | `TermMatchResult`, `FieldWeights`, `ScoredProductItem`, `ProductFields` |
| `src/types/product-components.ts` | `ProductCardProps`, `ProductCategoryTab` |
