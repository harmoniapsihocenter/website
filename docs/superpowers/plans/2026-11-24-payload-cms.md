# Payload CMS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move all `content/*.json` data into Payload CMS (admin at `/admin`), localized ro/en/hu and filled in all three languages, with the public site reading it through cached Local API getters.

**Architecture:** Payload 3 runs inside this Next 16.4 app (`app/(payload)/` route group), Postgres on Neon, uploads on Vercel Blob. `lib/content.ts` stays the single loader: async getters using `getPayload()` + `"use cache"` + `cacheTag(<collection>)`; Payload `afterChange`/`afterDelete` hooks revalidate the tag. A one-time, create-only seed imports `content/*.json` (with en/hu filled in first).

**Tech Stack:** Next 16.4.6, React 19.3, next-intl 4, `payload` + `@payloadcms/next` 3.94.x, `@payloadcms/db-postgres`, `@payloadcms/storage-vercel-blob`, Neon Postgres 18 (`aws-eu-central-1`).

**Spec:** `docs/superpowers/specs/2026-11-24-payload-cms-design.md`

## Global Constraints

- Read `node_modules/next/dist/docs/` before using a Next API (`cacheTag`, `revalidateTag`, `"use cache"` differ from training data).
- Payload `localization: { locales: ["ro","en","hu"], defaultLocale: "ro", fallback: true }`.
- One `slug` per entry, same in all locales; current URLs unchanged.
- Hours, nav and UI labels stay in `messages/*` — never in Payload.
- No drafts/versions/live preview, one user role. Long texts are plain `textarea` (blank-line paragraphs), no rich text.
- Public pages: no per-request DB reads, no client-side data fetching.
- Nothing from `sources/old_website/config/` is read or imported.
- `/v1` untouched.
- Local dev + previews use Neon branch `dev` (`neon checkout dev --create`, then `neon env pull`); only production builds run `payload migrate` on branch `production`.
- Every task ends with `npm run build`, `npm run lint`, `npm run check:i18n` passing.

## Review Focus

1. A field left empty in en/hu by an editor → page shows the ro value (Payload `fallback: true`), never blank. Pinned in Task 5 Step 4.
2. Editor deletes a price/specialist still referenced by a service or test → page renders without that item, no crash. Pinned in Task 5 Step 4.
3. Editor adds a new specialist/service → its `[slug]` page renders on first request without redeploy, and listings show it after save. Pinned in Task 5 Step 4.
4. Specialist or service without an image → card/page renders without a broken image. Pinned in Task 5 Step 4.
5. Seed re-run against a DB with edited entries → nothing overwritten. Pinned in Task 4 Step 4.

---

### Task 1: Spike — Payload in the app, one collection, one cached page

Gate: if `npm run build` cannot pass with `cacheComponents: true` + Payload admin, **stop and report** before Task 2.

**Files:**
- Create: `payload.config.ts`, `payload/collections/users.ts`, `payload/collections/prices.ts`, `app/(payload)/**` (from Payload's Next template: `layout.tsx`, `admin/[[...segments]]/page.tsx`, `admin/[[...segments]]/not-found.tsx`, `admin/importMap.js`, `api/[...slug]/route.ts`, `custom.scss`)
- Modify: `next.config.ts` (wrap with `withPayload`, keep `withNextIntl`), `proxy.ts:8` (matcher excludes `admin` and `api`), `tsconfig.json` (`@payload-config` path), `package.json` (deps + scripts `payload`, `generate:types`), `lib/content.ts` (add `getPrices`), `app/[locale]/preturi/page.tsx`, `components/price-list.tsx`

**Interfaces:**
- Produces: `payload.config.ts` default export; `getPayloadClient()` not needed — call `getPayload({ config })` from `payload`; `getPrices(locale: Locale): Promise<Price[]>` in `lib/content.ts` where `Price` is the generated `payload-types.ts` type.

- [ ] **Step 1:** `neon checkout dev --create` then `neon env pull` → `.env.local` points at branch `dev`. Add `PAYLOAD_SECRET` (random 32+ chars) to `.env.local`.
- [ ] **Step 2:** Install `payload @payloadcms/next @payloadcms/db-postgres graphql sharp` at 3.94.x. Copy the `(payload)` route group files from Payload's blank Next template (match version). `postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL } })`.
- [ ] **Step 3:** `prices` collection: `key` (text, unique, required, admin `useAsTitle` = `name`), `category` (select: psihiatrie / psihoterapie / psihologie / logopedie / acte, required), `name` (text, localized, required), `price` (number, required), `cas` (checkbox). `orderable: true`. `users`: `auth: true`, no extra fields.
- [ ] **Step 4:** `npm run dev`, open `/admin`, create the first user, add 2 prices with ro+en names. Expected: admin loads, rows saved (this is the DB connection proof).
- [ ] **Step 5:** `getPrices(locale)` with `"use cache"` + `cacheTag("prices")`; `/preturi` reads it. Expected: `/preturi` and `/en/prices` show the admin rows in the right language.
- [ ] **Step 6:** `afterChange` + `afterDelete` hooks on `prices` call `revalidateTag("prices", …)` (signature per Next 16 docs). Edit a price in admin → `/preturi` updates without restart (check under `npm run build && npm start`).
- [ ] **Step 7:** `npm run build`, `npm run lint`, `npm run check:i18n` pass. `/en`, `/hu` routes still work; `/admin` not rewritten by next-intl.
- [ ] **Step 8:** Commit `feat(payload): spike — admin, prices collection, cached read` (include `neon.ts`, `.gitignore`, `package*.json`; never `.env.local`).

### Task 2: Full schema — all collections, media, site global

**Files:**
- Create: `payload/collections/{team,services,tests,conditions,faq,locations,legal,media}.ts`, `payload/globals/site.ts`, `payload/hooks/revalidate.ts`, `migrations/*` (generated)
- Modify: `payload.config.ts`, `next.config.ts` (`images.remotePatterns` for `*.public.blob.vercel-storage.com`)

**Interfaces:**
- Produces: `revalidate(tag: string)` → `{ afterChange, afterDelete }` hook pair in `payload/hooks/revalidate.ts`, used by every collection and the global (tag = collection slug, global tag = `site`). Generated types `Specialist`→ collection `team`, `Service`, `Price`, `Test`, `Condition`, `Faq`, `Location`, `Legal`, `Media`, `Site` in `payload-types.ts`.

- [ ] **Step 1:** Collections exactly per the spec's Data model table. Specifics: `slug`/`key` fields `unique: true, index: true`, validated `/^[a-z0-9-]+$/`; `team.category` select `adult | child | psy | speech` (matches `messages Team.groups` keys); `team.oldUrls` group `{ ro, en, hu }` text; `team.languages` select hasMany `ro | en | hu`; `media.alt` localized required; arrays `specialties`, `forWhom`, `steps` = array of one localized `text`; `legal.sections` array `{ heading, body }` localized. `orderable: true` on team, services, prices, faq, conditions. Admin groups: "Conținut" (services, conditions, tests, faq), "Echipă" (team), "Clinică" (prices, locations, site), "Legal", "Sistem" (media, users).
- [ ] **Step 2:** `media`: `upload: true` with image sizes off (next/image resizes). `@payloadcms/storage-vercel-blob` plugin `enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN)`; without the token it falls back to local disk `media/` (git-ignored).
- [ ] **Step 3:** `site` global: `name`, `url`, `email`, `bookingHref`, `socials { facebook, instagram, tiktok }`.
- [ ] **Step 4:** `npx payload migrate:create initial`, `npm run generate:types`. Expected: one migration, types compile.
- [ ] **Step 5:** `npm run dev` → every collection and the global appear in admin; locale switcher shows ro/en/hu.
- [ ] **Step 6:** build/lint/check:i18n pass. Commit `feat(payload): full content schema`.

### Task 3: EN/HU translations into `content/*.json`

The seed source. Fill `en` and `hu` for every `Localized` value in place (the files are the reviewable record). Source per file: `docs/payload-handoff.md` table. Gaps (tests, legal where old EN is Romanian, anything missing): write natural EN/HU in the clinic's register (formal "Dvs."/"Ön"/"you"). Keep medical terms accurate; don't invent facts.

**Files:**
- Create: `scripts/check-content.mjs`
- Modify: `content/{team,services,conditions,faq,tests,prices,locations,legal}.json`, `content/team.json` (add `category`, `oldUrls`), `content/site.json` (drop `hours`, `nav`, `legal`), `package.json` (script `check:content`)

**Interfaces:**
- Produces: every `Localized` in `content/*.json` has non-empty `ro`, `en`, `hu`; `team[].category` ∈ `adult|child|psy|speech`; `team[].oldUrls = { ro, en, hu }` (old `.html` paths from `sources/old_website/{.,en,hu}/`; `oldUrl` renamed).

- [ ] **Step 1: Failing check.** `scripts/check-content.mjs` walks every `content/*.json`; any object with key `ro` must have non-empty string `ro`, `en`, `hu`; every `team[]` needs `category` in the 4 values and `oldUrls.ro|en|hu` that exist as files under `sources/old_website/`. Exit 1 listing each miss as `file:path`.
- [ ] **Step 2:** `npm run check:content` → FAIL listing hundreds of missing `en`/`hu`.
- [ ] **Step 3:** `team.json` (17): role, bio, specialties from `sources/old_website/en/*-en.html`, `hu/*-hu.html`; category from the current `/echipa` role-matching rules (`app/[locale]/echipa/page.tsx:17-22`). Commit `content(i18n): team en/hu`.
- [ ] **Step 4:** `services`, `conditions`, `prices`, `locations`, `faq`. Commit `content(i18n): services, conditions, prices, locations, faq en/hu`.
- [ ] **Step 5:** `legal`, `tests` (mostly new translation). Commit `content(i18n): legal, tests en/hu`.
- [ ] **Step 6:** `npm run check:content` → PASS. Pages still build (they read `ro` via `t()` until Task 5).

### Task 4: Seed script (create-only)

**Files:**
- Create: `scripts/seed.ts`
- Modify: `package.json` (script `seed`: `payload run scripts/seed.ts`)

**Interfaces:**
- Consumes: `content/*.json` (Task 3 shape), Task 2 collections.
- Produces: `npm run seed` — idempotent, create-only; logs `created N / skipped M` per collection.

- [ ] **Step 1:** Order: media → locations → prices → team → services → tests → conditions → faq → legal → site global (global only if empty). Lookup by `slug`/`key` (`conditions`/`faq`: by ro `title`/`q`); existing → skip, never update.
- [ ] **Step 2:** Create with `locale: "ro"`, then `update` the same id with `locale: "en"` and `"hu"` (arrays: same row count, update by index). Images: upload each distinct `photo`/`image` file from `public/images/` once into `media` with localized alt (`imageAlt`/`photoAlt`; team alt = name + role). Relations by resolved ids (`service.prices` ← `priceIds`, `service.team` ← `team`, `test.price` ← `priceId`, `team.locations` ← `locations`).
- [ ] **Step 3:** Run against `dev` branch → counts equal JSON lengths (team 17, services 6, prices 13, tests 2, locations 2, legal 3, faq/conditions = file lengths). Spot-check in admin: one specialist in en and hu.
- [ ] **Step 4 (Review Focus 5):** Edit one price name in admin, run `npm run seed` again → all `created 0`, the edit is still there.
- [ ] **Step 5:** Commit `feat(payload): create-only seed`.

### Task 5: Site reads Payload

**Files:**
- Modify: `lib/content.ts` (rewrite), all importers listed by `grep -rn '@/lib/content' app components` (~30), `app/[locale]/echipa/page.tsx` (group by `category`), `app/[locale]/echipa/[slug]/page.tsx`, `app/[locale]/servicii/[slug]/page.tsx` (`generateStaticParams` from `getSlugs`)

**Interfaces:**
- Produces in `lib/content.ts` (all `"use cache"` + `cacheTag(<collection>)`, all return generated types with `depth` resolving one level of relations):
  - `getSite(): Promise<Site>`
  - `getLocations(locale)`, `getTeam(locale)`, `getServices(locale)`, `getPrices(locale)`, `getFaq(locale)`, `getTests(locale)`, `getConditions(locale)` → arrays in admin order
  - `getSpecialist(slug, locale)`, `getService(slug, locale)`, `getLegal(slug, locale)` → item or `null`
  - `getSlugs(collection: "team" | "services"): Promise<string[]>`
  - `type Locale` stays; `t()`, `Localized`, `priceOf`, `specialist`, `locationName` and the JSON imports are removed.

- [ ] **Step 1:** Rewrite `lib/content.ts`. Relation fields can be `null`/ids after deletes — getters filter them out so callers get only populated objects (Review Focus 2).
- [ ] **Step 2:** Update call sites: components become `async` or receive data as props from their page; images use `media.url` + `media.alt` (+ `width`/`height` from the upload); missing image → render without the `<Image>` (Review Focus 4). JSON-LD/OG use the absolute blob URL. Client components (`programare` form) keep receiving plain props.
- [ ] **Step 3:** `/echipa` groups by `category`. `[slug]` routes: `generateStaticParams` from `getSlugs`; unknown slug → `notFound()`.
- [ ] **Step 4: Review Focus checks** (on `npm run build && npm start`, `dev` branch):
  - clear one service `summary` in `hu` → `/hu/szolgaltatasok` shows the ro text (1);
  - delete a price used by a service → service page renders without it (2); restore it;
  - create specialist `test-x` → `/echipa/test-x` renders, `/echipa` lists it after save (3); delete it;
  - remove a specialist's photo → card and profile render, no broken image (4); restore it.
- [ ] **Step 5:** Visual parity: screenshots at 375/768/1280 of `/`, `/servicii`, one service, `/echipa`, one profile, `/preturi`, `/teste`, `/contact`, one legal page — ro matches pre-change; en/hu show translated data.
- [ ] **Step 6:** build/lint/check:i18n pass. Commit `feat(payload): site reads content from Payload`.

### Task 6: Admin theme

**Files:** `app/(payload)/custom.scss`, `payload.config.ts` (`admin.meta`, `admin.components.graphics`), `public/brand/*` (existing logos)

- [ ] **Step 1:** Load the `payload-admin-design` skill; apply it with Harmonia tokens (olive `#64702F`, lime `#D2DB95`, ink `#221F1F`, paper `#FCFDF8`), logo from `public/brand/`, Montserrat. Admin language: ro (`i18n.fallbackLanguage: "ro"` + `@payloadcms/translations` ro/en/hu).
- [ ] **Step 2:** Check `/admin` login, list and edit views at 375 and 1280; text contrast AA.
- [ ] **Step 3:** Commit `feat(payload): admin theme`.

### Task 7: Cleanup and docs

**Files:** delete `content/*.json` **only after Task 8 Step 4**; replace `docs/payload-handoff.md` with a 5-line note; update `CLAUDE.md` "Content" section (Payload, getters, seed, `neon checkout dev`), `.gitignore` (`media/`).

- [ ] **Step 1:** Update `CLAUDE.md` + handoff note. Remove `scripts/check-content.mjs` and its script once JSON is gone.
- [ ] **Step 2:** build/lint/check:i18n pass. Commit `docs(payload): content now in Payload`.

### Task 8: Production (needs the user)

Readiness notes from the final review (Tasks 1–7):
- Fresh prod DB: run `payload migrate --disable-transpile` and the seed **before** the first `next build` — an empty DB fails the build (`getSlugs` → empty `generateStaticParams`; empty `site` global).
- `DATABASE_URL`, `PAYLOAD_SECRET`, `BLOB_READ_WRITE_TOKEN` must be set for **Build** and Runtime (static params + metadata read the DB at build).
- Seed production **with** the Blob token set, else media rows point at local `/api/media/file/*` (Vercel FS is read-only).
- Editors uploading photos > 4.5 MB → set `clientUploads: true` on `vercelBlobStorage`.
- Preview deployments: decide how previews get a migrated schema (Neon branch per preview needs `payload migrate`, or point previews at the `dev-seed` branch).
- Pin Node ≥ 22.18 (24 preferred) on Vercel for `--disable-transpile`.
- Delete the spike admin `admin@harmonia.test` on Neon `dev`; delete old `dev` branch; create the real admin on production.
- Check unknown slugs on prod with `curl -I` (soft 404 = documented Cache Components behaviour).
- Still to build later: 301 map (team `oldUrls`, both `/x-en.html` and `/en/x-en.html` forms), `app/sitemap.ts`, `app/robots.ts`.

- [ ] **Step 1 (user):** Install Vercel CLI (`npm i -g vercel`), `vercel link`, create a Blob store in the Vercel project (region `fra1`).
- [ ] **Step 2:** Set Vercel env vars: `DATABASE_URL` (Neon `production`, pooled), `PAYLOAD_SECRET` (new value, not the dev one), `BLOB_READ_WRITE_TOKEN`; preview env → Neon `dev` branch.
- [ ] **Step 3:** Build command for production: `payload migrate && next build`; previews: `next build` only.
- [ ] **Step 4:** Run `npm run seed` once against `production` (env pulled locally for the run, then removed). Verify counts and images on the deployed `/admin` and site.
- [ ] **Step 5:** Then do Task 7's JSON deletion and commit.
