# Dependencies Memory

Source: extracted from `.agents/` — mirrors real project state.

## Core
| Package | Purpose |
|---------|---------|
| `next` | Next.js 16.2.9 (App Router, RSC, Server Actions) |
| `react` / `react-dom` | UI runtime |
| `typescript` | Type safety |

## Styling
| Package | Purpose |
|---------|---------|
| `tailwindcss` | Utility-first CSS (`tailwind.config.ts`) |
| `postcss` | Tailwind build pipeline |

## Animation
| Package | Purpose |
|---------|---------|
| `framer-motion` | All animations — cards, filters, preloader, lightbox |

## UI Components
| Package | Purpose |
|---------|---------|
| `lucide-react` | Icons throughout (Boxes, Cpu, Wrench, Phone, Info, etc.) |
| `swiper` | Homepage ProductsCarousel (9 categories, 4 slides desktop) |

## Utilities
| Package | Purpose |
|---------|---------|
| `use-debounce` | `useDebouncedCallback` for search inputs in ProductsClient + BlogList |

## Dev Tooling
| Package | Purpose |
|---------|---------|
| `eslint` + `eslint-config-next` | Linting (`core-web-vitals` + `typescript` + `@typescript-eslint/no-explicit-any` & `no-unused-vars`) |
| `prettier` | Formatting (semi, trailingComma: es5, tabWidth: 2, printWidth: 80) |
| `husky` | Pre-commit hook (`.husky/pre-commit`): currently runs `npm run lint` and `npm run format` |

## Scripts & Quality Checks (`package.json`, `knip.json`, `scripts/`)

- `npm run dev`: `rm -rf .next && next dev`
- `npm run lint`: `eslint --max-warnings=0` *(PASS — `eslint.config.mjs` ignores vendored `.github/modernize/**`)*
- `npm run format`: `prettier --write "src/**/*.{ts,tsx}"` *(no `"format:check"` script is currently defined in `package.json`)*
- `npm run typecheck`: `next typegen && tsc --noEmit --noUnusedLocals --noUnusedParameters`
- `npm test`: `node --test scripts/*.test.mjs` — runs `scripts/quality-gates.test.mjs` (**known drift as of 2026-12-29: 1 passed, 5 failed** because `eslint.config.mjs` currently does not define `@typescript-eslint/typedef`, `@typescript-eslint/explicit-function-return-type`, `src/types/` placement, `@/` alias, or error-level `@next/next/no-img-element` matching the test assertions)
- `knip.json`: dead-code config ignoring `sharp` dependency (`"$schema": "https://unpkg.com/knip@5/schema.json"`).
- `.husky/pre-commit`: currently executes `npm run lint` followed by `npm run format` (mutating source files); does not run `format:check`, `typecheck`, or `test`. Never bypass hooks (`--no-verify`).
- `resend` sends inquiry mail; `zod` validates server input; phone validation uses `libphonenumber-js/min` (plus `react-phone-number-input/locale/en` for country labels).
- No dependency was added for compliance enforcement; existing ESLint/TypeScript packages are reused.

## Font
- `Outfit` (Google Fonts via Next.js font optimization in `layout.tsx`)
