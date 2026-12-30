# Task Plan: Resolve Project Brain Audit Findings

- **Description:** Dishen requested fixes for the audited issues and removal of unnecessary Markdown; execution authorized and completed.
- **Goal:** Pass fresh build/type/lint/style gates, correct ownership/convention issues, reconcile guidance, and remove redundant documents.
- **Affected Modules:** Audited source/types; events/404 route boundaries; shared card/image UI; central data; lint/scripts/hooks; affected .agents/Project Brain guidance.
- **Execution Order:** Trace rules/callers; fix route config and ownership; add explicit annotations; correct image/motion/labels; enforce rules; consolidate Markdown; validate and review; sync memory/graph/history.
- **Estimated Complexity:** High; frontend with cross-domain documentation/tooling.
- **Risk Analysis:** Preserve rendering, metadata, lightbox controls, source records, phone validation, callback semantics, and form failure handling. Required protocol/history/symlinks and unrelated research remain.
- **Testing Strategy:** Lint, write/check formatting, fresh type generation, six policy regression tests, default production build, structural scan, baseline data/phone comparisons, affected-route browser/HTTP checks.
- **Rollback Strategy:** Pre-edit source/config snapshots retained outside the repo. Revert only this task's changes; preserve earlier audit records and unrelated user work. Deleted placeholder history is available in Git; audit detail is consolidated into one summary.
- **Estimated Files:** Audited first-party source/type files, existing ESLint/package/hook configuration, one engineering standard, affected guidance, and required task/session records. No new dependency.
- **Review Score:** 96.05/100 self-assessed after passing validation; see recent-review.md. This is review confidence, not a compliance percentage.
- **Date:** 2026-12-28
- **Memory Updated:** Affected domain/agent guidance and current session records; historical unknowns are not fabricated.
- **Graph Updated:** MCP refresh, then CLI rebuild using an isolated temporary index to include untracked source. Verified all new clients; 81 files, 195 nodes, 1499 edges. Real staging area unchanged.
