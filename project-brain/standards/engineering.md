# Engineering Standards

These rules consolidate the former empty naming, documentation, Next.js, React, performance, and security files. TypeScript requirements remain in [typescript.md](typescript.md); project-specific layouts and data ownership remain in `memory/patterns.md`.

## Next.js and React

- Read the installed `node_modules/next/dist/docs/` guides before changing framework behavior.
- Default routes/layouts to Server Components. Put feature interaction in `src/components/<feature>/`; preserve framework-required client error boundaries and the established Server Actions folder.
- Use Next Image (or SafeImage) with valid sizing and alt text. Preserve lightbox zoom/pan and fallback behavior when changing images.
- Use Next Link for application navigation. Native anchors are valid for external destinations, phone/email links, and resource documents. Never nest links.
- Keep URL-backed search/filter state shareable and usable through browser navigation. Wrap useSearchParams consumers in Suspense where required by the installed version.
- Provide route metadata in a server page/layout. Preserve unknown-slug/not-found behavior.

## Data and performance

- Keep product, blog, company, event, and testimonial records in `src/lib/data.ts`. Reuse cached server helpers where they already own access; do not introduce a database for static content.
- Preserve category identifiers and use matching category labels in the catalog and navigation.
- Use motion `whileHover` for card-container transforms. CSS remains appropriate for decorative image/icon effects and non-transform styling. Use the existing HoverCard boundary for server-rendered cards.
- Avoid CSS transform transitions on the same container motion animates. Keep filter entry/exit animations stable; initial viewport staggering is allowed.
- Treat process-local caches as process-local; do not claim persistence or cross-instance coordination.

## Security and accessibility

- Validate untrusted form/action inputs on the server, preserve HTML escaping, and handle missing configuration/provider failures without exposing secrets.
- Keep credentials in ignored environment files. Do not print them or send test messages to external recipients without authorization.
- Preserve focusable controls, labels, alt text, error feedback, and keyboard behavior when editing interaction.
- Preserve authorization at any existing trust boundary. SQL/authentication checks are not applicable when the application has no database/authentication feature; revisit them if one is introduced.

## Naming, documentation, and verification

- Follow existing domain names and file layout; domain type filenames use kebab-case. Prefer existing abstractions over new dependencies.
- Explain non-obvious reasons/invariants in comments; remove comments that merely repeat a function name. Do not remove useful operational guidance.
- Let Prettier format code using the configured 80-column target; this is not a hard maximum on strings/attributes.
- Run `npm run lint`, `npm run format`, `npm run typecheck`, `npm test`, and `npm run build` after code changes. A failure must be fixed or reported as blocked; never invent a pass.
- Keep one current account of each subject. Remove empty or superseded Markdown after checking references; preserve required protocol files, symlinks, decisions, and task history.
