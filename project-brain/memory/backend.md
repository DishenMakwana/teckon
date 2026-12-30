# Backend Memory

Source: extracted from `.agents/` — mirrors real project state.

## Architecture
Static-first Next.js site. No database server, no REST API, no auth backend.
All "backend" = React Server Components + Server Actions.

## Server Components (RSC)
- Default for all `page.tsx` — maximize performance + SEO
- Client Components (`"use client"`) only when interactive state required
- Keep Client Components small and nested

## Server Actions
- Location: `src/app/actions/`
- Used for form submissions (e.g. contact/inquiry form)
- `sendInquiryAction` validates input with Zod, escapes email HTML, and calls Resend.

## No Backend Services
- No database server (data is static in `src/lib/data.ts`)
- No authentication
- No session management
- Resend is the current email delivery integration; no checkout/payment integration exists.

## Future Roadmap (per Terms/Privacy disclosures)
- E-commerce transition planned: checkout data collection, payment gateway
- Current site is catalog-only showcase
