# Recent Context Cache

Reduces repeated graph retrieval for sequential prompts in the same session.
Written by context-loader after each successful load. Read at session start.

---

## Format

```text
Session: <date>
Branch: <git branch>
Domain: <last task domain>
Complexity: <last task tier>
Loaded Files:
  - <memory file 1>
Graph Nodes:
  - <node 1>
Recent Files Changed:
  - <file 1>
```

---

## Cache Hit Rules

Valid for current session only.

Use cached context when:

- Current task domain matches `Domain` in cache
- Branch unchanged since cache was written
- No new commits affecting loaded files

Invalidate when:

- Branch changes
- Task domain differs
- User requests fresh context

---

## Current Cache

Session: 2026-12-29
Branch: main
Commit: f9d0a17 (working changes uncommitted)
Domain: performance-and-docs
Complexity: High

Loaded Files:

- `src/components/ui/SafeImage.tsx`, `src/components/blog/BlogList.tsx`, `src/components/home/Testimonials.tsx`, `src/lib/data.ts`, `src/types/blog.ts`
- Affected `project-brain/features/*`, `project-brain/pages/*`, `project-brain/memory/*`, `project-brain/tasks/completed.md`, `.agents/memory.md`

Recent Files Changed:

- `src/lib/testimonials.ts` (new), `src/lib/company.ts` (new), `src/lib/data.ts`, `src/components/home/Testimonials.tsx`
- `src/components/ui/SafeImage.tsx` (`preload` support), `src/components/blog/BlogList.tsx` (`preload`)
- Performance swarm edits across `src/app/`, `src/components/`, `src/utils/countryCodes.ts`, `src/types/`, and 14 compressed binary assets
- `project-brain/` & `.agents/` synced to match live optimized codebase (`TASK-20261229-02`)

Outcome:

- `/` JS gz reduced `320.3 → 290.3 KB` (`-9.4%`), `PRODUCTS`/`BLOGS`/`EVENTS` completely out of `/` client bundle, `PreloadImg: 7 → 1`, blocking Preloader removed.
- `/blog` HTML gz reduced `31.7 → 14.6 KB` (`-53.9%`); `/contact` JS gz reduced `342.8 → 296.7 KB` (`-13.4%`); `/sitemap.xml` now `○` Static; 14 media assets compressed `-61.9%`.
- `npm run lint`, `npm run format`, `npm run typecheck`, `npm run build` (75/75), and doc verifier all PASS. `npm test` remains `1 pass, 5 fail` (pre-existing ESLint rule drift).
