# Product Detail Page (`/products/[slug]`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/products/[slug]/page.tsx` (async Server Component, `generateStaticParams` over 38 slugs, `generateMetadata`, `Product` + `Offer` JSON-LD, calls `notFound()` on unknown slug).
- **URL Params:** Dynamic segment `[slug]`.
- **Implemented Capabilities:**
  - High-resolution product preview + full-screen `ProductImageViewer` lightbox rendered via `next/image` (`<Image width={1600} height={1200} sizes="90vw" />`, replacing raw `<img>`) with `1x–4x` zoom, drag-to-pan, double-click zoom, and `Escape` close.
  - Consolidated Technical Specifications bento grid via `buildDisplaySpecs(product.specs, product.weight, product.material)`.
  - Animated rotating gear SVG reflecting rotation spec where applicable.
  - `ProductB2BPanel`: delivery timeline table, Gujarat public holiday notice, bulk RFQ form dispatching prefilled WhatsApp inquiry (`wa.me/919426915578`).
  - Related products grid (up to 4 items from the same category excluding current slug).

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>PRODUCTS, COMPANY"] --> DB["src/lib/db.ts<br/>getProductDetailPageData(slug)"]
  DB --> Page["src/app/products/[slug]/page.tsx"]
  Page -->|undefined| NF["notFound()"]
  Page --> Specs["buildDisplaySpecs(specs, weight, material)"]
  Page --> Schema["buildProductSchema(slug, product)"]
  Page --> Viewer["ProductImageViewer.tsx<br/>1x-4x Zoom + Drag"]
  Page --> B2B["ProductB2BPanel.tsx<br/>WhatsApp RFQ URL"]
  B2B -->|window.open| WA["wa.me/919426915578"]
```

## 3. Function-by-Function Deep Walkthroughs

### A. `buildDisplaySpecs` — `src/lib/utils.ts`

- **Source & Signature:** `export function buildDisplaySpecs(specs: ProductSpecsInput, weight?: string, material?: string): Record<string, string>`
- **Input Variables Table:**

| Variable | Type | Source | Unit / Default |
| --- | --- | --- | --- |
| `specs` | `ProductSpecsInput` | `product.specs` | Key-value string map |
| `weight` | `string \| undefined` | `product.weight` | Optional physical weight label |
| `material` | `string \| undefined` | `product.material` | Optional base material label |

- **Step-by-Step Logic & Precedence:**
  1. Copy every `[key, value]` from `specs` where `value` is truthy.
  2. If `weight` is truthy → assign `result["Physical Weight"] = weight`.
  3. If `material` is truthy → remove any existing key matching `"material"` or `"base material"` (case-insensitive), then assign `result["Base Material"] = material`.
- **Return Object → UI Display Mapping:** Each entry renders as a bento spec card on `/products/[slug]`.

### B. `buildProductSchema` — `src/app/products/[slug]/page.tsx`

- **Source & Signature:** `function buildProductSchema(slug: string, product: Product): Record<string, unknown>`
- **Logic:** Emits `schema.org/Product` with `sku: product.model`, `mpn: product.ref`, `brand: COMPANY.brand`, `manufacturer: COMPANY.name`, `image: "${COMPANY.url}${product.image}"`, and `offers` (`priceCurrency: "INR"`, `InStock`, `NewCondition`).

### C. `ProductImageViewer` Zoom/Pan — `src/components/products/ProductImageViewer.tsx`

- **Zoom Bounds:** `scale ∈ [1, 4]`, increment/decrement step `0.5`. Double-click toggles `1` ↔ `2`.
- **Drag Bounds:** `left/right: ±400 * (scale - 1)`, `top/bottom: ±250 * (scale - 1)`, `dragElastic: 0.15`.
- **Reset:** `scale = 1` + `setDragKey(prev => prev + 1)` remounts the `motion.div` at origin.

### D. `handleRfqSubmit` — `src/components/products/ProductB2BPanel.tsx`

- **Validation:** Trims `fullName` and `contactInfo`; sets `validationError` and `aria-invalid` if either is empty.
- **Message Builder:** Includes `fullName`, `contactInfo`, `product.name`, `product.model`, `product.ref`, `qty` (default `5`), and `window.location.href` (SSR fallback: `${COMPANY.url}/products/${product.slug}`).
- **Dispatch & Reset:** Opens `https://wa.me/919426915578?text=${encodeURIComponent(message)}` in `_blank`, shows confirmation for `4000 ms`, then resets fields.

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Main Image & Zoom Lightbox | `ProductImageViewer.tsx` | `src`, `alt`, `scale`, `dragKey` | `handleZoomIn`/`Out`/`Reset`/`DoubleClick` | `product.image`, `product.backgroundColor` |
| Bento Specs Cards | `products/[slug]/page.tsx` | `displaySpecs` entries | `buildDisplaySpecs` | `product.specs`, `weight`, `material` |
| Delivery Timeline Table | `ProductB2BPanel.tsx` | Static JSX rows | None | Hardcoded regional estimates |
| Bulk RFQ Form → WhatsApp | `ProductB2BPanel.tsx` | `qty`, `fullName`, `contactInfo` | `handleRfqSubmit` | `product.*` + `COMPANY.url` |
| Related Products (max 4) | `products/[slug]/page.tsx` | `related` | `getRelatedProducts` | `PRODUCTS` (`src/lib/data.ts`) |
| Product JSON-LD | `products/[slug]/page.tsx` | `productSchema` | `buildProductSchema` | `product.*` + `COMPANY` |

## 5. State, URL Sync, Caching & MV Hooks

- **Static Params:** `generateStaticParams` pre-renders all 38 slugs.
- **Local State:** `ProductImageViewer` (`isOpen`, `scale`, `dragKey`), `ProductB2BPanel` (`qty`, `rfqSubmitted`, `fullName`, `contactInfo`, `attemptedSubmit`, `validationError`).
- **Cache Hooks:** `getProductBySlug`, `getProducts`, `getProductDetailPageData`, `getRelatedProducts` in `src/lib/db.ts`.
- **Materialized Views:** None.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** bypass `buildDisplaySpecs` when rendering specifications (creates duplicate material entries).
- Do **NOT** skip `document.body.style.overflow = "unset"` cleanup in `ProductImageViewer`.
- Do **NOT** remove `notFound()` handling for missing slugs.
- Do **NOT** assume `window` exists during SSR inside `ProductB2BPanel` — preserve the `typeof window !== "undefined"` guard.

## 7. Extension Playbook & Source References

**Adding a new product field to the detail page:**
1. Add optional property to `Product` in `src/types/product.ts` and `ProductB2BPanelProps` in `src/types/product-components.ts` if consumed by the RFQ panel.
2. Populate values in `src/lib/data.ts`.
3. Update `buildDisplaySpecs` (`src/lib/utils.ts`) if it belongs in the spec grid, or render directly in `src/app/products/[slug]/page.tsx`.
4. Verify with `npm run lint && npm run typecheck && npm test && npm run build`.

| File | Responsibility |
| --- | --- |
| `src/app/products/[slug]/page.tsx` | Detail RSC, metadata, JSON-LD, specs bento, related products |
| `src/components/products/ProductImageViewer.tsx` | Lightbox modal with zoom/pan/keyboard close |
| `src/components/products/ProductB2BPanel.tsx` | Delivery estimator & WhatsApp bulk RFQ panel |
| `src/lib/utils.ts` | `buildDisplaySpecs` |
| `src/lib/db.ts` | `getProductDetailPageData`, `getProductBySlug`, `getRelatedProducts` |
