# Contact Page (`/contact`) — Deep Calculation & Lineage Doc

## 1. Route, Entrypoint & Implemented Features

- **Route:** `src/app/contact/page.tsx` (Server Component loading `ContactClient` via `next/dynamic(..., { ssr: true })`, canonical `/contact`, `ContactPage` + `LocalBusiness` JSON-LD).
- **URL Params:** None.
- **Implemented Capabilities:**
  - 5 direct contact action cards (Address/Maps, Email, Sales Phone, Alpesh Patel WhatsApp, J.C. Patel WhatsApp).
  - Inquiry form (`react-hook-form`) with deterministic country calling-code selector (`en` locale), digit-only clamping, `libphonenumber-js/min` validation, and `sendInquiryAction` Server Action backed by Zod + HTML escaping + Resend email API.
  - Lazy-loaded Google Maps iframe for Rajkot HQ.
  - Live IST (`UTC+5:30`) business hours card highlighting `(Today)` and polling open/closed status every `30 s`, plus Gujarat public holiday notice.

## 2. End-to-End Data-to-UI Flow (Mermaid)

```mermaid
sequenceDiagram
  participant U as User
  participant CC as ContactClient.tsx
  participant Util as countryCodes.ts
  participant SA as sendInquiryAction (contact.ts)
  participant R as Resend API

  U->>CC: Select country &amp; enter phone / form fields
  CC->>Util: getMaxPhoneLengthForCountry / validatePhoneInput
  Util-->>CC: maxLen / true or error string
  U->>CC: Submit
  CC->>SA: sendInquiryAction({ ...data, phone: countryCode + " " + phone })
  SA->>SA: ContactSchema.safeParse + RESEND_API_KEY check
  SA->>SA: escapeHtml() on all fields
  SA->>R: resend.emails.send(...)
  R-->>SA: { data, error }
  SA-->>CC: SendInquiryActionResponse
  CC-->>U: Success toast (5s reset) or generic error banner
```

## 3. Function-by-Function Deep Walkthroughs

### A. `getFormattedCountryList`, `getMaxPhoneLengthForCountry`, `validatePhoneInput` — `src/utils/countryCodes.ts`

- **Source & Signatures:**
  - `export const getFormattedCountryList = (): CountryList`
  - `export const getMaxPhoneLengthForCountry = (iso: Country): number`
  - `export const validatePhoneInput = (phone: string, iso: Country): string | true`
- **Country List Logic:** Uses `getCountries()` + `getCountryCallingCode()` + static `react-phone-number-input/locale/en` labels sorted by `a.name.localeCompare(b.name, "en")` (deterministic across server/client). `POPULAR_ISO_CODES = ["IN", "AE", "SA", "US", "GB", "CN", "NP", "BD"]`.
- **Max Length Precedence:** `iso === "IN"` or falsy → `10`; else `getExampleNumber(iso, mobileExamples)?.nationalNumber.length`; else probe `"9".repeat(len)` for `len = 1..15` until `"TOO_LONG"` (capped at `12`); else `10`.
- **Validation Precedence:** Strip non-digits → non-empty check → exact `10` digits if `IN` → `<= maxLen` → `validatePhoneNumberLength` error codes (`TOO_SHORT`, `TOO_LONG`, `INVALID_COUNTRY`, `NOT_A_NUMBER`) → `isPossiblePhoneNumber(full) || isValidPhoneNumber(full)`.

### B. `getISTTime` & `checkIfOpen` — `src/components/contact/ContactClient.tsx`

- **Source:** `src/components/contact/ContactClient.tsx`
- **Formulas:**
  - `getISTTime()`: `new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 5.5 * 3600000)`.
  - `currentMin = date.getHours() * 60 + date.getMinutes()`.
  - Monday `< 00:30` (`day === 1 && currentMin < 30`) → `true` (Sunday's late shift crossover).
  - Sunday (`day === 0`) → `currentMin >= 570` (`9:30 am`).
  - Thursday (`day === 4`) → `currentMin >= 540 && currentMin <= 1170` (`9:00 am – 7:30 pm`).
  - Mon/Tue/Wed/Fri/Sat → `currentMin >= 570 && currentMin <= 1170` (`9:30 am – 7:30 pm`).

### C. `sendInquiryAction` & `escapeHtml` — `src/app/actions/contact.ts`

- **Source & Signature:** `export async function sendInquiryAction(rawData: unknown): Promise<SendInquiryActionResponse>`
- **Input Schema (`ContactSchema`):** `fullName` (1–100), `email` (email, ≤254), `phone` (≤30), `city` (≤100), `country` (≤100), `subject` (≤200), `message` (≤2000).
- **Precedence:** Zod parse (`VALIDATION_ERROR`) → `process.env.RESEND_API_KEY` check (`CONFIGURATION_ERROR`) → `escapeHtml` on every field → `resend.emails.send` (`DELIVERY_ERROR` on API error, `SYSTEM_ERROR` on exception) → `{ success: true, id }`.

## 4. UI-to-Code Lineage Matrix

| Visible UI Element | Component | Field / State | Function | Raw Source |
| --- | --- | --- | --- | --- |
| 5 Contact Cards | `ContactClient.tsx` | `card.*` | Inline map | `COMPANY.address.mapsUrl` + hardcoded links |
| Country Code Dropdown | `ContactClient.tsx` | `selectedIso` | `getFormattedCountryList` | `react-phone-number-input/locale/en` |
| Phone Input + Error | `ContactClient.tsx` | `phone`, `errors.phone` | `getMaxPhoneLengthForCountry`, `validatePhoneInput` | `libphonenumber-js/min` |
| Inquiry Submit | `ContactClient.tsx` | `submitted`, `submitError` | `onSubmit` → `sendInquiryAction` | `src/app/actions/contact.ts` → Resend |
| Google Maps Embed | `ContactClient.tsx` | `<iframe>` `src` | Static | Google Maps embed URL |
| Open/Closed Status Pill | `ContactClient.tsx` | `currentTime`, `isOpen` | `getISTTime`, `checkIfOpen` | Client clock polled every `30 s` |
| Weekly Hours Rows | `ContactClient.tsx` | `currentDayIndex` | `DAYS_OF_WEEK.map` | Module constant `DAYS_OF_WEEK` |

## 5. State, URL Sync, Caching & MV Hooks

- **URL Sync:** None.
- **Local State:** `submitted`, `submitError`, `currentTime` (`null` on SSR, set in `useEffect`), `selectedIso` (`"IN"`), plus `react-hook-form` internal state.
- **Caching / MVs:** None.

## 6. Business Logic Guardrails (What NOT to Do)

- Do **NOT** switch `countryCodes.ts` back to `Intl.DisplayNames` (causes SSR hydration mismatches).
- Do **NOT** initialize `currentTime` synchronously to `new Date()` during SSR.
- Do **NOT** interpolate raw user inputs into the Resend HTML body without `escapeHtml`.
- Do **NOT** display raw server exceptions or env var names in client error banners.
- Do **NOT** send live test emails to real recipients without explicit user authorization.

## 7. Extension Playbook & Source References

**Adding a new inquiry form field:**
1. Add the field to `FormData` (`src/types/contact.ts`) and `ContactInquiryData` (`src/types/form-submission.ts`).
2. Add it to `defaultValues` and the JSX form in `src/components/contact/ContactClient.tsx`.
3. Add validation rule to `ContactSchema`, escape with `escapeHtml`, and render inside the email HTML template in `src/app/actions/contact.ts`.
4. Verify with `npm run lint && npm run typecheck && npm test && npm run build`.

| File | Responsibility |
| --- | --- |
| `src/app/contact/page.tsx` | Contact RSC, metadata, `ContactPage` JSON-LD |
| `src/components/contact/ContactClient.tsx` | Contact cards, form, map embed, IST live hours |
| `src/app/actions/contact.ts` | Server Action: Zod validation, `escapeHtml`, Resend delivery |
| `src/utils/countryCodes.ts` | Deterministic country list and phone validation helpers |
