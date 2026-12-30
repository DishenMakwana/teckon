# Execution Engine

Single responsibility: generate and apply implementation changes.
No review occurs during execution.

---

## Rules

- Modify only the files identified in the plan
- Respect project standards from `memory/patterns.md` at all times
- Avoid unrelated refactoring — scope changes to the task only
- Preserve existing architecture — no new abstractions beyond task requirements
- No comments unless the WHY is non-obvious (hidden constraint, subtle invariant)
- No multi-paragraph docstrings

---

## Project Rules

Apply `memory/patterns.md`, `standards/typescript.md`, and `standards/engineering.md`. Those files own component/data placement, annotations, image/link behavior, animation, server validation, and exception policy; do not maintain contradictory copies here.

---

## Execution Steps

1. Apply changes file by file in plan order
2. After each file, verify no unintended side effects in adjacent files
3. Do not run lint/build during execution — that is Static Validation's job
4. Write a brief change summary to `project-brain/cache/recent-files.md`

---

## Constraints

- Zero tolerance for nested `<a>` / `<Link>` tags
- Never use explicit `any`; narrow `unknown` at trust boundaries
- Never break existing component props without updating all callers
- Never modify `project-brain/graph/` files directly
