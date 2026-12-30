# Task Record Template

## Task Metadata

- **Task ID:** `TASK-YYYYMMDD-NN`
- **Date:** `YYYY-MM-DD`
- **Classification:** `[Bug Fix | Feature Development | Feature Enhancement | Refactoring | Database Change | API Change | UI Change | Performance Optimization | Security Improvement | Documentation Update | Infrastructure Change]`
- **Complexity:** `[Low | Medium | High | Critical]`
- **Status:** `[Active | Completed | Failed]`

## Goal

Concise statement of what this task achieves.

## Scope & Changes

- **Affected Features:** `[feature-slug]`
- **Files Changed:**
  - `path/to/file.ts` — summary of change
- **Modules Changed:** `[UI | Actions | API | Services | Helpers | Types | Schema/MVs | Docs]`
- **Database Changes:** None | migration/MV details
- **API Changes:** None | endpoint & contract details

## Validation & Review

- **Static Validation:** `npm run lint` (`PASS`/`FAIL`), `npm run typecheck` (`PASS`/`FAIL`), `npm test` (`PASS`/`FAIL`), `npm run build` (`PASS`/`FAIL`)
- **AI Review Score:** `XX/100`
- **Blockers / Known Limitations:** None | details

## Knowledge Synchronization

- **Documentation Updated:** `features/[slug]/*`, `pages/*.md`, `memory/*.md`
- **Graph Synchronized:** `Yes (.code-review-graph incremental)` | `No (reason)`
- **Important Decisions:** Key architectural or trade-off notes.
