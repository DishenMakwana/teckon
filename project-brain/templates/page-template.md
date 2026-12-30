# Deep Page & Calculation Documentation Template (`page-template.md`)

Canonical AI-ready specification for `project-brain/pages/*.md`. Designed for zero-hallucination code navigation and feature extension.

> **Static-first note (Teckon®):** Where a page uses static collections (`src/lib/data.ts`), `src/lib/db.ts` (`localCache: Map` + `React.cache`), or Server Actions instead of PostgreSQL/MVs/REST APIs/`getGlobalCache`, state that explicitly and trace the real data path.

---

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/.../page.tsx` (dynamic/static rendering, metadata, URL params, JSON-LD).
- **Implemented Capabilities:** Concrete list of what this page already computes and renders.

## 2. End-to-End Data-to-UI Flow (Mermaid)

Mermaid `sequenceDiagram` or `flowchart LR` tracing Data Source / Static Collections / External APIs → Service / Helper → Server Action / Route Loader → Client Component.

## 3. Function-by-Function Deep Walkthroughs

For every core calculation/aggregation function powering the page:

- **Source & Signature:** Exact path and exported function signature.
- **Input Variables Table:** `Variable | Type | DB/API Source | Unit / Default`.
- **Step-by-Step Logic & Precedence:** Exact filtering, grouping keys, conditional branches, and fallback order from code.
- **Mathematical Formula & Thresholds:** Exact equation + lookup/classification table.
- **Worked Example / Pseudocode** (for multi-step algorithms).
- **Return Object → UI Display Mapping:** `Returned Field | UI Component & Section | Formatter`.

## 4. UI-to-Code Lineage Matrix

Complete table mapping every visible UI card, chart series, and table column → component → DTO field → calculating function → raw DB/data/API source.

## 5. State, URL Sync, Caching & MV Hooks

`useSearchParams`, `router.push`/`router.replace`, process-local cache buckets (`localCache` in `src/lib/db.ts` / `React.cache`), `generateStaticParams`, Materialized Views (if any), and invalidation triggers.

## 6. Business Logic Guardrails (What NOT to Do)

Explicit negative constraints protecting critical invariants.

## 7. Extension Playbook & Source References

Exact step-by-step checklist for adding a new card/column/tab + verified file table.
