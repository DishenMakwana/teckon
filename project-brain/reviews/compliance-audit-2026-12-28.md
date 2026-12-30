# Project Brain audit fixes — 2026-12-28

The audited code/configuration findings are resolved. Required guidance is retained, conflicting rules are reconciled, and redundant Markdown is consolidated. Historical AI actions without records remain unverified; no missing history was invented.

## Code fixes

| Finding                                | Resolution                                                                                                                                                                                                           |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F01: production build failure          | Four product/blog routes now preserve the narrow `unstable_instant = false` literal. Fresh route generation, TypeScript, and the default production build pass.                                                      |
| F02–F03: callback/function annotations | Added the required explicit argument/return types. The structural scan of all 76 source TS/TSX files now reports zero missing annotations. Inference remains permitted for deterministic primitives and typed hooks. |
| F04: object/array declarations         | Added explicit framework/domain/container types, including typed motion variants, viewport, events, and cache/utility declarations.                                                                                  |
| F05: domain type placement             | Moved CountryCallingCodeInfo to src/types/contact.ts and reused named domain imports. No interfaces/type aliases remain outside src/types in source.                                                                 |
| F06: feature clients in routing files  | EventsClient and NotFoundClient now live in feature folders behind server route wrappers. The 404 title is server metadata. Framework-required error boundaries stay in their convention location.                   |
| F07: hardcoded reviews                 | Moved the unchanged testimonial records into TESTIMONIALS in src/lib/data.ts.                                                                                                                                        |
| F08: import conventions                | Internal component/type imports use @/ aliases, including the lazy India map import. Relative CSS imports remain valid.                                                                                              |
| F09: native image exception            | The lightbox uses Next Image with constrained viewport sizing. Browser checks verified image rendering, 150% zoom, reset, and Escape close.                                                                          |
| F10: card motion                       | Motion cards use whileHover; server-rendered cards share a small HoverCard client boundary. CSS no longer animates those same card transforms. Decorative image/icon CSS effects remain allowed.                     |
| F11: category labels                   | Catalog, data, header, and footer agree on L&T / JD (Tata JD); category identifiers are unchanged.                                                                                                                   |
| F12: redundant comments                | Removed query-name narration from src/lib/db.ts while keeping the cache rationale.                                                                                                                                   |

## Rules and future enforcement

- TypeScript standards are the single authority for typing policy. Target rules cover no explicit `any`, explicit callback/return types, domain type ownership, and internal aliases. *(Reconciled 2026-12-29: live `eslint.config.mjs` currently enforces only Next.js presets, `no-explicit-any`, and `no-unused-vars`; `scripts/quality-gates.test.mjs` currently fails 5/6 assertions against the live config.)*
- Deterministic primitive and typed-hook inference is allowed. Literal framework settings must not be widened to an invalid broad type.
- The existing Server Actions folder, required client error boundary, and resource/external anchors are documented exceptions to overly broad location/link wording.
- npm is the standard validation workflow. Hooks are never bypassed. *(Reconciled 2026-12-29: live `package.json` has no `format:check` script, and `.husky/pre-commit` currently runs only `npm run lint` and `npm run format`.)*
- Prettier's 80-column setting is a formatting target, not a hard string-length limit.
- API/backend/data/frontend/dependency/routing memory now describes Resend, cached static data, the current Next.js version, and the corrected feature boundaries.
- The graph now includes the three new components. Its tracked-file discovery required a temporary isolated Git index/object store; the real staging area was unchanged. Current task, review, and session records are synchronized. Earlier missing per-task reviews, commands, and approvals cannot be reconstructed.

## Markdown cleanup

Removed 16 redundant files:

- Six empty standards: documentation, naming, Next.js, performance, React, security. Their useful requirements are consolidated in [engineering.md](../standards/engineering.md).
- Five generic discipline review templates. The substantive review checklist now lives with the existing review engine and engineering standard.
- Three empty task placeholders: active.md, changelog.md, failed.md. Completed task history and the required current plan/cache remain.
- Two superseded audit appendices containing obsolete location lists and baseline command output. This file is the single current audit outcome.

Preserved AGENTS/CLAUDE/GEMINI entry points, the Project Brain protocol/runtime, type standards, .agents guidance/history, memory symlinks, graph-owned files, task template/completed history, and unrelated research under md/.

## Verification (Original 2026-12-28 Record — See 2026-12-29 Drift Note Below)

- `npm run lint`: passes with zero warnings/errors.
- `npm run format` and `npm run format:check`: pass *(2026-12-29 check: `format:check` script is not present in live `package.json`)*.
- `npm run typecheck`: regenerates route definitions and passes strict/unused checks.
- `npm test`: recorded 6/6 passing on 2026-12-28 *(2026-12-29 live re-run: **1 passed, 5 failed** because `eslint.config.mjs` does not currently include the custom policy rules asserted by `scripts/quality-gates.test.mjs`)*.
- `npm run build`: default Turbopack production build passes; 75/75 static generation tasks complete.
- Structural scan: all 76 source TS/TSX files parse; no missing return/parameter/object annotations, out-of-folder domain declarations, explicit any, native img, or nested JSX links were found.
- Baseline comparison: catalog/company/event data and moved testimonials are unchanged; country lists and 25 phone-validation cases match pre-edit behavior.
- Browser checks: events render, the 404 route has the correct server title, a shareable category/search URL restores the matching product, and the image lightbox renders/zooms/resets/closes.
- Local HTTP checks verify 200 responses for the affected normal routes and 404 for an unknown route.

No live email was sent. Full browser back/forward race behavior, every viewport, and historical unrecorded AI sessions were not exhaustively verified.
