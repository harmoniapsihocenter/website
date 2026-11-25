# Payload CMS handoff (2026-11-24)

Content moved from `content/*.json` to Payload (admin `/admin`). RO/EN/HU came from the old site; Claude wrote the gaps (tests, EN legal, EN/HU cookie policy, services/locations/FAQ EN/HU) - the client should review them in the admin.
Known content issues: RO cookie policy names "Agenția pentru Dezvoltare Regională Sud-Muntenia" (copy-paste error); RO terms are a webshop template (needs legal review); one service image shares a media row with a location, so its alt reads "Sala de așteptare…" (fix in admin).
Redirects: old EN/HU 301 targets are in team `oldUrls`. Old sitemaps list EN/HU pages at the host root, so cover both `/x-en.html` and `/en/x-en.html`.
5 old team pages have no entry: Alexandra Nistor, Marton, Nagy, Orban, Hanches.

## Booking requests (2026-11-25)

- `/programare` stores each request in the **Cereri programare** collection (group "Programări"). Statuses: Nou → Contactat → Programat / Închis. Only logged-in admin users can read them.
- The admin home shows the reception dashboard: counts (new, urgent new, last 7 days, this month), requests per service (30 days), and the open requests with one-click status buttons.
- Booking and contact forms send a confirmation to the visitor (page language) and a Romanian email to `site.email`. **Emails are only logged for now** (`payload/email.ts`; production logs only to / subject / request id). Real delivery: replace `nodemailerAdapter({ … transport: logTransport })` in `payload.config.ts` with `resendAdapter` from `@payloadcms/email-resend` and set the sender domain. Do not launch to production before that.
- Before the Resend switch: add a rate limit on the booking and contact Server Actions (Vercel Firewall rule or BotID). Without it, anyone can trigger confirmation emails to any address.
- Run the `booking_requests` migration on the preview/production database (`npx payload migrate --disable-transpile`).
- No retention rule yet: decide one with the privacy policy review before launch.
