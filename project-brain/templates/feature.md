# Feature Doc Template (`project-brain/features/[slug]/README.md`)

Canonical AI-ready specification for every feature under `project-brain/features/[slug]/README.md`.

> **Static-first note (Teckon®):** Teckon® has no PostgreSQL database, Materialized Views, REST API endpoints, or global LRU cache. Keep all frontmatter keys verbatim, set `tables: []`, `mvs: []`, and `apis: []` where none exist, and document real static collections (`src/lib/data.ts`), cached server helpers (`src/lib/db.ts`), Server Actions (`src/app/actions/`), and external links truthfully.

---

```markdown
---
name: feature-slug
description: Concise 1-2 sentence summary + explicit "Use when..." trigger conditions for AI discovery.
status: Verified
routes: ["/route"]
apis: ["/api/endpoint"]
tables: ["table_name"]
mvs: ["mv_name"]
last_verified: "YYYY-MM-DD"
---

# Feature: [Feature Name] (`feature-slug`)

## Scope & Boundaries

- **Use when**: Modifying [feature] calculations, routes, APIs, or UI components.
- **Do NOT use when**: Working on unrelated modules (specify nearest neighbor boundaries).

## A. Feature Overview & Page Docs

- Purpose, problem solved, users, and pointer links to `project-brain/pages/*.md` for UI column/card breakdowns.

## B. Complete Functionality

Operations supported, inputs, outputs, business rules, success/failure behavior.

## C. Business Logic & Key Formulas

Exact formulas, thresholds, precedence rules, and pseudocode (pronoun-free: always name exact symbols).

## D. End-to-End Execution Flow

Mermaid `sequenceDiagram` or `flowchart LR` with explicit ```` ```mermaid ```` language tag.

## E. Key Types & Interfaces

Core TypeScript interfaces from `src/types/*.ts` in ```` ```typescript ```` blocks.

## F. Frontend & Backend Implementation

Exact routes, components, Server Actions, API handlers, services, helpers, and caches.

## G. Database Structure & Materialized Views

Tables, MVs, keys, indexes, and refresh scopes (or static data collections + process-local caches for static-first projects).

## H. Edge Cases, Guardrails & Verification

- Negative constraints ("What NOT to do").
- Verification commands: `npm run lint`, `npx tsc --noEmit`.

## I. Source Code References

| File | Responsibility |
| ---- | -------------- |
```
