# Payload CMS (ro / en / hu content) — design

Date: 2026-11-24 · Status: approved

## Intent

The clinic edits its own content — mostly services, prices and team members — without a deploy.
Every piece of data in `content/*.json` moves into Payload CMS and is editable in the admin.
From now on every data field exists in all three languages (ro / en / hu), so `/en` and `/hu`
pages stop showing Romanian body text.

## Goals

- Payload 3 admin at `/admin`, inside this Next app, deployed with the site on Vercel.
- Everything in `content/*.json` becomes editable: team, services, conditions, FAQ, tests, prices,
  locations, legal pages (collections) and site settings (global).
- Every text field localized ro / en / hu, filled now:
  - **Source:** the old site's EN/HU pages (`sources/old_website/en|hu/`, mapped per file in `docs/payload-handoff.md`).
  - **Gaps** (tests, legal parts where the old EN pages are RO text, anything missing): Claude writes the
    translation; the user reviews in the admin.
- Images editors may change (team portraits, service photos, location photos) become uploads.
- Public pages stay static and fast: a save in the admin refreshes only the affected pages.

## Non-goals

- Removing the hour pick from the booking form (separate follow-up after this feature).
- Opening hours in Payload — they stay in `messages/*` (`Common.hours`).
- Nav / footer / UI labels — stay in `messages/*` (UI text, not data).
- Old-URL 301 map, sitemap, robots (separate step). This work only **stores** the data they need (old EN/HU URLs per specialist).
- Localized `[slug]` values. One slug per entry, same in all locales (current URLs unchanged).
- Drafts, versions, scheduled publishing, live preview, multiple editor roles.
- `/v1` (old design): untouched, RO only.

## Anti-goals

- A slower public site: no per-request DB reads on public pages, no client-side data fetching.
- Content lost in the move: every value in `content/*.json` must be in Payload after the seed.
- A second app / deploy for the CMS.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| ✅ | **A. Payload inside this Next app, Postgres (Neon, Vercel Marketplace) + Vercel Blob for uploads** | One deploy. Pages read via Payload Local API (no HTTP). Free tiers suffice. Schema changes need migrations (Payload generates them). |
| | B. Same, MongoDB Atlas | No migrations, but DB lives outside Vercel and relationships are looser. |
| | C. Payload as separate app, site fetches over REST | Two deploys, network + auth between them, no gain for one site. Dropped. |

User picked **A**.

## Decided

- **Versions:** `payload` / `@payloadcms/next` 3.94.x (peer range `next >=16.4.5 <17`, we run 16.4.6),
  `@payloadcms/db-postgres`, `@payloadcms/storage-vercel-blob`.
- **Localization:** Payload `localization: { locales: ["ro","en","hu"], defaultLocale: "ro", fallback: true }`.
- **Translation source:** old-site pages now; Claude fills the gaps; user reviews in the admin.
- **Hours:** not in Payload.

## Data model

Every field marked *L* is `localized: true`.

**Collections**

| Collection | Fields | Replaces |
|---|---|---|
| `team` | `slug`, `name`, `role` *L*, `category` (select: replaces RO-role text matching on `/echipa`), `locations` → `locations` (hasMany), `photo` → `media`, `bio` *L*, `specialties[]` *L*, `languages` (select hasMany ro/en/hu), `oldUrls` { ro, en, hu } (for the future 301 map) | `team.json` |
| `services` | `slug`, `title` *L*, `summary` *L*, `image` → `media`, `intro` *L*, `forWhom[]` *L*, `steps[]` *L*, `prices` → `prices` (hasMany), `team` → `team` (hasMany), `online` (checkbox) | `services.json` |
| `prices` | `key` (stable id, today's `id`), `category` (select: psihiatrie / psihoterapie / psihologie / logopedie / acte), `name` *L*, `price` (number, RON), `cas` (checkbox) | `prices.json` |
| `tests` | `slug`, `name`, `full` *L*, `purpose` *L*, `forWhom` *L*, `how` *L*, `by` *L*, `price` → `prices` | `tests.json` |
| `conditions` | `title` *L*, `text` *L* | `conditions.json` |
| `faq` | `q` *L*, `a` *L* | `faq.json` |
| `locations` | `key` (`zambilei` / `decembrie`), `name` *L*, `street` *L*, `city`, `postalCode`, `phone`, `phoneDisplay`, `mapUrl`, `photo` → `media` | `locations.json` |
| `legal` | `slug`, `title` *L*, `intro` *L*, `sections[]` { `heading` *L*, `body` *L* } | `legal.json` |
| `media` | upload (Vercel Blob), `alt` *L* (replaces `imageAlt` / `photoAlt`) | `public/images/{team,clinic}` files used by data |
| `users` | Payload auth (email + password), single role | — |

**Global** `site`: `name`, `url`, `email`, `bookingHref`, `socials` { facebook, instagram, tiktok }.
`site.json`'s `hours`, `nav`, `legal` labels are dropped (already served by `messages/*`).

Display order (team, services, prices, FAQ, conditions) is editor-controlled via Payload's orderable collections.

Long texts (bios, intros, legal bodies) stay **plain textarea** with blank-line paragraphs — same rendering as today, no rich-text renderer.

## How the site reads data

- `lib/content.ts` stays the one loader. Its exports become async getters taking a locale
  (`getTeam(locale)`, `getService(slug, locale)`, …) built on `getPayload({ config })` Local API with `locale` set.
  Payload returns plain strings per locale, so `t()` / `Localized` go away. All ~30 call sites in `app/` and `components/` are updated.
- Getters are cached with `"use cache"` + `cacheTag("<collection>")`. Payload `afterChange` / `afterDelete`
  hooks on each collection and the global call `revalidateTag("<collection>")`.
- `generateStaticParams` for `[slug]` routes reads slugs from Payload at build.

## App structure

- Payload's route group `app/(payload)/` (admin + `/api`) with its own root layout; the site stays in `app/[locale]/`.
- `proxy.ts` matcher excludes `/admin` and `/api` so next-intl does not rewrite them.
- `payload.config.ts` at repo root; collection configs in `payload/collections/*.ts` (one file each), global in `payload/globals/site.ts`.
- Admin theme: use the `payload-admin-design` skill (Prisma house style) with Harmonia brand colors and logo.

## Seed

- One script (`scripts/seed.ts`) creates all entries from `content/*.json` (ro), uploads the data images from `public/images/` to `media`,
  then writes the en / hu values.
- EN/HU values are extracted from the old-site pages listed in `docs/payload-handoff.md` and stored in a reviewable
  file per collection before the seed writes them (so the translations are in git, not only in the DB).
- Seed is a **one-time bootstrap** (Claude's call): it creates only entries missing by `slug` / `key` and never
  overwrites an existing one, so a re-run cannot erase editor work. After the production seed, **the admin is the source of truth**.
- After the seed is verified on production: `content/*.json` and the translation files are deleted; `docs/payload-handoff.md` is replaced by a short note.
- Review gate (Claude's call): the new site is not live yet, so the user reviews EN/HU text in the admin before launch. No drafts needed.

## Constraints

- `cacheComponents: true` with the Payload admin is unproven → **first step is a spike**: Payload admin + one collection
  + one cached public read, `npm run build` passes. If it fails, stop and come back before building the rest.
- `/v1` does not import `lib/content` or `content/*.json` (checked) — untouched.
- Neon project `harmonia` exists (region `aws-eu-central-1` / Frankfurt, Postgres 18), linked via `neon.ts`;
  `neon deploy` pulls `DATABASE_URL` / `DATABASE_URL_UNPOOLED` into `.env.local` (git-ignored by `.env*`).
  Local dev and previews use a Neon dev branch (`neon checkout dev --create`); only production builds run migrations on `production`.
- Still needed: `BLOB_READ_WRITE_TOKEN` (Vercel Blob), `PAYLOAD_SECRET`, and the DB vars set in the Vercel project. Vercel CLI is not installed yet.
- `npm run build`, `npm run lint`, `npm run check:i18n` pass; pages visually unchanged at 375 / 768 / 1280.
- Never import from `sources/old_website/config/`.

## Left to the builder

- Exact field names inside the model above, admin labels, field descriptions, collection groups in the admin nav.
- Cache tag granularity (per collection is the default).
- Migration workflow details (Payload `migrate` scripts vs push in dev).
- How to extract EN/HU text from the old HTML (script vs manual).
