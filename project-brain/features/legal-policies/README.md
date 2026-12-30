---
name: legal-policies
description: Interactive Privacy Policy and Terms & Conditions pages with IntersectionObserver scroll-spy sidebars, keyword filtering, TL;DR summary boxes, copy-section-link actions, OEM cross-reference and showcase-only disclosures, and direct window.print() CSS print stylesheets. Use when modifying `/privacy-policy`, `/terms`, or `@media print` rules.
status: Verified
routes: ["/privacy-policy", "/terms"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-28"
---

# Feature: Legal & Policy Pages (`legal-policies`)

## Scope & Boundaries

- **Use when**: Modifying `src/app/privacy-policy/page.tsx`, `PrivacyPolicyClient.tsx`, `src/app/terms/page.tsx`, `TermsClient.tsx`, or `@media print` styles in `src/app/globals.css`.
- **Do NOT use when**: Modifying corporate storytelling pages (`company-pages`) or global footer links (`layout-navigation`).

## A. Feature Overview & Page Docs

- **Purpose:** Publishes legally required Privacy Policy (6 sections) and Terms & Conditions (9 sections) in a searchable, printable, section-linkable layout. Discloses proprietary vs third-party/OEM brand cross-references and clarifies that the website is currently a showcase catalog (no online checkout/payments).
- **Users:** B2B buyers, legal/procurement reviewers, and website visitors.
- **Companion Page Docs:** [`privacy-policy.md`](../../pages/privacy-policy.md), [`terms.md`](../../pages/terms.md)

## B. Complete Functionality

1. **Privacy Policy (`/privacy-policy`, 6 sections):** `collection`, `usage`, `cookies`, `security`, `sharing` (names Resend for email delivery), `rights`.
2. **Terms & Conditions (`/terms`, 9 sections):** `acceptance`, `ip`, `brand-representation` (proprietary Teckon® vs OEM/third-party references), `showcase-platform` (catalog-only, offline quotes/contracts), `product-info`, `prohibited`, `liability`, `warranty`, `governing-law` (Rajkot, Gujarat jurisdiction).
3. **Interactive Controls (both pages):**
   - Keyword search filtering across `title`, `content`, and `tldr`.
   - Sticky sidebar Table of Contents with `IntersectionObserver` active-section tracking.
   - Smooth scroll on sidebar click (`scrollIntoView({ behavior: "smooth" })`).
   - Copy-section deep link (`navigator.clipboard.writeText(url)`) with 2-second checkmark feedback.
   - Direct `window.print()` trigger paired with `@media print` CSS hiding chrome, sidebars, fixed rails, and hero banners.

## C. Business Logic & Key Formulas

- **Search Filter (both clients):**
  - Case-insensitive `.includes(searchQuery.toLowerCase())` checked across `s.title`, `s.content`, and `s.tldr`.
- **Scroll-Spy Observer:**
  - `new IntersectionObserver(handleIntersect, { rootMargin: "-20% 0px -60% 0px" })`
  - Re-observes elements whenever `searchQuery` changes so filtered/remounted sections stay tracked.
- **Copy Link Format:**
  - `` `${window.location.origin}${window.location.pathname}#${id}` ``; clears `copiedSection` via `setTimeout(..., 2000)`.
- **Print Styles (`src/app/globals.css`):**
  - Hides `header`, `footer`, `nav`, `aside`, `button`, `#privacy-hero`, `#terms-hero`, `.print\:hidden`, and `.fixed` / `[class*="fixed"]`.
  - Resets `body` to `#ffffff` / `#000000`, `11pt`, collapses `.grid` to `display: block`, strips card chrome, and applies `page-break-inside: avoid` to `article`.

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  RSC["privacy-policy/page.tsx<br/>terms/page.tsx (WebPage JSON-LD)"] --> Client["PrivacyPolicyClient / TermsClient"]
  Client --> Filter["searchQuery Filter<br/>title + content + tldr"]
  Client --> Obs["IntersectionObserver<br/>rootMargin: -20% 0px -60% 0px"]
  Obs --> Active["activeSection Sidebar Highlight"]
  Client --> Copy["copyLink(id) -> Clipboard API"]
  Client --> Print["window.print() + globals.css @media print"]
```

## E. Key Types & Interfaces

From `src/types/legal.ts`:

```typescript
export interface Section {
  id: string;
  title: string;
  tldr: string;
  content: string;
}
```

## F. Frontend & Backend Implementation

- **Routes (RSC):** `src/app/privacy-policy/page.tsx`, `src/app/terms/page.tsx` (`WebPage` JSON-LD).
- **Clients:** `src/components/privacy-policy/PrivacyPolicyClient.tsx`, `src/components/terms/TermsClient.tsx`.
- **Print stylesheet:** `src/app/globals.css` (`@media print` block).
- **Server Actions / API routes:** None.

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. Policy text lives in module-level `SECTIONS` arrays inside each client component.

## H. Edge Cases, Guardrails & Verification

- **Do NOT** replace `window.print()` with `window.open()` popup printing — direct print with `@media print` CSS is the established pattern.
- **Do NOT** rename `#privacy-hero`, `#terms-hero`, `#privacy-content`, or `#terms-content` without updating `src/app/globals.css`.
- **Do NOT** remove `searchQuery` from the `IntersectionObserver` `useEffect` dependency array (filtered sections would lose scroll-spy tracking on re-mount).
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/app/privacy-policy/page.tsx` | Privacy Policy RSC wrapper, metadata, `WebPage` JSON-LD |
| `src/components/privacy-policy/PrivacyPolicyClient.tsx` | 6-section privacy UI, search, scroll-spy, copy-link, print |
| `src/app/terms/page.tsx` | Terms RSC wrapper, metadata, `WebPage` JSON-LD |
| `src/components/terms/TermsClient.tsx` | 9-section terms UI, OEM/showcase disclosures, search, scroll-spy, copy-link, print |
| `src/app/globals.css` | `@media print` overrides hiding shells/rails/heroes |
| `src/types/legal.ts` | `Section` interface |
