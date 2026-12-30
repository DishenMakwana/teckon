---
name: product-detail
description: Static-generated product detail page with consolidated technical specification bento grid, rotating gear SVG, full-screen zoom/pan lightbox viewer, B2B delivery timeline estimator, WhatsApp bulk RFQ form, related products, and Product JSON-LD. Use when modifying `/products/[slug]`, `buildDisplaySpecs`, `ProductImageViewer`, or `ProductB2BPanel`.
status: Verified
routes: ["/products/[slug]"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: Product Detail & B2B Inquiry (`product-detail`)

## Scope & Boundaries

- **Use when**: Modifying `src/app/products/[slug]/page.tsx`, `buildDisplaySpecs` (`src/lib/utils.ts`), `ProductImageViewer.tsx`, `ProductB2BPanel.tsx`, or `Product` JSON-LD schema.
- **Do NOT use when**: Modifying catalog listing search/filtering (`product-catalog`) or the email-backed contact form (`contact-inquiry`).

## A. Feature Overview & Page Docs

- **Purpose:** Presents full engineering specifications, high-resolution zoomable imagery, shipping timeline expectations, and a zero-friction bulk RFQ-to-WhatsApp workflow for a single hydraulic spare part.
- **Users:** B2B buyers, mechanics verifying compatibility/dimensions, and sales procurement teams.
- **Companion Page Doc:** [`project-brain/pages/product-detail.md`](../../pages/product-detail.md)

## B. Complete Functionality

1. **Static Generation & 404 Handling:** `generateStaticParams` pre-builds all 38 product slugs via `getProducts()`; missing slugs call `notFound()`.
2. **SEO Metadata & Structured Data:** `generateMetadata` outputs canonical `/products/${slug}`, OG images, and targeted keywords; `buildProductSchema` injects `Product` + `Offer` JSON-LD (`priceCurrency: "INR"`, `InStock`, `NewCondition`).
3. **Consolidated Specs Bento Grid:** Calls `buildDisplaySpecs(product.specs, product.weight, product.material)` to prevent duplicate material rows and append physical weight.
4. **Interactive Image Lightbox (`ProductImageViewer`):** Opens full-screen dark modal on click rendering via `next/image` (`<Image width={1600} height={1200} sizes="90vw" className="w-auto h-auto max-w-[90vw] max-h-[75vh] object-contain rounded-lg select-none pointer-events-none" />`, replacing the legacy raw `<img>` element), with zoom (`1x–4x` in `0.5` steps), drag-to-pan (`scale > 1`), double-click toggle (`1x` ↔ `2x`), `Escape` key close, body scroll lock, and reset button.
5. **B2B Panel (`ProductB2BPanel`):**
   - **Shipping & Logistics Card:** Static delivery estimator table (Gujarat: `1–2 Days` single / `2–4 Days` bulk; Rest of India: `2–4 Days` single / `4–6 Days` bulk) + Gujarat public holiday disclaimer.
   - **Bulk Pricing RFQ Form:** Validates non-empty `fullName` and `contactInfo`, opens a prefilled `https://wa.me/919426915578?text=...` URL in a new tab, shows confirmation state, and resets after `4000 ms` (default `qty = 5`).
6. **Related Products:** Shows up to 4 same-category products excluding the current slug via `getRelatedProducts(product.category, product.slug, 4)`.

## C. Business Logic & Key Formulas

### 1. `buildDisplaySpecs` (`src/lib/utils.ts`)

1. Copy every `[key, value]` from `specs` where `value` is truthy.
2. If `weight` is defined, set `result["Physical Weight"] = weight`.
3. If `material` is defined, delete any existing key where `key.toLowerCase() === "material" || key.toLowerCase() === "base material"`, then set `result["Base Material"] = material`.

### 2. `ProductImageViewer` Zoom & Drag Math (`src/components/products/ProductImageViewer.tsx`)

- Zoom bounds: `MIN = 1`, `MAX = 4`, step `0.5`.
- Double-click: `scale > 1 ? reset() : setScale(2)`.
- Drag bounds: `left: -400 * (scale - 1)`, `right: 400 * (scale - 1)`, `top: -250 * (scale - 1)`, `bottom: 250 * (scale - 1)`, `dragElastic: 0.15`.
- Position reset increments `dragKey` to force remount of the `motion.div`.

### 3. WhatsApp RFQ URL Builder (`src/components/products/ProductB2BPanel.tsx`)

- Rejects submit if `!fullName.trim() || !contactInfo.trim()`.
- `productUrl = typeof window !== "undefined" ? window.location.href : "${COMPANY.url}/products/${product.slug}"`.
- Opens `https://wa.me/919426915578?text=${encodeURIComponent(message)}` via `window.open(..., "_blank")`.

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>PRODUCTS, COMPANY"] --> DB["src/lib/db.ts<br/>getProductDetailPageData(slug)"]
  DB --> Page["src/app/products/[slug]/page.tsx"]
  Page -->|missing| NF["notFound()"]
  Page --> Specs["buildDisplaySpecs(specs, weight, material)"]
  Page --> Schema["buildProductSchema(slug, product)"]
  Page --> Viewer["ProductImageViewer.tsx<br/>Zoom 1x-4x + Drag"]
  Page --> B2B["ProductB2BPanel.tsx<br/>RFQ -> wa.me/919426915578"]
  Page --> Rel["Related Products (max 4)"]
```

## E. Key Types & Interfaces

From `src/types/product-components.ts`, `src/types/product.ts`, and `src/types/page.ts`:

```typescript
export interface ProductImageViewerProps {
  src: string;
  alt: string;
  backgroundColor?: string;
}

export interface ProductB2BPanelProps {
  product: {
    slug: string;
    name: string;
    model: string;
    ref: string;
    category: string;
    specs: Record<string, string | undefined>;
    weight?: string;
    material?: string;
    isoCertified?: boolean;
    crossReferences?: string[];
    stockStatus?: string;
  };
}

export type ProductSpecsInput = Record<string, string | undefined>;

export interface SlugPageProps {
  params: Promise<{ slug: string }>;
}
```

## F. Frontend & Backend Implementation

- **Route (RSC):** `src/app/products/[slug]/page.tsx` (`generateStaticParams`, `generateMetadata`, `buildProductSchema`, `ProductDetailPage`).
- **Image viewer:** `src/components/products/ProductImageViewer.tsx` (`"use client"`, uses `next/image` `<Image width={1600} height={1200} sizes="90vw" />` inside the zoom modal and `SafeImage` for the inline preview).
- **B2B RFQ panel:** `src/components/products/ProductB2BPanel.tsx` (`"use client"`, imports `COMPANY` from `@/lib/company`).
- **Spec merge helper:** `src/lib/utils.ts` (`buildDisplaySpecs`).
- **Server Actions / API routes:** None — RFQ dispatches client-side via WhatsApp deep link (`wa.me/919426915578`).

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. Uses `getProductBySlug`, `getProducts`, and `getProductDetailPageData` in `src/lib/db.ts` (cache keys: `product_${slug}`, `all_products`, `related_products_${category}_${currentSlug}_4`).

## H. Edge Cases, Guardrails & Verification

- **Do NOT** render `product.specs` directly without `buildDisplaySpecs` — causes duplicate `Material` / `Base Material` cards and drops `weight`.
- **Do NOT** remove `notFound()` check for unknown slugs.
- **Do NOT** forget to restore `document.body.style.overflow = "unset"` when closing or unmounting `ProductImageViewer`.
- **Do NOT** change `ProductImageViewer` container background away from `product.backgroundColor || "#F2F3F4"` (product WebP studio backdrop depends on it).
- **Do NOT** revert the `ProductImageViewer` lightbox from `next/image` back to raw `<img>`.
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/app/products/[slug]/page.tsx` | Product detail RSC, `generateStaticParams`, `generateMetadata`, `buildProductSchema`, bento specs grid, related products |
| `src/components/products/ProductImageViewer.tsx` | Lightbox modal, `1x–4x` zoom, drag-to-pan, double-click zoom, `Escape` close |
| `src/components/products/ProductB2BPanel.tsx` | Delivery timeline estimator table, Gujarat holiday disclaimer, WhatsApp bulk RFQ form |
| `src/lib/utils.ts` | `buildDisplaySpecs` 3-step merge & deduplication helper |
| `src/lib/db.ts` | `getProductBySlug`, `getProducts`, `getProductDetailPageData`, `getRelatedProducts` |
| `src/types/product-components.ts` | `ProductImageViewerProps`, `ProductB2BPanelProps` |
| `src/types/page.ts` | `SlugPageProps` |
