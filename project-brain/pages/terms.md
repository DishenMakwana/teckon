# Terms & Conditions Page (`/terms`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/terms/page.tsx` (Server Component, canonical `/terms`, `WebPage` JSON-LD) → `TermsClient.tsx`.
- **URL Params:** None (hash deep links: `#acceptance`, `#ip`, `#brand-representation`, `#showcase-platform`, `#product-info`, `#prohibited`, `#liability`, `#warranty`, `#governing-law`).
- **Implemented Capabilities:**
  - 9-section searchable Terms UI with TL;DR summaries, `IntersectionObserver` scroll-spy sidebar, smooth scroll navigation, clipboard copy-link per section, and direct `window.print()` print layout.
  - Explicitly documents proprietary Teckon® vs third-party/OEM cross-reference trademarks (`#brand-representation`) and showcase-only offline commercial workflow (`#showcase-platform`).

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  RSC["src/app/terms/page.tsx<br/>WebPage JSON-LD"] --> Client["TermsClient.tsx<br/>SECTIONS (9)"]
  Search["searchQuery Input"] --> Filter["filteredSections<br/>(title / content / tldr)"]
  Filter --> Obs["IntersectionObserver<br/>rootMargin: -20% 0px -60% 0px"]
  Obs --> Active["activeSection Highlight"]
  Client --> Copy["copyLink(id) -> Clipboard API"]
  Client --> Print["window.print() + globals.css @media print"]
```

## 3. Function-by-Function Deep Walkthroughs

### A. `filteredSections` & Scroll-Spy — `TermsClient.tsx`

- **Source:** `src/components/terms/TermsClient.tsx`
- **Filter Rule:** Case-insensitive substring match across `s.title`, `s.content`, and `s.tldr`.
- **Observer Config:** `rootMargin: "-20% 0px -60% 0px"`; re-runs whenever `searchQuery` changes.
- **Copy Link:** `` navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#${id}`) ``; clears `copiedSection` after `2000 ms`.
- **Print:** Direct `window.print()` styled by `@media print` in `src/app/globals.css`.

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Search Input | `TermsClient.tsx` | `searchQuery` | `filteredSections` | User input |
| Sticky Sidebar TOC | `TermsClient.tsx` | `activeSection` | `scrollToSection` + `IntersectionObserver` | `SECTIONS` |
| Section Cards & TL;DR | `TermsClient.tsx` | `s.title`, `s.tldr`, `s.content` | `filteredSections.map` | Inline constant `SECTIONS` |
| Copy Link Button | `TermsClient.tsx` | `copiedSection` | `copyLink(s.id)` | `window.location` |
| Print Button | `TermsClient.tsx` | None | `handlePrint` → `window.print()` | `src/app/globals.css` |

## 5. State, URL Sync, Caching & MV Hooks

- **Local State:** `activeSection` (`"acceptance"`), `searchQuery` (`""`), `copiedSection` (`null`).
- **URL Sync:** Hash anchors via `copyLink` only.
- **Caching / MVs:** None.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** replace `window.print()` with a popup window.
- Do **NOT** rename `#terms-hero` or `#terms-content` without updating `src/app/globals.css`.
- Do **NOT** remove `#brand-representation` (OEM trademark disclaimer) or `#showcase-platform` (catalog-only legal disclosure) without legal review.

## 7. Extension Playbook & Source References

**Adding a terms section:** Append a `Section` (`src/types/legal.ts`) object with a unique `id` to `SECTIONS` in `src/components/terms/TermsClient.tsx`.

| File | Responsibility |
| --- | --- |
| `src/app/terms/page.tsx` | RSC wrapper, metadata, `WebPage` JSON-LD |
| `src/components/terms/TermsClient.tsx` | 9 sections, search, scroll-spy, copy-link, print |
| `src/app/globals.css` | `@media print` rules |
| `src/types/legal.ts` | `Section` interface |
