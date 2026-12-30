---
name: contact-inquiry
description: Contact page with React Hook Form inquiry submission, deterministic country calling-code picker, libphonenumber-js/min validation, live IST business hours checker with Sunday-night shift crossover, lazy-loaded Google Maps iframe, and Zod-validated sendInquiryAction Server Action sending escaped HTML email via Resend. Use when modifying `/contact`, phone validation, business hours, or email delivery.
status: Verified
routes: ["/contact"]
apis: []
tables: []
mvs: []
last_verified: "2026-12-29"
---

# Feature: Contact & Inquiry Submission (`contact-inquiry`)

## Scope & Boundaries

- **Use when**: Modifying `src/app/contact/page.tsx`, `ContactClient.tsx`, `src/app/actions/contact.ts`, `src/utils/countryCodes.ts`, phone validation rules, IST business hours, or Resend email HTML template.
- **Do NOT use when**: Modifying the product-detail WhatsApp bulk RFQ panel (`product-detail`) or floating WhatsApp/Call rail (`layout-navigation`).

## A. Feature Overview & Page Docs

- **Purpose:** Primary B2B lead-capture flow combining direct contact cards (Address, Email, Sales Phone, Alpesh Patel WhatsApp, J.C. Patel WhatsApp), a validated email inquiry form backed by a Server Action (`sendInquiryAction`), an embedded Google Maps view of Rajkot HQ, and a live IST open/closed status panel.
- **Users:** Wholesale buyers, fleet managers, and international importers requesting quotes or technical help.
- **Companion Page Doc:** [`project-brain/pages/contact.md`](../../pages/contact.md)

## B. Complete Functionality

1. **Direct Contact Cards:** 5 quick-action cards linking to Google Maps (`COMPANY.address.mapsUrl`), `mailto:shreejihyd4008@gmail.com`, `tel:+916351879842`, and WhatsApp links for Alpesh Patel (`919426915578`) and J.C. Patel (`919426202945`).
2. **Client Inquiry Form (`ContactClient`):** Uses `react-hook-form` with inline error alerts (`role="alert"`, `aria-invalid`, `aria-describedby`), digit-only `onInput` clamping per country, default country `IN` (`+91`), subject dropdown, and 5-second success banner reset.
3. **Deterministic Country Picker & Phone Validation (`countryCodes.ts`):** Uses static `react-phone-number-input/locale/en` dictionary sorted with `"en"` locale to prevent SSR/client hydration mismatches across OS ICU/CLDR builds. Highlights 8 `POPULAR_ISO_CODES`: `["IN", "AE", "SA", "US", "GB", "CN", "NP", "BD"]`.
4. **Live IST Business Hours Panel:** Computes India Standard Time (UTC+5:30), highlights the current day (`(Today)`), polls every `30,000 ms`, displays `Open Now` / `Closed Now`, and shows a Gujarat public holiday notice.
5. **Server Action Email Delivery (`sendInquiryAction`):**
   - Validates raw payload with `ContactSchema` (Zod).
   - Reads `RESEND_API_KEY`, `RESEND_FROM_EMAIL` (fallback: `"Teckon Inquiries <onboarding@resend.dev>"`), and `RESEND_TO_EMAIL` (fallback: `"dishenmakwana.dm@gmail.com"`).
   - Escapes every user-supplied field with `escapeHtml` before injecting into the HTML email template.
   - Returns structured error codes: `VALIDATION_ERROR`, `CONFIGURATION_ERROR`, `DELIVERY_ERROR`, `SYSTEM_ERROR`.
6. **Structured Data:** `ContactPage` + `LocalBusiness` JSON-LD emitted by `src/app/contact/page.tsx`.

## C. Business Logic & Key Formulas

### 1. IST Time & Open/Closed Crossover (`ContactClient.tsx`)

- `getISTTime()`:
  - `utc = now.getTime() + now.getTimezoneOffset() * 60000`
  - `ist = new Date(utc + 5.5 * 3600000)`
- `checkIfOpen(date)`:
  - `currentMin = date.getHours() * 60 + date.getMinutes()`
  - **Monday early-morning crossover (Sunday late shift 9:30 am – 12:30 am):** if `day === 1 && currentMin < 30` → `true`.
  - **Sunday (`day === 0`):** `currentMin >= 570` (09:30 onward, continues past midnight into Monday 00:30).
  - **Thursday (`day === 4`):** `currentMin >= 540 && currentMin <= 1170` (09:00 – 19:30).
  - **Mon/Tue/Wed/Fri/Sat:** `currentMin >= 570 && currentMin <= 1170` (09:30 – 19:30).

### 2. Max Phone Length & Validation Precedence (`src/utils/countryCodes.ts`)

- `getMaxPhoneLengthForCountry(iso)`:
  1. If `iso === "IN"` or `!iso` → return `10`.
  2. Try `getExampleNumber(iso, mobileExamples)?.nationalNumber.length`.
  3. Otherwise loop `len = 1..15` with `"9".repeat(len)` calling `validatePhoneNumberLength`; on `"TOO_LONG"` return `Math.min(len - 1, 12)`.
  4. Fallback return `10`.
- `validatePhoneInput(phone, iso)`:
  1. Strip non-digits (`phone.replace(/[^0-9]/g, "")`). Empty → error.
  2. `iso === "IN" && digits.length !== 10` → `"Phone number must be exactly 10 digits"`.
  3. `digits.length > maxLen` → `"Phone number cannot exceed ${maxLen} digits"`.
  4. Check `validatePhoneNumberLength(digits, iso)` for `TOO_SHORT`, `TOO_LONG`, `INVALID_COUNTRY`, `NOT_A_NUMBER`.
  5. Combine `` `${callingCode}${digits}` ``; require `isPossiblePhoneNumber(fullNumber) || isValidPhoneNumber(fullNumber)`.

### 3. Server Validation & Escaping (`src/app/actions/contact.ts`)

- `ContactSchema` bounds: `fullName` (`1–100`), `email` (valid email, `max 254`), `phone` (`max 30`), `city` (`max 100`), `country` (`max 100`), `subject` (`max 200`), `message` (`max 2000`).
- `escapeHtml`: escapes `&`, `<`, `>`, `"`, `'` to HTML entities.
- WhatsApp quick-reply link inside email strips non-digits from `data.phone`.

## D. End-to-End Execution Flow

```mermaid
sequenceDiagram
  participant U as User Browser
  participant CC as ContactClient.tsx
  participant V as countryCodes.ts
  participant SA as sendInquiryAction (contact.ts)
  participant R as Resend API

  U->>CC: Fill form + pick country ISO
  CC->>V: getMaxPhoneLengthForCountry / validatePhoneInput
  V-->>CC: true or error message
  U->>CC: Submit form
  CC->>CC: Combine phone = countryCode + " " + phone
  CC->>SA: sendInquiryAction(combinedData)
  SA->>SA: ContactSchema.safeParse(rawData)
  alt Invalid payload
    SA-->>CC: { success: false, error: "VALIDATION_ERROR" }
  else Missing RESEND_API_KEY
    SA-->>CC: { success: false, error: "CONFIGURATION_ERROR" }
  else Valid + configured
    SA->>SA: escapeHtml() all user fields
    SA->>R: resend.emails.send(...)
    R-->>SA: { data, error }
    SA-->>CC: { success: true, id } or DELIVERY_ERROR / SYSTEM_ERROR
  end
  CC-->>U: Green confirmation banner or friendly fallback error
```

## E. Key Types & Interfaces

From `src/types/contact.ts` and `src/types/form-submission.ts`:

```typescript
export interface FormData {
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  city: string;
  country: string;
  subject: string;
  message: string;
}

export interface BusinessHourDay {
  name: string;
  hours: string;
  index: number;
}

export interface CountryCallingCodeInfo {
  iso: Country;
  name: string;
  code: string;
  label: string;
}

export interface CountryList {
  popularCountries: CountryCallingCodeInfo[];
  allCountries: CountryCallingCodeInfo[];
}

export interface ContactLink {
  icon: LucideIcon;
  title: string;
  content: string;
  href: string;
}

type InquiryActionErrorType =
  | "VALIDATION_ERROR"
  | "CONFIGURATION_ERROR"
  | "DELIVERY_ERROR"
  | "SYSTEM_ERROR";

export interface SendInquiryActionResponse {
  success: boolean;
  error?: InquiryActionErrorType;
  id?: string;
}

export interface ContactInquiryData {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  subject: string;
  message: string;
}
```

## F. Frontend & Backend Implementation

- **Route wrapper (RSC):** `src/app/contact/page.tsx` (`dynamic(..., { ssr: true })` loading `ContactClient`, `ContactPage` JSON-LD).
- **Client UI:** `src/components/contact/ContactClient.tsx` (`"use client"`, imports `COMPANY` from `@/lib/company`, lazy-loads Google Maps `<iframe>` and decorative hero background).
- **Server Action:** `src/app/actions/contact.ts` (`"use server"`, `sendInquiryAction`).
- **Phone helper:** `src/utils/countryCodes.ts` (uses `libphonenumber-js/min` + `mobileExamples` — verified 0/39 diffs vs root/max metadata across 12 countries; imports centralized `CountryCallingCodeInfo` and `CountryList` types from `src/types/contact.ts`).
- **Environment variables:** `RESEND_API_KEY` (required), `RESEND_FROM_EMAIL` (optional), `RESEND_TO_EMAIL` (optional).
- **External integrations:** Resend email API, Google Maps iframe embed, WhatsApp deep links.

## G. Database Structure & Materialized Views

- **Tables / MVs:** None. Inquiries are emailed directly via Resend; no database persistence exists.

## H. Edge Cases, Guardrails & Verification

- **Do NOT** reintroduce `Intl.DisplayNames` in `countryCodes.ts` — it caused SSR hydration mismatches (`Falkland Islands` vs `Falkland Islands (Islas Malvinas)`).
- **Do NOT** bypass `escapeHtml()` for any field interpolated into the Resend HTML body.
- **Do NOT** initialize `currentTime` directly with `new Date()` during SSR — keep it `null` until client `useEffect` sets `getISTTime()` to avoid hydration mismatches.
- **Do NOT** expose raw `error` details, stack traces, or `RESEND_API_KEY` values to the client; map backend errors to generic friendly copy.
- **Known limitation (pre-existing remnant):** `src/app/actions/contact.ts` line 255 still renders `TECKON&#x2122;` (`™`) in the email footer HTML instead of `®`; intentionally unchanged during docs sync.
- **Note on live email testing:** Never send test emails to external recipients without user authorization.
- **Verification commands:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## I. Source Code References

| File | Responsibility |
| --- | --- |
| `src/app/contact/page.tsx` | Contact RSC wrapper, metadata, `ContactPage` JSON-LD |
| `src/components/contact/ContactClient.tsx` | Contact cards, `react-hook-form` inquiry UI, Google Maps embed, IST live business hours |
| `src/app/actions/contact.ts` | `ContactSchema` Zod validation, `escapeHtml`, `sendInquiryAction` Resend integration |
| `src/utils/countryCodes.ts` | `getFormattedCountryList`, `getMaxPhoneLengthForCountry`, `validatePhoneInput` |
| `src/types/contact.ts` | `FormData`, `BusinessHourDay`, `CountryCallingCodeInfo`, `CountryList`, `ContactLink` |
| `src/types/form-submission.ts` | `SendInquiryActionResponse`, `ContactInquiryData` |
