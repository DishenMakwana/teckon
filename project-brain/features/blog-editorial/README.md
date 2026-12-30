---
name: blog-editorial
description: Technical blog listing and article detail pages featuring Featured Bento hero layout, URL-synced category filters and debounced search, ScrollProgressBar reading indicator, sticky article sidebar, Blog/BlogPosting JSON-LD, and transition-on-demand ViewTransitions. Use when modifying `/blog`, `/blog/[slug]`, `BlogList`, `BlogCard`, or `ScrollProgressBar`.
status: Verified
routes: ["/blog", "/blog/[slug]"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: Blog & Technical Editorial (`blog-editorial`)

## Scope & Boundaries

- **Use when**: Modifying `src/app/blog/page.tsx`, `src/app/blog/[slug]/page.tsx`, `BlogList.tsx`, `BlogCard.tsx`, `ScrollProgressBar.tsx`, or `formatDate` usage on articles.
- **Do NOT use when**: Modifying homepage `BlogSection` wrapper layout (`home-landing`) or `BLOG_POSTS` data caching (`data-layer-caching`).

## A. Feature Overview & Page Docs

- **Purpose:** Publishes technical maintenance guides, hydraulic troubleshooting tutorials, and company updates to build organic B2B SEO/AEO authority and educate heavy-machinery owners.
- **Users:** Mechanics, fleet managers, and procurement teams researching hydraulic issues.
- **Companion Page Docs:** [`project-brain/pages/blog.md`](../../pages/blog.md), [`project-brain/pages/blog-detail.md`](../../pages/blog-detail.md)

## B. Complete Functionality

1. **Blog Listing (`/blog`):**
   - Server route fetches `BLOG_POSTS` via `getBlogPosts()`, emits `Blog` JSON-LD with nested `BlogPosting` entries, and strips `content` (`BlogPostSummary = Omit<BlogPost, "content">`) before passing `summaries` to `BlogList` (cut `/blog` HTML from `31.7 KB` to `14.6 KB` gz). Decorative `opacity-10` hero background lazy-loads.
   - `BlogList` derives unique categories dynamically (`["All", ...new Set(posts.map(p => p.category))]`).
   - URL-synced `category` filter and `300 ms` debounced `search` query matching `title`, `excerpt`, `category`, and `author` (case-insensitive substring).
   - Featured Bento Hero card for the top article when showing unfiltered results, with `preload` prop on `SafeImage` (`loading` omitted when `preload` is true to avoid Next.js `E803`). Note: because `BlogList` uses `useSearchParams()` inside `<Suspense>`, static prerendered HTML shows the fallback spinner (0 image preloads in static HTML).
   - Horizontal category scroll strip with left/right fade chevrons.
   - Transition-on-demand `<ViewTransition>` gated by `clickedSlug`.
2. **Blog Article Detail (`/blog/[slug]`):**
   - `generateStaticParams` pre-builds all 15 post slugs; unknown slugs call `notFound()`.
   - `buildArticleSchema` outputs `BlogPosting` JSON-LD with `datePublished`, `dateModified`, `author`, `publisher`, and `image`.
   - Renders `ScrollProgressBar` fixed under the 64 px sticky header (`top-16`).
   - Formats dates via `formatDate(post.date)` (`en-IN` long format).
   - Displays up to 2 related articles via `getRelatedBlogPosts(slug, 2)`.

## C. Business Logic & Key Formulas

- **Blog filtering (`BlogListContent`):**
  - `matchesCategory = activeCategory === "All" || post.category === activeCategory`
  - `matchesSearch = !searchVal || [post.title, post.excerpt, post.category, post.author].some(f => f.toLowerCase().includes(searchVal.toLowerCase()))`
  - Syncs `categoryQuery` / `searchQuery` from `useSearchParams` into local state during render phase (avoiding `useEffect` cascading renders).
- **Reading progress calculation (`ScrollProgressBar.tsx`):**
  - `totalHeight = document.documentElement.scrollHeight - window.innerHeight`
  - If `totalHeight > 0`: `progress = (window.scrollY / totalHeight) * 100`.
  - Rendered as inline `style={{ width: "${progress}%" }}` on a `3.5px` yellow bar at `top-16`.
- **Date formatting (`formatDate` in `src/lib/utils.ts`):**
  - Empty input → `""`; unparseable date (`isNaN(date.getTime())`) → original string; valid ISO date → `Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(date)`.

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>BLOG_POSTS (15), COMPANY"] --> DB["src/lib/db.ts<br/>getBlogPosts() / getBlogDetailPageData(slug)"]
  DB --> List["src/app/blog/page.tsx<br/>Blog JSON-LD"]
  List --> BL["BlogList.tsx<br/>URL Filter + Search + Bento Hero"]
  BL --> BC["BlogCard.tsx<br/>clickedSlug ViewTransition"]
  DB --> Detail["src/app/blog/[slug]/page.tsx<br/>BlogPosting JSON-LD"]
  Detail --> Bar["ScrollProgressBar.tsx"]
  Detail --> Fmt["formatDate()"]
```

## E. Key Types & Interfaces

From `src/types/blog.ts`:

```typescript
export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // ISO format: YYYY-MM-DD
  author: string;
  category: string;
  image: string;
  content: string;
}

export type BlogPostSummary = Omit<BlogPost, "content">;

export interface BlogCardProps {
  post: BlogPostSummary;
  clickedSlug: string | null;
  setClickedSlug: (slug: string | null) => void;
}

export interface BlogListProps {
  posts: BlogPostSummary[];
}

export type BlogCategoryFilter =
  | "All"
  | "Maintenance"
  | "Hydraulics"
  | "Technology"
  | "Troubleshooting"
  | "Heavy Machinery"
  | "Company News";
```

## F. Frontend & Backend Implementation

- **Listing route (RSC):** `src/app/blog/page.tsx` (`unstable_instant = false`, `Blog` JSON-LD, `<Suspense>` wrapper).
- **Detail route (RSC):** `src/app/blog/[slug]/page.tsx` (`unstable_instant = false`, `generateStaticParams`, `generateMetadata`, `buildArticleSchema`).
- **List client:** `src/components/blog/BlogList.tsx` (`BlogList` wraps `BlogListContent` in `<Suspense>`).
- **Card client:** `src/components/blog/BlogCard.tsx`.
- **Progress bar:** `src/components/ui/ScrollProgressBar.tsx` (passive scroll listener).
- **Server Actions / API routes:** None.

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. Uses `getBlogPosts`, `getBlogPostBySlug`, `getRelatedBlogPosts`, and `getBlogDetailPageData` in `src/lib/db.ts`.

## H. Edge Cases, Guardrails & Verification

- **Do NOT** pass full `BlogPost` objects (with `content`) to `BlogList` — always project to `BlogPostSummary`.
- **Do NOT** replace `preload` with deprecated `priority` on the featured guide `SafeImage` in `BlogList`, and do **NOT** combine `preload` with `loading="lazy"`.
- **Do NOT** widen `unstable_instant = false` to `: boolean`.
- **Do NOT** apply `view-transition-name` unconditionally to every `BlogCard` — keep it gated by `clickedSlug === post.slug`.
- **Do NOT** add CSS `transform` transitions on Framer Motion `whileHover` card containers (parity with homepage `BlogSection.tsx`, which uses `whileHover={{ y: -6 }}` and `transition-[box-shadow,background-color,border-color]`).
- **Do NOT** remove the `totalHeight > 0` check in `ScrollProgressBar` (prevents `NaN%`/`Infinity%` on short viewports).
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/app/blog/page.tsx` | Blog listing RSC, metadata, `Blog` JSON-LD |
| `src/app/blog/[slug]/page.tsx` | Blog article RSC, `generateStaticParams`, `generateMetadata`, `buildArticleSchema` |
| `src/components/blog/BlogList.tsx` | URL-synced category filter, debounced search, featured bento hero, scroll fades |
| `src/components/blog/BlogCard.tsx` | Animated article card, `formatDate`, transition-on-demand `<ViewTransition>` |
| `src/components/ui/ScrollProgressBar.tsx` | Fixed reading progress indicator bar under navbar |
| `src/lib/utils.ts` | `formatDate` helper (`en-IN`) |
| `src/lib/db.ts` | `getBlogPosts`, `getBlogPostBySlug`, `getRelatedBlogPosts`, `getBlogDetailPageData` |
| `src/types/blog.ts` | `BlogPost`, `BlogPostSummary`, `BlogCardProps`, `BlogListProps`, `BlogCategoryFilter` |
