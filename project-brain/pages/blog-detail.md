# Blog Detail Page (`/blog/[slug]`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/blog/[slug]/page.tsx` (async Server Component, `export const unstable_instant = false`, `generateStaticParams` over 15 slugs, `generateMetadata`, `BlogPosting` JSON-LD, calls `notFound()` on unknown slug).
- **URL Params:** Dynamic segment `[slug]`.
- **Implemented Capabilities:**
  - Full editorial article wrapped in `<ViewTransition name={"blog-detail-${slug}"}>`.
  - Fixed top reading progress bar (`ScrollProgressBar`) positioned under the 64px navbar (`top-16`).
  - Formatted publish date (`formatDate`, `en-IN`), author attribution, sticky sidebar with quick contact CTAs, and up to 2 related articles.

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>BLOG_POSTS (15), COMPANY"] --> DB["src/lib/db.ts<br/>getBlogDetailPageData(slug)"]
  DB --> Page["src/app/blog/[slug]/page.tsx"]
  Page -->|undefined| NF["notFound()"]
  Page --> Schema["buildArticleSchema(slug, post)"]
  Page --> Date["formatDate(post.date)"]
  Page --> Bar["ScrollProgressBar.tsx<br/>scrollY / (scrollHeight - innerHeight)"]
  Page --> Rel["Related Articles (max 2)"]
```

## 3. Function-by-Function Deep Walkthroughs

### A. `ScrollProgressBar` — `src/components/ui/ScrollProgressBar.tsx`

- **Source & Signature:** `export default function ScrollProgressBar(): React.JSX.Element`
- **Formula:**
  - `totalHeight = document.documentElement.scrollHeight - window.innerHeight`
  - If `totalHeight > 0`: `progress = (window.scrollY / totalHeight) * 100`.
- **Listener:** Passive `scroll` listener + initial mount call (`handleScroll()`), cleaned up on unmount.
- **UI Mapping:** Rendered as `style={{ width: "${progress}%" }}` on a `3.5px` yellow bar at `fixed top-16 left-0 z-[45]`.

### B. `formatDate` — `src/lib/utils.ts`

- **Source & Signature:** `export function formatDate(dateStr: string): string`
- **Logic:** Returns `""` if falsy; returns `dateStr` if `isNaN(new Date(dateStr).getTime())`; otherwise formats via `new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(date)`.

### C. `buildArticleSchema` — `src/app/blog/[slug]/page.tsx`

- **Source & Signature:** `function buildArticleSchema(slug: string, post: BlogPost): Record<string, unknown>`
- **Logic:** Emits `schema.org/BlogPosting` with `headline`, `description`, `datePublished`, `dateModified`, `image`, `url`, `mainEntityOfPage`, `author`, `publisher` (`COMPANY.brandFull` + logo), and `about`.

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| Reading Progress Bar | `ScrollProgressBar.tsx` | `progress` (`0–100%`) | `handleScroll` | `window.scrollY` / doc height |
| Article Title / Body / Hero | `blog/[slug]/page.tsx` | `post.*` | `getBlogDetailPageData` | `BLOG_POSTS` (`src/lib/data.ts`) |
| Published Date | `blog/[slug]/page.tsx` | formatted string | `formatDate` | `post.date` |
| Related Articles (max 2) | `blog/[slug]/page.tsx` | `related` | `getRelatedBlogPosts` | `BLOG_POSTS` |
| `BlogPosting` JSON-LD | `blog/[slug]/page.tsx` | `articleSchema` | `buildArticleSchema` | `post.*` + `COMPANY` |

## 5. State, URL Sync, Caching & MV Hooks

- **Static Params:** `generateStaticParams` pre-builds all 15 post slugs.
- **Caching:** `getBlogPostBySlug`, `getBlogPosts`, `getRelatedBlogPosts`, `getBlogDetailPageData` in `src/lib/db.ts`.
- **Materialized Views:** None.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** remove the `totalHeight > 0` check in `ScrollProgressBar.tsx`.
- Do **NOT** widen `export const unstable_instant = false` to `: boolean`.
- Do **NOT** drop `notFound()` handling for missing slugs.

## 7. Extension Playbook & Source References

**Adding a new blog article:**
1. Add WebP image (`1024x512`, 2:1 ratio) under `public/images/blog/`.
2. Append the `BlogPost` object to `BLOG_POSTS` in `src/lib/data.ts` (ISO `YYYY-MM-DD` `date`).
3. Sitemap, `generateStaticParams`, and `/blog` filters update automatically.
4. Verify with `npm run lint && npm run typecheck && npm test && npm run build`.

| File | Responsibility |
| --- | --- |
| `src/app/blog/[slug]/page.tsx` | Article RSC, `generateStaticParams`, `generateMetadata`, `buildArticleSchema` |
| `src/components/ui/ScrollProgressBar.tsx` | Reading progress bar |
| `src/lib/utils.ts` | `formatDate` |
| `src/lib/db.ts` | `getBlogDetailPageData`, `getBlogPostBySlug`, `getRelatedBlogPosts` |
