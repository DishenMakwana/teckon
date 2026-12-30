# Privacy Policy Page (`/privacy-policy`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/privacy-policy/page.tsx` (Server Component, canonical `/privacy-policy`, `WebPage` JSON-LD) → `PrivacyPolicyClient.tsx`.
- **URL Params:** None (hash deep links `#collection`, `#usage`, `#cookies`, `#security`, `#sharing`, `#rights`).
- **Implemented Capabilities:**
  - 6-section searchable policy with TL;DR summaries, `IntersectionObserver` scroll-spy sticky sidebar, smooth scroll navigation, clipboard copy-link per section, and direct `window.print()` with `@media print` CSS overrides.

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  RSC["src/app/privacy-policy/page.tsx<br/>WebPage JSON-LD"] --> Client["PrivacyPolicyClient.tsx<br/>SECTIONS (6)"]
  Search["searchQuery Input"] --> Filter["filteredSections<br/>(title / content / tldr)"]
  Filter --> Obs["IntersectionObserver<br/>rootMargin: -20% 0px -60% 0px"]
  Obs --> Active["activeSection Highlight"]
  Client --> Copy["copyLink(id) -> Clipboard API"]
  Client --> Print["window.print() + globals.css @media print"]
```

## 3. Function-by-Function Deep Walkthroughs

### A. `filteredSections` & Scroll-Spy — `PrivacyPolicyClient.tsx`

- **Source:** `src/components/privacy-policy/PrivacyPolicyClient.tsx`
- **Filter Rule:** Case-insensitive substring match across `s.title`, `s.content`, and `s.tldr`.
- **Observer Config:** `rootMargin: "-20% 0px -60% 0px"`; re-runs whenever `searchQuery` changes so remounted sections stay tracked.
- **Copy Link:** `` navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#${id}`) ``; clears `copiedSection` after `2000 ms`.
- **Print:** Direct `window.print()` styled by `@media print` in `src/app/globals.css`.

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Search Input | `PrivacyPolicyClient.tsx` | `searchQuery` | `filteredSections` | User input |
| Sticky Sidebar TOC | `PrivacyPolicyClient.tsx` | `activeSection` | `scrollToSection` + `IntersectionObserver` | `SECTIONS` |
| Section Cards & TL;DR | `PrivacyPolicyClient.tsx` | `s.title`, `s.tldr`, `s.content` | `filteredSections.map` | Inline constant `SECTIONS` |
| Copy Link Button | `PrivacyPolicyClient.tsx` | `copiedSection` | `copyLink(s.id)` | `window.location` |
| Print Button | `PrivacyPolicyClient.tsx` | None | `handlePrint` → `window.print()` | `src/app/globals.css` |

## 5. State, URL Sync, Caching & MV Hooks

- **Local State:** `activeSection` (`"collection"`), `searchQuery` (`""`), `copiedSection` (`null`).
- **URL Sync:** Hash anchors via `copyLink` only.
- **Caching / MVs:** None.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** replace `window.print()` with a popup window.
- Do **NOT** rename `#privacy-hero` or `#privacy-content` without updating `src/app/globals.css`.
- Do **NOT** drop `searchQuery` from the `IntersectionObserver` `useEffect` deps.

## 7. Extension Playbook & Source References

**Adding a privacy section:** Append a `Section` (`src/types/legal.ts`) object with a unique `id` to `SECTIONS` in `src/components/privacy-policy/PrivacyPolicyClient.tsx`. Search, sidebar, scroll-spy, and copy-link automatically pick it up.

| File | Responsibility |
| --- | --- |
| `src/app/privacy-policy/page.tsx` | RSC wrapper, metadata, `WebPage` JSON-LD |
| `src/components/privacy-policy/PrivacyPolicyClient.tsx` | 6 sections, search, scroll-spy, copy-link, print |
| `src/app/globals.css` | `@media print` rules |
| `src/types/legal.ts` | `Section` interface |
