# Blog Listing Page (`/blog`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/blog/page.tsx` (async Server Component, `export const unstable_instant = false`, canonical `/blog`, `Blog` JSON-LD with nested `BlogPosting` entries).
- **URL Params:** `?category=<category>&search=<query>`.
- **Implemented Capabilities:**
  - Dynamic category filter chips derived from `BLOG_POSTS` (`All` + unique categories).
  - URL-synced `category` filter and `300 ms` debounced search matching `title`, `excerpt`, `category`, and `author`.
  - Featured Bento Hero card for top article (with `preload` on `SafeImage` for LCP; note static HTML shows `<Suspense>` fallback because `BlogList` uses `useSearchParams()`).
  - Horizontal category scroll fade indicators (`checkScroll`).
  - Transition-on-demand `<ViewTransition>` via `clickedSlug` in `BlogCard` and featured hero.

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>BLOG_POSTS (15), COMPANY"] --> DB["src/lib/db.ts<br/>getBlogPosts()"]
  DB --> Page["src/app/blog/page.tsx<br/>Blog JSON-LD + strip content"]
  Page --> BL["BlogList.tsx<br/>(Suspense boundary, BlogPostSummary[])"]
  URL["useSearchParams()<br/>category, search"] --> BL
  BL --> Filter["Filter: category + 4-field substring"]
  Filter --> Hero["Featured Bento Hero (preload SafeImage)"]
  Filter --> Grid["BlogCard.tsx Grid<br/>formatDate() + ViewTransition"]
```

## 3. Function-by-Function Deep Walkthroughs

### A. `BlogListContent` Filtering & URL Sync — `src/components/blog/BlogList.tsx`

- **Source:** `src/components/blog/BlogList.tsx` (`BlogListContent`)
- **Input Variables Table:**

| Variable | Type | Source | Unit / Default |
| --- | --- | --- | --- |
| `posts` | `BlogPostSummary[]` | `getBlogPosts()` projected without `content` in `src/app/blog/page.tsx` | 15 summaries |
| `categoryQuery` | `string \| null` | `searchParams.get("category")` | Default `"All"` |
| `searchQuery` | `string \| null` | `searchParams.get("search")` | Default `""` |

- **Step-by-Step Logic:**
  1. Render-phase sync compares `categoryQuery !== prevCategoryQuery` and `searchQuery !== prevSearchQuery` to keep local state aligned with browser navigation.
  2. Unique categories computed dynamically: `["All", ...Array.from(new Set(posts.map(p => p.category)))]`.
  3. `filteredPosts` filters each post by exact category match (or `"All"`) AND case-insensitive substring match against `title`, `excerpt`, `category`, or `author`.
  4. `handleSearch` debounces `router.push("/blog?...", { scroll: false })` by `300 ms`.
- **Return Object → UI Display Mapping:** First item (when unfiltered) renders in the Featured Bento Hero; remaining items render as `BlogCard` grid tiles.

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Search Input | `BlogList.tsx` | `searchVal` | `handleSearch` (300ms debounce) | URL `?search=` |
| Category Filter Strip | `BlogList.tsx` | `activeCategory`, `categories` | `handleCategoryChange` + `checkScroll` | URL `?category=` + `BLOG_POSTS` |
| Featured Bento Hero | `BlogList.tsx` | `post.*` | `formatDate` + `priority` `SafeImage` | `BLOG_POSTS` |
| Article Cards Grid | `BlogCard.tsx` | `post.*`, `clickedSlug` | `formatDate` | `BLOG_POSTS` |
| Blog JSON-LD | `src/app/blog/page.tsx` | `blogListSchema` | `.map` over `blogPosts` | `BLOG_POSTS` + `COMPANY` |

## 5. State, URL Sync, Caching & MV Hooks

- **URL Sync:** `useSearchParams` + `router.push("/blog?...", { scroll: false })`.
- **Caching:** `getBlogPosts()` in `src/lib/db.ts` (`localCache` key `"all_blog_posts"` + `React.cache`).
- **Materialized Views:** None.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** pass full `BlogPost` objects (with `content`) to `BlogList` — strip `content` to `BlogPostSummary` in `src/app/blog/page.tsx`.
- Do **NOT** replace `preload` with deprecated `priority` on the Featured Bento Hero `SafeImage`.
- Do **NOT** widen `export const unstable_instant = false` to `: boolean`.
- Do **NOT** remove `<Suspense>` around `BlogList` / `BlogListContent`.
- Do **NOT** apply `view-transition-name` to non-clicked cards.

## 7. Extension Playbook & Source References

**Adding a new blog category:**
1. Add the literal category string to `BlogCategoryFilter` in `src/types/blog.ts`.
2. Add/assign the post in `BLOG_POSTS` inside `src/lib/data.ts` (`BlogList` computes tabs dynamically from `posts`).
3. Verify with `npm run lint && npm run typecheck && npm test && npm run build`.

| File | Responsibility |
| --- | --- |
| `src/app/blog/page.tsx` | Blog listing RSC, metadata, `Blog` JSON-LD |
| `src/components/blog/BlogList.tsx` | Search, category filter, bento hero, scroll fades |
| `src/components/blog/BlogCard.tsx` | Article card with `<ViewTransition>` and `formatDate` |
| `src/lib/db.ts` | `getBlogPosts()` |
