# API Memory

Source: extracted from `.agents/` — mirrors real project state.

## Current State
No application REST API. The inquiry Server Action integrates with the Resend email API.

## Server Actions
- Location: `src/app/actions/`
- Used for: contact/inquiry form submission
- Pattern: Next.js Server Actions (not API routes)

## Internal Data Access
Catalog content originates in `src/lib/data.ts`. Existing server access helpers in `src/lib/db.ts` provide React/process-local caching over that static content.

## External Services
- Resend API (`src/app/actions/contact.ts`): server validation, escaping, missing-key and delivery-error handling.
- Google Maps (embedded iframe on contact page)
- WhatsApp link (prefilled message URL from B2B panel)
- Open Graph / Twitter card metadata (no API, static config in `layout.tsx`)

## Future (per e-commerce roadmap)
- Payment gateway integration planned
- Checkout data collection
- No timeline defined
