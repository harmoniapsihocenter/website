# Booking requests, emails and reception dashboard — design

Date: 2026-11-25 · Status: approved · implemented · Source brief: `docs/registration_form.md`

## Intent

Most visitors open the site on a phone. Today the booking form (`/programare`) shows a fake calendar
(`components/programare/booking-flow.tsx`, mock `isFree` hash) and does not send or store anything.
The contact form (`components/contact-form.tsx`) does not send anything either.

After this change, a visitor sends a **booking request**: what they need, in which language, with whom,
where, and how urgent it is. The clinic then calls them back. The visitor gets a confirmation email,
reception gets an email with all the data, and every request is stored in the admin. In the admin,
reception sees the open requests and a few numbers, and changes a request's status with one click.

## Goals

1. New booking flow, mobile-first, in this order:
   1. **Service**
   2. **Language** of the consultation (ro / en / hu). The visitor picks it; the page's language is highlighted, not preselected.
   3. **Specialist.** Only specialists who offer the service **and** speak the language, plus
      "Any specialist" (no specialist is assigned).
   4. **Location.** Shown only when the chosen specialist (or, with "any", the possible specialists)
      works at more than one location. Online is an extra option when the service is online.
      One option → the step is skipped and the value is set automatically.
   5. **Urgency**: "Urgent" or "Flexible / no rush". This replaces the date and time picker.
   6. **Contact details**: name, phone, email, notes, consent.
   - From a specialist page (`?specialist=`): the specialist is already selected and the flow starts
     with the service, filtered to that specialist's services. Language and location are filtered to
     that specialist too. (The current `?serviciu=` / `?specialist=` handling stays.)
2. Submit → Server Action → validate → store in Payload → send two emails:
   - to the visitor: "We received your request, the clinic will call you", in the page's language;
   - to reception: all data, in Romanian, with a link to the request in the admin.
3. Contact form → Server Action → two emails (visitor confirmation + reception). Not stored.
4. **Emails are not delivered for now.** They go through nodemailer with a transport that only
   writes the full message to the server log. Switching to Resend later must change only the email
   adapter config, not the code that sends.
5. Admin: new `booking-requests` collection and a reception dashboard (stats + open requests +
   one-click status change).
6. All UI and email text in `messages/{ro,en,hu}.json`; `npm run check:i18n` passes.

## Non-goals

- Real calendar, time slots or availability. Reception calls and agrees the time by phone.
- Real email delivery (Resend, domain, SPF/DKIM) — a later step.
- Storing contact-form messages.
- SMS, reminders, a visitor account, or the visitor editing or cancelling a request.

## Decisions (from the review round)

- **Preview only until Resend is set up.** This work does not go to production with the log transport;
  production launch comes together with real delivery. So storing only booking requests (not contact
  messages) is acceptable.
- **One reception.** All reception emails go to `site.email`. No per-location routing.
- **No roles.** Every logged-in admin user sees booking requests and the dashboard.
- **Urgency has no extra text.** Two options with a one-line subtitle each, no crisis notice, no callback promise.
- *Claude's call:* CES / CAS stay as they are, but the option list (`flowData` in `page.tsx`) moves to a
  shared server module (`lib/booking.ts`) so the page and the Server Action use the same service → team
  mapping for validation.
- *Claude's call:* the log transport prints the full message (to, subject, text) only when
  `NODE_ENV !== "production"`; in production it prints only to, subject and the request id, because
  Vercel logs are outside the admin login.
- *Claude's call:* no retention / auto-delete job now. Add it with the privacy policy review before launch.

## Anti-goals (a failure even if it works)

- A form that is long or confusing on a 375px phone. Every step is one tap, except contact details.
- Health data leaking: requests are readable only by logged-in admin users; nothing is public.
- A lost request: if an email fails, the request is still stored and the visitor still sees success.
- Reception needs more than two clicks to see a new request and mark it.

## Constraints

- Next 16.4 App Router, React 19.3, next-intl, Payload 3.94 on Neon Postgres (see `CLAUDE.md`).
- Payload CLI needs `--disable-transpile`; new collection → migration + `npm run generate:types`.
- Content loaders stay in `lib/content.ts`; the booking page keeps using `getServices`, `getTeam`,
  `getLocations`. `Team.languages` (`ro|en|hu`, hasMany) and `Team.locations` already exist.
- Form controls: `components/form.tsx` (`Field`, `TextArea`, `Consent`, `SubmitButton`),
  success screen `components/thank-you.tsx`. Reuse them.
- Shape lock and palette from `CLAUDE.md` (tiles `rounded-2xl`, olive / lime tokens, `shadow-soft`).

## Approaches

### Sending email

| | Approach | Trade-off |
|---|---|---|
| **A (picked)** | Payload email adapter `@payloadcms/email-nodemailer` with a log-only nodemailer transport; send with `payload.sendEmail()`. | Later Resend = swap to `@payloadcms/email-resend` in `payload.config.ts`, one place. Payload's own emails (password reset) use the same path. |
| B | Own `lib/mail.ts` with nodemailer directly. | Works, but the Resend switch rewrites this file, and Payload stays without an adapter. |
| C | Payload with no adapter (it logs to console). | No nodemailer, which the user asked for. |

### Reception dashboard

| | Approach | Trade-off |
|---|---|---|
| **A (picked)** | Custom component on the Payload admin dashboard (`admin.components.beforeDashboard`): stat tiles + the open requests with status buttons. The normal collection list and edit view stay for search and history. | Reception opens `/admin` and sees everything at once. One custom component. |
| B | Only the collection list view with a status column and filters. | No code, but no stats and status change needs open → edit → save. |
| C | A separate page outside the admin. | Own auth and UI to build. Too much. |

## Design

### Data: `payload/collections/booking-requests.ts`

Group "Programări", nav icon `inbox`. `useAsTitle: "name"`. Default columns: name, phone, service,
urgency, status, createdAt. Default sort `-createdAt`.

| Field | Type | Notes |
|---|---|---|
| `status` | select, required, default `new`, indexed | `new` (Nou), `contacted` (Contactat), `scheduled` (Programat), `closed` (Închis / anulat) |
| `service` | relationship → `services`, optional | null when the choice is CES / CAS |
| `serviceLabel` | text | the label the visitor saw (also covers CES / CAS) |
| `language` | select `ro / en / hu` | consultation language |
| `specialist` | relationship → `team`, optional | null = "any specialist" |
| `location` | relationship → `locations`, optional | null = online or not chosen |
| `online` | checkbox | |
| `urgency` | select `urgent / flexible` | |
| `name`, `phone`, `email` | text / text / email | all required |
| `notes` | textarea | |
| `locale` | select `ro / en / hu` | page language at submit, for the confirmation email |
| `internalNote` | textarea | reception only |

No localized fields. Access: `create`, `read`, `update`, `delete` → logged-in user only. The Server
Action writes with the Local API (`overrideAccess: true`). No `revalidate` hook (no public page reads it).

### Booking flow (client)

Rewrite `components/programare/booking-flow.tsx` on the same pattern (accordion of steps, summary rows
with "Modifică", view transitions, focus moves to the open step, progress dots). Remove `TimePicker`,
the mock availability and the `date/time/assigned` state.

- `Person` gets `languages: string[]`; `flowData` in `app/[locale]/programare/page.tsx` passes it.
- Language step: only the languages the service's specialists (or the chosen specialist) offer. The page's
  language comes first, marked "language of this site", but is never preselected (changed 2026-11-27 at the
  user's request). Set automatically only when one language is possible.
- Specialist step: filtered by service + language. "Any" stays first.
- Location step: options = locations of the chosen specialist, or the union over the possible
  specialists for "any"; plus "Online" when the service is online. Auto-set and hidden when only one.
- Urgency step: two large tiles with a one-line subtitle each.
- Details form: name, phone, email (all required), notes, consent, hidden honeypot field.
  `useActionState` with the Server Action. The form sends the chosen values as hidden inputs.
  Pending → `SubmitButton` disabled. Field errors shown under the fields (from the action result).
- Success → the existing `ThankYou` dialog with the summary (service, language, specialist, location, urgency).

### Server Actions: `app/[locale]/programare/actions.ts`, `app/[locale]/contact/actions.ts`

1. Honeypot filled → return success, do nothing.
2. Validate on the server (plain checks, no new dependency): required fields, email format, phone has
   ≥ 8 digits, consent on, length limits; `service`, `specialist`, `location` must exist and match
   (specialist offers the service, works at the location).
3. Booking: `payload.create({ collection: "booking-requests", … })`.
4. Send both emails with `Promise.allSettled`; log failures. Never fail the request because of email.
5. Return `{ ok: true }` or `{ ok: false, errors }`.

### Emails: `lib/email.ts`

- One module with four functions: `bookingConfirmation`, `bookingReception`, `contactConfirmation`,
  `contactReception`. Each returns `{ to, subject, html, text }`; the actions call `payload.sendEmail()`.
- Text from a new `Emails` namespace in `messages/*.json` (`getTranslations({ locale, namespace: "Emails" })`).
  Reception emails always in Romanian.
- Simple inline-styled HTML (logo text, olive heading, data table) + plain-text version.
- Reception address: `site.email` (Payload global). From: `EMAIL_FROM` env, default
  `Harmonia Psihocenter <no-reply@harmoniapsihocenter.ro>`.
- Admin link in the reception email: `${site.url}/admin/collections/booking-requests/<id>`.

### Email adapter: `payload.config.ts`

```ts
email: nodemailerAdapter({
  defaultFromAddress: "no-reply@harmoniapsihocenter.ro",
  defaultFromName: "Harmonia Psihocenter",
  transport: logTransport, // nodemailer jsonTransport; the sent message JSON is written to the server log
}),
```

`logTransport` wraps `nodemailer.createTransport({ jsonTransport: true })` so each sent message (to,
subject, text) is printed with `payload.logger.info` / `console.info`. It runs the same on Vercel
(Vercel function logs). Later: replace with `resendAdapter({ apiKey: process.env.RESEND_API_KEY, … })`.

### Reception dashboard: `admin-theme/` is the reusable skin, so the project component goes in `payload/admin/booking-dashboard.tsx`

Registered with `admin.components.beforeDashboard` in `payload.config.ts`. Server Component, reads
with the Local API.

- **Stat tiles:** New (not handled yet), Urgent and new, This week (last 7 days), This month.
- **Small breakdown:** requests per service in the last 30 days (a bar list, CSS only).
- **Open requests list** (`status` = new or contacted, urgent first, then oldest first): name, `tel:` link,
  service, specialist / "any", location, language, urgency badge, age ("acum 2 ore").
  Each row: status buttons (Contactat / Programat / Închis) → small client component that sends
  `PATCH /api/booking-requests/:id` (logged-in cookie) and refreshes with `router.refresh()`.
  Row name → the normal edit view.
- Admin text in Romanian (the admin is used in Romanian; `i18n` fallback is ro).
- Fits on a phone (stacked rows, ≥ 44px buttons), because reception may use a phone too.

### Contact form

`components/contact-form.tsx` → `useActionState` + `app/[locale]/contact/actions.ts`. Same fields,
honeypot, the same validation helpers and the two contact emails. No storage.

## Files

- New: `lib/booking.ts` (shared service options + team mapping), `payload/collections/booking-requests.ts`, `payload/admin/booking-dashboard.tsx` (+ small client
  status buttons), `lib/email.ts`, `app/[locale]/programare/actions.ts`, `app/[locale]/contact/actions.ts`,
  a migration in `migrations/`.
- Changed: `payload.config.ts`, `admin-theme` icon map in config, `components/programare/booking-flow.tsx`,
  `app/[locale]/programare/page.tsx`, `components/contact-form.tsx`, `components/form.tsx` (error text,
  remove the "design only" note), `messages/{ro,en,hu}.json`, `payload-types.ts` (generated).
- Dependencies: `@payloadcms/email-nodemailer` (brings `nodemailer`).

## Verification

- `npm run build`, `npm run lint`, `npm run check:i18n` pass.
- Booking at 375 / 768 / 1280px: every path (service-first, from a specialist page, "any", single
  location auto-skip, online) → success dialog; request visible in the admin; two emails in the server log
  with the right language.
- Server rejects bad input (no consent, bad email, specialist that does not offer the service).
- Contact form → two emails in the log.
- Dashboard: tiles count correctly; a status button changes the status and the row leaves the open list.
- Logged-out `GET /api/booking-requests` → 403.

## Left to the builder

- Exact copy for steps, subtitles and emails (ro written first, en / hu translated).
- Exact styling of the email HTML and the dashboard, inside the brand palette.
- How the honeypot is hidden (visually hidden, `tabIndex={-1}`, `autoComplete="off"`).
