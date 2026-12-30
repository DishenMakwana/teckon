# Documentation Update Template

## Trigger

`[New Feature | Feature Enhancement | Bug Fix | Database Modification | Refactoring]`

## Affected Documentation Checklist

- [ ] `project-brain/features/[feature-slug]/README.md` (and split sub-docs if present)
- [ ] `project-brain/features/index.md` (status, routes, APIs/actions, data collections, dependencies, date)
- [ ] `project-brain/pages/*.md` (and `project-brain/pages/index.md` if routes changed)
- [ ] `project-brain/memory/*.md` (only affected domain files; verify < 300–500 lines)
- [ ] `project-brain/graph/` (incremental `.code-review-graph` sync for code changes; never hand-edit generated graph)
- [ ] `project-brain/cache/` (invalidate/refresh stale context)
- [ ] `project-brain/tasks/completed.md` (single task and change log; `tasks/changelog.md` was intentionally removed)

## Accuracy Verification

- [ ] All referenced file paths exist in `src/` or `public/`
- [ ] API shapes, Server Action contracts, and data/DB/MV names match live code
- [ ] Unknown/unhandled behaviors marked explicitly
- [ ] `last_verified` date updated (`YYYY-MM-DD`)
