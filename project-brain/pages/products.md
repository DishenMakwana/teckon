# Product Catalog Page (`/products`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/products/page.tsx` (async Server Component, `export const unstable_instant = false`, canonical `/products`, `CollectionPage` + `ItemList` JSON-LD).
- **URL Params:** `?category=<id>&search=<query>&mostUsed=true&limited=true`.
- **Implemented Capabilities:**
  - Full-text tokenized + Levenshtein fuzzy search across 8 weighted product fields.
  - Category tab strip (10 tabs: `All Products` + 9 categories, including `l770` → `L&T / JD (Tata JD)` synced across `data.ts`, `ProductsClient.tsx`, `Navbar.tsx`, and `Footer.tsx`) inside a dark `#0B0F19` filter bar with dark search input, dark horizontal edge fade chevrons, active `#FFBE00` pill highlight, and white-on-hover (`hover:bg-white hover:text-[#0B0F19]`) inversion on inactive toggles and category tabs.
  - Toggle chips for `Customer Choice` (`mostUsed=true`) and `Limited` stock (`limited=true`).
  - Round-robin category interleaving when viewing `All Products`.
  - Infinite scroll pagination (`12` initial, `+12` per scroll intersection after `100 ms` delay).
  - Transition-on-demand `<ViewTransition>` via `clickedSlug` and glassmorphic specs hover overlay on `ProductCard`.

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>PRODUCTS (38)"] --> DB["src/lib/db.ts<br/>getProducts()"]
  DB --> RSC["src/app/products/page.tsx<br/>CollectionPage JSON-LD"]
  RSC --> Client["ProductsClient.tsx<br/>(Suspense boundary)"]
  URL["useSearchParams()<br/>category, search, mostUsed, limited"] --> Hook["useProductFilters.ts"]
  Data --> Search["src/lib/search.ts<br/>searchProducts()"]
  Hook --> Search
  Search --> Filter["Filter + Round-Robin Interleave"]
  Filter --> Slice["displayList.slice(0, visibleCount)"]
  Slice --> Cards["ProductCard.tsx<br/>IntersectionObserver Sentinel"]
```

## 3. Function-by-Function Deep Walkthroughs

### A. `searchProducts` & `scoreTermAgainstWord` — `src/lib/search.ts`

- **Source & Signature:** `export function searchProducts(products: Product[], query: string): Product[]`
- **Input Variables Table:**

| Variable | Type | Source | Unit / Default |
| --- | --- | --- | --- |
| `products` | `Product[]` | `PRODUCTS` (`src/lib/data.ts`) | 38 catalog SKUs |
| `query` | `string` | `searchVal` in `useProductFilters` | Trimmed raw text; empty returns `products` unchanged |

- **Step-by-Step Logic & Precedence:**
  1. Trim `query`; tokenize via `.toLowerCase().split(/[^a-z0-9]/).filter(Boolean)`.
  2. Tokenize 8 fields per product (`name`, `model`, `ref`, `crossReferences`, `categoryLabel`, `category`, `specs` keys+values, `description`).
  3. For each query term, score every word in every field using `scoreTermAgainstWord(term, word)`:
     - Exact match → `1.0`
     - Prefix match → `0.8 * (term.length / word.length)`
     - Substring match → `0.6 * (term.length / word.length)`
     - Fuzzy match (`term.length >= 3`): `maxAllowed = term.length === 3 ? 1 : 2`; if `getLevenshteinDistance(term, word) <= maxAllowed` → `0.4 * (1 - distance / Math.max(term.length, word.length))`
  4. Multiply by `FIELD_WEIGHTS`: `name: 10`, `model: 8`, `ref: 8`, `crossReferences: 6`, `categoryLabel: 5`, `category: 5`, `specs: 3`, `description: 1`.
  5. Keep only the **best** `weightedScore` per query term per product, add to `totalScore`, increment `matchedTermsCount`.
  6. Filter `matchedTermsCount > 0`.
  7. Sort by `b.matchedTermsCount - a.matchedTermsCount`, tie-break by `b.totalScore - a.totalScore`.
- **Return Object → UI Display Mapping:** `Product[]` fed into the filter stage of `useProductFilters`.

### B. `useProductFilters` — `src/hooks/useProductFilters.ts`

- **Source & Signature:** `export function useProductFilters(): UseProductFiltersReturn`
- **Filter Precedence:** `searchProducts(PRODUCTS, searchVal)` → `category` (`active === "all" || product.category === active`) → `mostUsed` (`!showMostUsed || product.mostUsed === true`) → `limited` (`!showLimited || product.stockStatus === "limited"`).
- **Round-Robin Interleaving (`displayList`):** Active only when `active === "all"`. Groups `filtered` by `product.category` and iterates index `i = 0 .. maxLen - 1` across each category key to spread categories evenly.
- **Pagination Reset & `loadMore`:**
  - `filterFingerprint = "${active}|${searchVal}|${showMostUsed}|${showLimited}"`.
  - Render-phase check resets `visibleCount` to `12` and `loadingMore` to `false` whenever fingerprint changes.
  - `loadMore()` sets `loadingMore = true`, waits `100 ms`, then increments `visibleCount` by `Math.min(prev + 12, displayList.length)`.
- **URL Sync:** `handleSearch` uses `useDebouncedCallback(..., 300)` and calls `router.push("/products?...", { scroll: false })`. Category, `mostUsed`, and `limited` push immediately.

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Search Input | `ProductsClient.tsx` | `searchVal` | `setSearchVal` + `handleSearch` | URL `?search=` |
| Category Tab Strip | `ProductsClient.tsx` | `active` | `handleCategoryChange` + `checkScroll` | URL `?category=` + `categories` array |
| Customer Choice Toggle | `ProductsClient.tsx` | `showMostUsed` | `handleMostUsedToggle` | URL `?mostUsed=` → `product.mostUsed` |
| Limited Stock Toggle | `ProductsClient.tsx` | `showLimited` | `handleLimitedToggle` | URL `?limited=` → `product.stockStatus` |
| Product Grid Cards | `ProductCard.tsx` | `product.*` | `displayList.slice(0, visibleCount)` | `PRODUCTS` (`src/lib/data.ts`) |
| Hover Specs Overlay | `ProductCard.tsx` | top 3 `Object.entries(product.specs)` | inline `.slice(0, 3)` | `product.specs` |
| `LIMITED` Badge | `ProductCard.tsx` | `product.stockStatus === "limited"` | conditional render | `product.stockStatus` |
| Infinite Scroll Loader | `ProductsClient.tsx` | `loadingMore`, `loadMoreRef` | `IntersectionObserver` → `loadMore` | `displayList.length` |

## 5. State, URL Sync, Caching & MV Hooks

- **URL Sync:** `useSearchParams` + `router.push("/products?...", { scroll: false })`. Render-phase sync mirrors external `search` URL changes (browser back/forward) into `searchVal`.
- **Caching:** `ProductsPage` uses `getProducts()` (`localCache` key `"all_products"` + `React.cache`). Client hook reads static `PRODUCTS` directly.
- **Materialized Views:** None.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** pass `clickedSlug` unconditionally as a `view-transition-name` — keep gated per clicked card to preserve 60 FPS typing/filtering.
- Do **NOT** add a new category ID without syncing `data.ts`, `ProductsClient.tsx`, `ProductsCarousel.tsx`, and `Navbar.tsx`.
- Do **NOT** widen `export const unstable_instant = false` to `: boolean`.
- Do **NOT** drop `<Suspense>` around `ProductsClient` / `ProductsContent`.

## 7. Extension Playbook & Source References

**Adding a new filter toggle (e.g., `?inStock=true`):**
1. Add query param read + boolean derivation + `handle*Toggle` in `src/hooks/useProductFilters.ts`.
2. Include the new boolean in `filtered`, `filterFingerprint`, and the returned object + `UseProductFiltersReturn` (`src/types/product-filters.ts`).
3. Render the toggle button in `src/components/products/ProductsClient.tsx`.
4. Verify with `npm run lint && npm run typecheck && npm test && npm run build`.

| File | Responsibility |
| --- | --- |
| `src/app/products/page.tsx` | RSC entrypoint, metadata, `CollectionPage` JSON-LD |
| `src/components/products/ProductsClient.tsx` | Search bar, tabs, scroll fades, toggles, grid, sentinel |
| `src/components/products/ProductCard.tsx` | Product card, specs hover overlay, `<ViewTransition>` |
| `src/hooks/useProductFilters.ts` | URL sync, debounced search, interleaving, pagination |
| `src/lib/search.ts` | Tokenization, Levenshtein distance, weighted ranking |
| `src/lib/db.ts` | `getProducts()` cached server reader |
