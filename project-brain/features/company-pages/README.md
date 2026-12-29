---
name: company-pages
description: Corporate and informational pages covering About Us (founders, pillars, vision/mission, values), Quality & Manufacturing (6-stage process, certifications), Events & Exhibitions (alternating timeline from EVENTS), and Careers (culture cards and mailto resume CTA). Use when modifying `/about`, `/quality`, `/events`, or `/careers`.
status: Verified
routes: ["/about", "/quality", "/events", "/careers"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: Company & Brand Pages (`company-pages`)

## Scope & Boundaries

- **Use when**: Modifying `src/app/about/page.tsx`, `src/app/quality/page.tsx`, `src/app/events/layout.tsx`, `src/app/events/page.tsx`, `src/components/events/EventsClient.tsx`, or `src/app/careers/page.tsx`.
- **Do NOT use when**: Modifying legal pages (`legal-policies`), homepage storytelling (`home-landing`), or contact form submission (`contact-inquiry`).

## A. Feature Overview & Page Docs

- **Purpose:** Builds corporate credibility, highlights manufacturing quality control, documents exhibition history, and enables talent applications without external ATS overhead.
- **Users:** B2B partners evaluating supplier legitimacy, OEM auditors, trade-show contacts, and job applicants.
- **Companion Page Docs:** [`about.md`](../../pages/about.md), [`quality.md`](../../pages/quality.md), [`events.md`](../../pages/events.md), [`careers.md`](../../pages/careers.md)

## B. Complete Functionality

1. **About Us (`/about`):**
   - Renders 3 Innovation Pillars (`Sustainable Manufacturing`, `Advanced Automation`, `Efficient Production`).
   - Renders 2 Founder cards (`Mr. J.C. Patel`, `Mr. Alpesh Patel`) with direct `tel:` click-to-call pills.
   - Renders Vision & Mission cards wrapped in `HoverCard` with sticky directives heading.
   - Renders 5 Core Values (`Quality`, `Integrity`, `Innovation`, `Customer Focus`, `Teamwork`) and CTA banner.
   - Dynamic experience text via `getYearsOfExperience()`. Emits `AboutPage` + `Organization` JSON-LD.
2. **Quality & Manufacturing (`/quality`):**
   - Renders 6-stage manufacturing process (`01 Design & Development` → `06 Final Testing`) in `HoverCard` grid.
   - Renders 4 Certification cards (`ISO 9001:2015 Certified`, `Make in India`, `Authorized Distributor`, `Lab Tested`).
   - Emits `WebPage` JSON-LD and CTA linking to `/contact`.
3. **Events & Exhibitions (`/events`):**
   - `EventsLayout` (`src/app/events/layout.tsx`) owns server metadata (`canonical: "/events"`).
   - `EventsPage` (`src/app/events/page.tsx`) emits `ItemPage` + `ItemList` JSON-LD on the server from `EVENTS` (`@/lib/data`) and `COMPANY` (`@/lib/company`), and passes `events={EVENTS}` to `EventsClient` (`EventsClientProps`).
   - `EventsClient` (`src/components/events/EventsClient.tsx`) has no `@/lib/data` import and renders the alternating left/right Framer Motion timeline (`whileInView`, `once: true`) with center year badges, lazy decorative hero bg, and CTA `mailto:` link.
4. **Careers (`/careers`):**
   - Renders 3 Culture Value cards (`Growth Mindset`, `Collaborative Culture`, `Reward Excellence`).
   - Renders HR application box with `mailto:shreejihyd4008@gmail.com?subject=...` CTA button. Emits `WebPage` JSON-LD.

## C. Business Logic & Key Formulas

- **Dynamic Experience Years (`src/app/about/page.tsx`):** Uses `getYearsOfExperience()` (`CURRENT_RUNNING_YEAR - COMPANY.founded`, currently `2026 - 2000 = 26`).
- **Events Alternating Timeline Layout (`EventsClient.tsx`):** `i % 2 === 0 ? "" : "md:flex-row-reverse"` alternates text and image cards across the vertical centerline on `md+` screens.
- **Founder Call Link Sanitization (`src/app/about/page.tsx`):** `` href={`tel:${founder.phone.replace(/\s+/g, "")}`} ``.
- **Events JSON-LD `startDate`:** Constructed as `` `${event.year}-01-01` `` for each entry in `EVENTS`.

## D. End-to-End Execution Flow

```mermaid
flowchart LR
  Data["src/lib/data.ts<br/>COMPANY, EVENTS (10)"] --> About["/about (RSC)<br/>getYearsOfExperience() + AboutPage JSON-LD"]
  Data --> Quality["/quality (RSC)<br/>6 steps + 4 certs + WebPage JSON-LD"]
  Data --> Careers["/careers (RSC)<br/>cultureValues + mailto CTA"]
  EWrap["events/layout.tsx (metadata)<br/>events/page.tsx (RSC)"] --> EC["EventsClient.tsx<br/>Alternating Timeline + ItemPage JSON-LD"]
  Data --> EC
```

## E. Key Types & Interfaces

From `src/types/about.ts`, `src/types/quality.ts`, `src/types/careers.ts`, and `src/types/company-info.ts`:

```typescript
export interface Pillar {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}

export interface ValueItem {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

export interface Founder {
  name: string;
  role: string;
  image: string;
  alt: string;
  focus: string;
  note: string;
  phone: string;
}

export interface StepItem {
  num: string;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}

export interface CertItem {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

export interface CultureValue {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

export interface CompanyEvent {
  type: string;
  name: string;
  year: string;
  location: string;
  image: string;
  description: string;
}
```

## F. Frontend & Backend Implementation

- **RSC pages:** `src/app/about/page.tsx`, `src/app/quality/page.tsx`, `src/app/careers/page.tsx`, `src/app/events/page.tsx`.
- **Route layout:** `src/app/events/layout.tsx` (owns `/events` metadata because `EventsClient` is a client component).
- **Client component:** `src/components/events/EventsClient.tsx` (`"use client"`).
- **Shared primitives:** `BreadcrumbBar`, `HoverCard`.
- **Server Actions / API routes:** None.

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. `EVENTS` (10 items) and `COMPANY` are exported from `src/lib/data.ts`. Inline page constants hold `pillars`, `values`, `founders`, `steps`, `certs`, and `cultureValues`.

## H. Edge Cases, Guardrails & Verification

- **Do NOT** move `metadata` out of `src/app/events/layout.tsx` into `EventsClient.tsx` (client components cannot export Next.js `metadata`).
- **Do NOT** hardcode `"26+"` years of experience on `/about` — keep `getYearsOfExperience()`.
- **Known limitation (pre-existing remnant):** `src/app/careers/page.tsx` line 148 still contains URL-encoded `Teckon%E2%84%A2` (`™`) in the `mailto:` subject query string instead of `®`; intentionally unchanged during docs sync.
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/app/about/page.tsx` | About page RSC, pillars, founders, vision/mission, core values, `AboutPage` JSON-LD |
| `src/app/quality/page.tsx` | Quality page RSC, 6-stage manufacturing steps, certifications, `WebPage` JSON-LD |
| `src/app/events/layout.tsx` | Server metadata owner for `/events` |
| `src/app/events/page.tsx` | Server wrapper emitting `ItemPage` JSON-LD and passing `EVENTS` prop to `EventsClient` |
| `src/components/events/EventsClient.tsx` | Animated exhibition timeline (`events` prop; no `@/lib/data` import) |
| `src/app/careers/page.tsx` | Careers page RSC, culture cards, HR `mailto:` link, `WebPage` JSON-LD |
| `src/types/about.ts` | `Pillar`, `ValueItem`, `Founder` |
| `src/types/quality.ts` | `StepItem`, `CertItem` |
| `src/types/careers.ts` | `CultureValue` |
| `src/types/company-info.ts` | `CompanyEvent`, `EventsClientProps` |
