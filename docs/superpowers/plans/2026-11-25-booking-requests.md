# Booking requests, emails and reception dashboard — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn `/programare` into a 6-step request flow (service → language → specialist → location → urgency → details) that stores each request in Payload, sends logged-only emails for booking and contact, and gives reception a dashboard in `/admin`.

**Architecture:** One pure, import-free module (`lib/booking.ts`) holds the flow data shape, the filtering rules and the server validation; the client flow and the Server Actions both use it. Emails go through Payload's nodemailer adapter with a custom log-only transport (`payload/email.ts`); templates live in `lib/email.ts` with text from `messages/*.json`. The dashboard is a Server Component in `admin.components.beforeDashboard` with a small client component for status buttons.

**Tech Stack:** Next 16.4 (App Router, Server Actions, `useActionState`), React 19.3, next-intl, Payload 3.94 + Postgres, `@payloadcms/email-nodemailer`, Tailwind v4, Node 24 built-in test runner (`node --test`, native TS type stripping).

**Spec:** `docs/superpowers/specs/2026-11-25-booking-requests-design.md`

## Global Constraints

- Preview only: no real email delivery; production launch waits for Resend.
- Log transport: full message (to, subject, text) only when `NODE_ENV !== "production"`; in production only to, subject and the request id.
- One reception address: `site.email` (Payload global `site`). From: `EMAIL_FROM` env, default `Harmonia Psihocenter <no-reply@harmoniapsihocenter.ro>`.
- No roles: any logged-in admin user reads and updates `booking-requests`; anonymous users get nothing (403).
- Urgency options: `urgent` / `flexible`, one-line subtitle each, no extra notice.
- Statuses: `new` (Nou), `contacted` (Contactat), `scheduled` (Programat), `closed` (Închis / anulat); default `new`.
- An email failure never fails the request: store first, then `Promise.allSettled` the emails, log rejections.
- No new dependencies besides `@payloadcms/email-nodemailer` (it brings `nodemailer`). No validation library.
- All UI and email text in `messages/{ro,en,hu}.json`; reception email and admin dashboard in Romanian.
- Mobile-first, tap targets ≥ 44px, shape lock and palette from `CLAUDE.md`; reuse `components/form.tsx` and `components/thank-you.tsx`.
- Payload CLI always with `--disable-transpile`; migration imports changed to `import { type MigrateUpArgs, type MigrateDownArgs, sql }`.
- Before every commit: `npm run lint`; before the last task closes: `npm run build`, `npm run lint`, `npm run check:i18n`, `npm test`.

## Review Focus

1. **Double tap on submit on a slow phone** → one request, not two. `SubmitButton` is disabled while the action is pending (Task 5, manual check with network throttling).
2. **Stale page** (specialist removed or unlinked in the admin after the page loaded) → server rejects with `invalid` on that field, the UI says "please choose again" on the step, nothing stored (Task 1 test `rejects unknown specialist`).
3. **Phone formats** `+40 744 123 456`, `0744-123-456`, `(0264) 123456` accepted; `abc`, `123` rejected (Task 1 tests).
4. **Specialist page link for someone who does not speak the page language** (`/hu/...?specialist=x`, x speaks only ro) → language preselects the specialist's first language, not an impossible one (Task 1 test `defaultLanguage`).
5. **Markup in visitor input** (`<b>` or `<script>` in name/notes) → escaped in the email HTML (Task 2 test `escapes html`).

---

## File Structure

| File | Responsibility |
|---|---|
| `lib/booking.ts` (new) | Types (`FlowData`, `ServiceOption`, `Person`, `Place`, `BookingInput`, `ContactInput`), `buildFlowData`, filtering helpers, `validateBooking`, `validateContact`. No imports except `import type`. |
| `lib/booking.test.ts` (new) | `node --test` unit tests for `lib/booking.ts`. |
| `payload/email.ts` (new) | `logTransport` (nodemailer custom transport) + `formatEmailLog` (pure). |
| `payload/email.test.ts` (new) | Tests for `formatEmailLog`. |
| `lib/email-html.ts` (new) | `escapeHtml`, `layout` (pure). |
| `lib/email-html.test.ts` (new) | Tests for both. |
| `lib/email.ts` (new) | `bookingConfirmation`, `bookingReception`, `contactConfirmation`, `contactReception`, `sendAll`. |
| `payload/collections/booking-requests.ts` (new) | Collection config. |
| `payload/admin/booking-dashboard.tsx` (new) | Server Component: stats, per-service bars, open list. |
| `payload/admin/status-buttons.tsx` (new) | Client: PATCH status + `router.refresh()`. |
| `app/[locale]/programare/actions.ts` (new) | `submitBooking` Server Action. |
| `app/[locale]/contact/actions.ts` (new) | `submitContact` Server Action. |
| `components/programare/booking-flow.tsx` | Rewritten flow. |
| `app/[locale]/programare/page.tsx` | Uses `buildFlowData`. |
| `components/contact-form.tsx`, `components/form.tsx` | Action wiring, error text, pending state. |
| `payload.config.ts` | Email adapter, collection, nav icon, `beforeDashboard`. |
| `messages/{ro,en,hu}.json` | `Booking` (changed), `Forms.errors`, `Emails` (new). |
| `package.json` | `"test": "node --test"`, dependency. |

---

### Task 1: Shared booking rules (`lib/booking.ts`)

**Files:**
- Create: `lib/booking.ts`, `lib/booking.test.ts`
- Modify: `package.json` (add `"test": "node --test"` to scripts)

**Interfaces:**
- Produces (all exported from `lib/booking.ts`):
  - `type Lang = "ro" | "en" | "hu"`; `const LANGS: Lang[] = ["ro", "en", "hu"]`; `const ANY = "any"`; `type Urgency = "urgent" | "flexible"`
  - `type ServiceOption = { value: string; docId: number | null; label: string; team: string[]; online: boolean }`
  - `type Person = { slug: string; docId: number; name: string; role: string; photo: string | null; locations: string[]; languages: Lang[] }`
  - `type Place = { key: string; docId: number; name: string; street: string }`
  - `type FlowData = { services: ServiceOption[]; people: Person[]; places: Place[] }`
  - `buildFlowData(services: Service[], team: Specialist[], locations: Location[], labels: { ces: string; cas: string }): FlowData` — same CES/CAS slug mapping as today (`ces` ← `psihologie-clinica`, `psihiatrie-pediatrica`, `logopedie`; `cas` ← `psihiatrie-adulti`, `psihiatrie-pediatrica`), `docId: null` for both.
  - `candidates(flow: FlowData, service: string, lang: Lang | null): Person[]` — people in the service team who speak `lang` (all languages when `null`).
  - `languagesFor(flow: FlowData, service: string | null, specialist: string | null): Lang[]` — languages that have ≥ 1 candidate (restricted to the specialist when one is chosen and not `ANY`).
  - `defaultLanguage(available: Lang[], pageLocale: Lang): Lang | null` — `pageLocale` if available, else first available, else `null`.
  - `locationOptions(flow: FlowData, service: string, lang: Lang, specialist: string): { value: string; label: string; sub: string }[]` — places of the specialist (or union over `candidates` for `ANY`) in `flow.places` order, plus `{ value: "online", … }` when the service is online. Label/sub for online are filled by the caller: return `label: ""`, `sub: ""` for `online` and let the UI translate.
  - `type BookingField = "service" | "language" | "specialist" | "location" | "urgency" | "name" | "phone" | "email" | "notes" | "consent" | "locale"`
  - `type ErrorCode = "required" | "invalid" | "email" | "phone" | "tooLong"`
  - `type BookingInput = { service: string; serviceDocId: number | null; serviceLabel: string; language: Lang; specialist: Person | null; location: Place | null; online: boolean; urgency: Urgency; name: string; phone: string; email: string; notes: string; locale: Lang }`
  - `type Result<T, F extends string> = { ok: true; data: T } | { ok: false; errors: Partial<Record<F, ErrorCode>> }`
  - `validateBooking(form: Record<string, string>, flow: FlowData): Result<BookingInput, BookingField>`
  - `type ContactField = "name" | "phone" | "email" | "subject" | "message" | "consent" | "locale"`; `type ContactInput = { name: string; phone: string; email: string; subject: string; message: string; locale: Lang }`
  - `validateContact(form: Record<string, string>): Result<ContactInput, ContactField>`
- Rules (exact): trim every value. `name` 2–100 chars. `phone` matches `/^[0-9+()\-.\s]{8,20}$/` and has ≥ 8 digits. `email` matches `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`, ≤ 254. `notes`/`message` ≤ 2000, `subject` ≤ 200 (`tooLong`). `consent === "on"` else `required`. `locale`/`language` in `LANGS`. Booking `specialist` is `ANY` or a slug in `candidates(service, language)`; `location` must be one of `locationOptions(...)` values, or empty when that list is empty; `online` = `location === "online"`.

- [ ] **Step 1: Write the failing tests** in `lib/booking.test.ts` (`import { test } from "node:test"; import assert from "node:assert/strict"; import { … } from "./booking.ts";`). Fixture: two services (`psihiatrie-adulti` team `[a]`, online; `logopedie` team `[a, b]`, not online), people `a` (languages `["ro","hu"]`, locations `["zambilei","decembrie"]`), `b` (`["ro"]`, `["zambilei"]`), places `zambilei`, `decembrie`. Tests:
  - `candidates filters by language`: `candidates(flow, "logopedie", "hu")` → slugs `["a"]`.
  - `languagesFor specialist`: `languagesFor(flow, "logopedie", "b")` → `["ro"]`; `languagesFor(flow, "logopedie", "any")` → `["ro","hu"]`.
  - `defaultLanguage`: `(["ro","hu"], "hu")` → `"hu"`; `(["ro"], "hu")` → `"ro"`; `([], "ro")` → `null`.
  - `locationOptions any`: `locationOptions(flow, "psihiatrie-adulti", "ro", "any")` values → `["zambilei","decembrie","online"]`; for `logopedie`, `b` → `["zambilei"]`.
  - `valid booking`: a full form (`service: "logopedie", language: "ro", specialist: "b", location: "zambilei", urgency: "urgent", name: "Ana Pop", phone: "+40 744 123 456", email: "ana@example.ro", notes: "", consent: "on", locale: "hu"`) → `ok: true`, `data.specialist.slug === "b"`, `data.online === false`.
  - `rejects unknown specialist`: `specialist: "zz"` → `errors.specialist === "invalid"`.
  - `rejects specialist without language`: `specialist: "b", language: "hu"` → `errors.specialist === "invalid"`.
  - `rejects location not offered`: `specialist: "b", location: "decembrie"` → `errors.location === "invalid"`.
  - `phone formats`: `+40 744 123 456`, `0744-123-456`, `(0264) 123456` pass; `abc`, `123` → `errors.phone === "phone"`.
  - `missing consent and email`: no `consent`, `email: "x@"` → `errors.consent === "required"`, `errors.email === "email"`.
  - `contact valid / too long`: `validateContact` with `message` of 2001 chars → `errors.message === "tooLong"`.
- [ ] **Step 2: Run** `npm test` — Expected: FAIL, `Cannot find module` / missing exports.
- [ ] **Step 3: Implement `lib/booking.ts`** per the Interfaces block. Only `import type { Service, Specialist, Location } from "./content.ts"` (type imports are erased, so `server-only` in `content.ts` is not loaded by the test or the client).
- [ ] **Step 4: Run** `npm test` — Expected: all PASS.
- [ ] **Step 5: Run** `npm run lint` — Expected: no errors.
- [ ] **Step 6: Commit** `git add lib/booking.ts lib/booking.test.ts package.json` → `feat(booking): shared flow rules and server validation`.

### Task 2: Email adapter and templates

**Files:**
- Create: `payload/email.ts`, `payload/email.test.ts`, `lib/email-html.ts`, `lib/email-html.test.ts`, `lib/email.ts`
- Modify: `payload.config.ts` (add `email:`), `package.json` (dependency), `messages/{ro,en,hu}.json` (new `Emails` namespace)

**Interfaces:**
- Consumes: `BookingInput`, `ContactInput` from Task 1.
- Produces:
  - `payload/email.ts`: `formatEmailLog(mail: { to: unknown; subject?: string; text?: unknown; headers?: Record<string, string> }, production: boolean): string`; `logTransport` (nodemailer `Transporter`) built with `nodemailer.createTransport({ name: "log", version: "1", send(mail, cb) })` that `console.info`s `formatEmailLog(mail.data, process.env.NODE_ENV === "production")` and calls back with `{ envelope: mail.message.getEnvelope(), messageId: mail.message.messageId() }`.
  - Request id travels in the header `X-Request-Id`; `formatEmailLog` in production prints `to`, `subject`, `X-Request-Id` only; in dev also `text`.
  - `lib/email.ts` (`import "server-only"`):
    - re-exports nothing; uses `escapeHtml(s: string): string` (`& < > " '`) and `layout(...)` from `lib/email-html.ts`.
    - `type Mail = { to: string; subject: string; html: string; text: string; headers?: Record<string, string> }`
    - `bookingConfirmation(d: BookingInput): Promise<Mail>` — in `d.locale`, to `d.email`.
    - `bookingReception(d: BookingInput, id: number, site: { email: string; url: string }): Promise<Mail>` — Romanian, to `site.email`, subject `Programare nouă #<id> — <serviceLabel>` (prefix `URGENT · ` when urgent), link `${site.url}/admin/collections/booking-requests/<id>`, header `X-Request-Id: <id>`.
    - `contactConfirmation(d: ContactInput): Promise<Mail>`, `contactReception(d: ContactInput, site: { email: string }): Promise<Mail>`.
    - `sendAll(mails: Mail[]): Promise<void>` — `getPayload({ config })`, `Promise.allSettled(mails.map(m => payload.sendEmail(m)))`, `payload.logger.error` each rejection; never throws.
  - Text via `getTranslations({ locale, namespace: "Emails" })`. Keys (ro shown, en/hu translated): `bookingSubject` "Am primit cererea dumneavoastră", `bookingIntro` "Vă mulțumim, {name}. Am primit cererea de programare. Recepția vă va suna în curând pentru a stabili data și ora.", `contactSubject` "Am primit mesajul dumneavoastră", `contactIntro` "Vă mulțumim, {name}. Am primit mesajul și vă răspundem în curând.", `summary` "Rezumat", field labels `service, language, specialist, anySpecialist, location, online, urgency, urgent, flexible, name, phone, email, notes, subject, message`, `openAdmin` "Deschide în admin", `footer` "Harmonia Psihocenter · Cluj-Napoca".
  - HTML: `lib/email-html.ts` exports `layout(title: string, intro: string, rows: [string, string][], cta?: { href: string; label: string }): string` — table-based, inline styles, brand olive `#64702F` heading, every value through `escapeHtml`. `text` = same rows as `Label: value` lines.

- [ ] **Step 1: Install** `npm i @payloadcms/email-nodemailer@^3.94.1` — Expected: added to `dependencies`, same version line as other `@payloadcms/*`.
- [ ] **Step 2: Write failing tests**
  - `payload/email.test.ts`: `formatEmailLog(mail, false)` contains the text body; `formatEmailLog(mail, true)` contains `to`, `subject`, `X-Request-Id` value and does **not** contain the text body.
  - `lib/email-html.test.ts` (`lib/email.ts` imports `server-only`, so the pure `escapeHtml` and `layout` live in `lib/email-html.ts`): `escapes html` — `escapeHtml('<script>"&\'')` → `&lt;script&gt;&quot;&amp;&#39;`; `layout` output contains the escaped value and not the raw `<script>`.
- [ ] **Step 3: Run** `npm test` — Expected: new tests FAIL.
- [ ] **Step 4: Implement** `payload/email.ts`, `lib/email-html.ts`, `lib/email.ts`; add the `Emails` namespace to all three message files.
- [ ] **Step 5: Wire the adapter** in `payload.config.ts`: `email: nodemailerAdapter({ defaultFromAddress: "no-reply@harmoniapsihocenter.ro", defaultFromName: "Harmonia Psihocenter", transport: logTransport })`. `EMAIL_FROM` env (if set) overrides `from` in `sendAll`.
- [ ] **Step 6: Run** `npm test`, `npm run check:i18n`, `npm run lint` — Expected: all pass.
- [ ] **Step 7: Commit** → `feat(email): log-only nodemailer adapter and email templates`.

### Task 3: `booking-requests` collection

**Files:**
- Create: `payload/collections/booking-requests.ts`, `migrations/<timestamp>_booking_requests.ts` (+ `.json`, generated)
- Modify: `payload.config.ts` (collections list, `icons: { "booking-requests": navIcons.inbox }`), `payload-types.ts` (generated)

**Interfaces:**
- Produces: collection slug `booking-requests`; generated type `BookingRequest` in `payload-types.ts`.
- Config (from spec): labels `{ singular: "Cerere programare", plural: "Cereri programare" }`; `admin: { useAsTitle: "name", group: "Programări", defaultColumns: ["name", "phone", "serviceLabel", "urgency", "status", "createdAt"] }`; `defaultSort: "-createdAt"`; `timestamps: true`; access `create/read/update/delete: ({ req }) => Boolean(req.user)`.
- Fields in this order: `status` (select, required, defaultValue `new`, index, options with Romanian labels from Global Constraints, `admin.position: "sidebar"`), `urgency` (select `urgent` "Urgent" / `flexible` "Nu e urgent", required), `name` (text, required), `phone` (text, required), `email` (email, required), `service` (relationship `services`), `serviceLabel` (text, required), `language` (select ro/en/hu, required), `specialist` (relationship `team`), `location` (relationship `locations`), `online` (checkbox), `notes` (textarea), `locale` (select ro/en/hu, required, `admin.position: "sidebar"`), `internalNote` (textarea, label "Notă internă", `admin.position: "sidebar"`). No localized fields, no revalidate hook.

- [ ] **Step 1: Create the collection** and register it in `payload.config.ts`.
- [ ] **Step 2: Create migration** `npx payload migrate:create booking_requests --disable-transpile`, then change its value import to `import { type MigrateUpArgs, type MigrateDownArgs, sql } from "@payloadcms/db-postgres"`. Expected: SQL creates `booking_requests` table and enums only.
- [ ] **Step 3: Apply and generate** `npx payload migrate --disable-transpile` then `npm run generate:types` — Expected: migration runs on the Neon dev branch; `BookingRequest` appears in `payload-types.ts`.
- [ ] **Step 4: Verify access** `npm run dev`, then `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/booking-requests` — Expected: `403`. Logged in at `/admin`, the "Programări" group shows the empty collection.
- [ ] **Step 5: Commit** → `feat(admin): booking-requests collection`.

### Task 4: Booking Server Action

**Files:**
- Create: `app/[locale]/programare/actions.ts`

**Interfaces:**
- Consumes: `buildFlowData`, `validateBooking`, `BookingField`, `ErrorCode` (Task 1); `bookingConfirmation`, `bookingReception`, `sendAll` (Task 2); collection `booking-requests` (Task 3); `getServices`, `getTeam`, `getLocations`, `getSite` from `lib/content.ts`.
- Produces: `"use server"` `submitBooking(prev: BookingState, form: FormData): Promise<BookingState>`; `type BookingState = { status: "idle" } | { status: "ok" } | { status: "error"; errors: Partial<Record<BookingField, ErrorCode>> } | { status: "failed" }` (export the type from `lib/booking.ts` so the client imports it without importing the action file's server code).
- Behavior: (1) `form.get("website")` non-empty (honeypot) → `{ status: "ok" }`, nothing else. (2) `locale` from the hidden `locale` field (default `ro` when invalid). (3) Load content for that locale, `buildFlowData` with CES/CAS labels from `getTranslations({ locale, namespace: "BookingPage" })`. (4) `validateBooking(Object.fromEntries(form) as Record<string,string>, flow)`; errors → `{ status: "error", errors }`. (5) `payload.create({ collection: "booking-requests", overrideAccess: true, data: { … relation ids from docId … } })`; throw → log + `{ status: "failed" }`. (6) `await sendAll([await bookingConfirmation(d), await bookingReception(d, doc.id, site)])`. (7) `{ status: "ok" }`.

- [ ] **Step 1: Implement** `actions.ts` per the Interfaces block.
- [ ] **Step 2: Verify by hand** after Task 5 exists — this task has no UI of its own. Run `npm run lint` and `npx tsc --noEmit` — Expected: no errors.
- [ ] **Step 3: Commit** → `feat(booking): submitBooking server action`.

### Task 5: Booking flow UI

**Files:**
- Modify: `components/programare/booking-flow.tsx` (rewrite), `app/[locale]/programare/page.tsx` (replace local `flowData` with `buildFlowData(services, team, locations, { ces: tr("optionCes"), cas: tr("optionCas") })`), `components/form.tsx`, `messages/{ro,en,hu}.json` (`Booking`, `Forms`)

**Interfaces:**
- Consumes: everything from `lib/booking.ts`; `submitBooking`, `BookingState` (Task 4).
- Produces: `BookingFlow(props: FlowData & { initialService?: string | null; initialSpecialist?: string | null })`, `BookingFromParams(props: FlowData)` — same names as today, page wiring unchanged except props.
- `components/form.tsx`: `Field` and `TextArea` get optional `error?: string` (shown under the control, `aria-invalid`, `aria-describedby`); `SubmitButton` uses `useFormStatus()` and is `disabled` + `aria-busy` while pending (file becomes `"use client"` if not already reachable only from client components — check imports first). Remove the "Design only" comment.
- State: `{ service, language, specialist, location, urgency }`; steps `["service","language","specialist","location","urgency","details"]`, from a specialist page `["specialist","service","language","location","urgency","details"]`.
- Rules in the component (all through `lib/booking.ts`): language preselected with `defaultLanguage(languagesFor(...), pageLocale)` whenever the service or specialist changes; tiles for languages not in `languagesFor` are `disabled`. Changing service/language/specialist resets later choices that became invalid (same "the side not just picked gives way" rule as today). Location: when `locationOptions` has exactly one entry, set it and skip the step (it shows as a done summary row); none → step hidden.
- Details form: `<form action={formAction}>` with `useActionState(submitBooking, { status: "idle" })`; hidden inputs `service, language, specialist, location, urgency, locale`; honeypot `<input name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden>` inside an `aria-hidden` wrapper; `email` now `required`. `status: "ok"` → `ThankYou` with the five-row summary; `"error"` on a step field → open that step and show `t("errors.stale")`; field errors under fields via `Forms.errors.<code>`; `"failed"` → alert text `Forms.errors.server` with the clinic phone hint.
- Messages: `Booking.steps` gains `language`, `urgency`, loses `time`; add `Booking.languages.{ro,en,hu}` ("Română", "English", "Magyar" — same in all files), `Booking.urgency.{urgent,urgentSub,flexible,flexibleSub}` (ro: "Urgent" / "Aș dori o programare cât mai curând", "Nu e urgent" / "Pot aștepta o dată potrivită"), `Booking.errors.stale` ("Opțiunea nu mai este disponibilă. Vă rugăm alegeți din nou."); remove `prevMonth, nextMonth, weekdays, dayUnavailable, slotBusy, busy, pickDay, free, busyLegend`; `Booking.notesPlaceholder` drops "limba preferată". `Forms.errors.{required,invalid,email,phone,tooLong,server}`. Page passes `["Booking","Forms"]` as today.
- Remove `TimePicker`, `hash`, `isFree`, `dayOff`, `HOURS`, `WINDOW_DAYS`, date helpers.

- [ ] **Step 1: Update `components/form.tsx`** (error, pending).
- [ ] **Step 2: Rewrite `booking-flow.tsx`** and update messages (ro first, then en/hu).
- [ ] **Step 3: Run** `npm run check:i18n`, `npm run lint`, `npm test` — Expected: pass.
- [ ] **Step 4: Manual check** `npm run dev`, chrome-devtools at 375 / 768 / 1280px on `/programare`, `/hu/...` booking route, and `?specialist=<slug>`:
  - service → language (preselected) → specialist → location (auto-skip for a one-location specialist; Online shown for online services) → urgency → details → success dialog with summary.
  - "Any specialist" path; a language with no specialist is disabled.
  - Submit with network throttled to Slow 3G and double-tap → exactly one new row in `/admin` (Review Focus 1).
  - Server console shows two email logs (visitor in page language, reception in Romanian with `#<id>`).
  - Request in admin has relations filled (specialist empty for "any").
- [ ] **Step 5: Commit** → `feat(booking): request flow with language and urgency steps`.

### Task 6: Contact form

**Files:**
- Create: `app/[locale]/contact/actions.ts`
- Modify: `components/contact-form.tsx`, `messages/{ro,en,hu}.json` (only if new keys are needed)

**Interfaces:**
- Consumes: `validateContact`, `ContactField`, `ErrorCode` (Task 1); `contactConfirmation`, `contactReception`, `sendAll` (Task 2); `Forms.errors` and `Field`/`TextArea` `error` prop (Task 5).
- Produces: `"use server"` `submitContact(prev: ContactState, form: FormData): Promise<ContactState>`; `type ContactState` same shape as `BookingState` with `ContactField` (export from `lib/booking.ts`).
- Behavior: honeypot `website` → ok; validate; `sendAll([confirmation, reception])`; `{ status: "ok" }`. No storage. Form: `useActionState`, hidden `locale` (from `useLocale()`), honeypot, field errors, reset + `ThankYou` on ok.

- [ ] **Step 1: Implement** action and form.
- [ ] **Step 2: Manual check** on `/contact` at 375px: valid send → dialog + two email logs; empty email → field error, no log.
- [ ] **Step 3: Run** `npm run lint` — Expected: pass.
- [ ] **Step 4: Commit** → `feat(contact): send confirmation and reception emails`.

### Task 7: Reception dashboard

**Files:**
- Create: `payload/admin/booking-dashboard.tsx`, `payload/admin/status-buttons.tsx`
- Modify: `payload.config.ts` (`admin.components.beforeDashboard: ["/payload/admin/booking-dashboard#BookingDashboard"]`), `app/(payload)/admin/importMap.js` (regenerated)

**Interfaces:**
- Consumes: collection `booking-requests` (Task 3), type `BookingRequest`.
- Produces:
  - `BookingDashboard({ payload }: { payload: Payload })` — async Server Component (Payload passes `payload` to server admin components).
  - `StatusButtons({ id, status }: { id: number; status: BookingRequest["status"] })` — `"use client"`; buttons for the three statuses other than `new` (current one `aria-pressed`); click → `fetch(\`/api/booking-requests/${id}\`, { method: "PATCH", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) })`, then `router.refresh()` (`next/navigation`); disabled while pending; on non-OK response show "Nu s-a putut salva".
- Data (Local API with default `overrideAccess`; `payload.count` / `payload.find`):
  - tiles: **Noi** (`status = new`), **Urgente noi** (`new` + `urgent`), **Ultimele 7 zile** (`createdAt ≥ now − 7d`), **Luna aceasta** (`createdAt ≥ first day of current month`).
  - per-service bars: `find` last 30 days with `pagination: false`, `select: { serviceLabel: true }`, group in JS, sorted desc, bar width = count / max (CSS `width: %`).
  - open list: `status in [new, contacted]`, `sort: "createdAt"`, `limit: 50`, then a stable JS sort that puts `urgent` first, `depth: 1` for specialist/location names. Row: name (link to `/admin/collections/booking-requests/<id>`), `tel:` link, serviceLabel, specialist name or "Oricare", location name / "Online" / "—", language, urgency badge, age via `Intl.RelativeTimeFormat("ro")`, `StatusButtons`.
- Styling: Payload admin CSS variables + small scoped `<style>` or class names in `admin-theme/theme.css`-compatible plain CSS inside the component file (no Tailwind in admin). Rows stack under 768px; buttons ≥ 44px tall.

- [ ] **Step 1: Implement** both components, register in config, run `npx payload generate:importmap --disable-transpile` — Expected: `importMap.js` gains the two entries.
- [ ] **Step 2: Manual check** in `/admin` with ≥ 3 test requests (one urgent): tiles match the collection list counts; "Contactat" keeps the row, "Programat" / "Închis" removes it after refresh; at 375px rows stack and nothing scrolls sideways.
- [ ] **Step 3: Run** `npm run lint` — Expected: pass.
- [ ] **Step 4: Commit** → `feat(admin): reception dashboard with stats and quick status`.

### Task 8: Final verification

- [ ] **Step 1: Run** `npm test && npm run lint && npm run check:i18n && npm run build` — Expected: all pass, build has no type errors.
- [ ] **Step 2: Responsive pass** `/programare` and `/contact` in ro/en/hu at 375 / 768 / 1280px — no horizontal scroll, tap targets ≥ 44px, focus moves to the open step.
- [ ] **Step 3: Production log check** `npm run build && npm start`, submit one booking — Expected: email logs show to, subject, request id, and no name/phone/notes.
- [ ] **Step 4: Update docs** — `docs/payload-handoff.md`: one short section "Booking requests" (statuses, dashboard, emails are log-only until Resend; switch = replace `nodemailerAdapter` with `resendAdapter` in `payload.config.ts`). Mark the spec `Status: approved · implemented`.
- [ ] **Step 5: Commit** → `docs: booking requests handoff notes`.
