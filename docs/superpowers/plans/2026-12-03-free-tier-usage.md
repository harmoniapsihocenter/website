# Free-tier usage limits Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cut per-visit cost of images, database reads and prefetching so the site stays far below the free-tier limits.

**Architecture:** Config-only changes for images (Payload Blob plugin + `next.config.ts`) and cache lifetime (`lib/content.ts`), plus one client `Link` wrapper re-exported from `i18n/navigation.ts` so no importer changes.

**Tech Stack:** Next.js 16.4 (App Router, Cache Components), Payload 3.94 + `@payloadcms/storage-vercel-blob`, next-intl.

**Spec:** `docs/superpowers/specs/2026-12-03-free-tier-usage-design.md`

## Global Constraints

- No new dependencies.
- No change to content, layout or design.
- Content edits in `/admin` must still appear right after save (tags in `payload/hooks/revalidate.ts`).
- `deviceSizes: [640, 828, 1080, 1440, 1920]`, `imageSizes: [64, 128, 256, 384]`, `formats: ["image/webp"]`, `minimumCacheTTL: 31536000`.
- Run `npm run build`, `npm run lint`, `npm run check:i18n` before calling it done.

## Review Focus

- Local dev without `BLOB_READ_WRITE_TOKEN`: plugin is disabled, images still load from `/api/media/file/...` (unchanged).
- JSON-LD / OG images: `absUrl()` must keep absolute Blob URLs as they are (`lib/content.ts:44` already does).
- Keyboard users: focusing a link must prefetch it, same as hover.
- `Link` with an `href` object (`{ pathname: "/servicii/[slug]", params }`) must prefetch the localized URL, not crash.
- Links that pass their own `onMouseEnter` / `onFocus` / `onTouchStart` must still get them called.

---

### Task 1: Images straight from Blob, limited optimizer

**Files:**
- Modify: `payload.config.ts:62-66`
- Modify: `next.config.ts:13`

- [ ] **Step 1:** Add `disablePayloadAccessControl: true` to the `vercelBlobStorage({...})` options.
- [ ] **Step 2:** Replace the `images` value in `next.config.ts` with `remotePatterns` (unchanged) plus the four values from Global Constraints.
- [ ] **Step 3: Verify** — `npm run build` passes. Then `npm run start` with production `DATABASE_URL`, open `/echipa`, and in DevTools → Network check that image requests are `/_next/image?url=https%3A%2F%2F…public.blob.vercel-storage.com…&w=…` and that no request goes to `/api/media/file/`. Every `w=` value is one of the configured sizes.
- [ ] **Step 4: Commit** — `git commit -m "perf(images): serve media straight from Blob, limit optimizer sizes"`

### Task 2: Cache content until saved

**Files:**
- Modify: `lib/content.ts:2` and each of the 12 `"use cache"` loaders

- [ ] **Step 1:** Import `cacheLife` next to `cacheTag` from `next/cache`; add `cacheLife("max");` directly after each `"use cache";` line (12 places).
- [ ] **Step 2: Verify** — `grep -c 'cacheLife("max")' lib/content.ts` prints `12`; `npm run build` passes.
- [ ] **Step 3: Verify revalidation** — on a deployment (or `npm run start`), change a FAQ answer in `/admin`, save, reload `/` (FAQ section): the new text shows.
- [ ] **Step 4: Commit** — `git commit -m "perf(content): cache loaders until an admin save"`

### Task 3: Prefetch on hover, focus and touch only

**Files:**
- Create: `i18n/link.tsx`
- Modify: `i18n/navigation.ts`

**Interfaces:**
- Produces: `Link` from `@/i18n/navigation` — same props as next-intl's `Link`; behavior changes only.

- [ ] **Step 1:** Create `i18n/link.tsx` (`"use client"`): `export function Link(props: ComponentProps<typeof NextIntlLink>)` rendering next-intl's `Link` with `prefetch={false}`, and on `onMouseEnter` / `onFocus` / `onTouchStart` calls `router.prefetch(href)` (`useRouter` from next-intl's `createNavigation(routing)`, which accepts the same `href` string or object) and then the caller's own handler, if any. A `prefetch` prop passed by the caller wins over the default.
- [ ] **Step 2:** In `i18n/navigation.ts` keep `createNavigation(routing)` for `redirect`, `usePathname`, `useRouter`, `getPathname`; stop exporting its `Link`; add `export { Link } from "./link";`. `i18n/link.tsx` imports the raw `Link` and `useRouter` from its own `createNavigation(routing)` call (avoid a circular import with `navigation.ts`).
- [ ] **Step 3: Verify** — `npm run build` + `npm run start`. On `/` in DevTools → Network (filter `_rsc`): no prefetch requests on load or while scrolling; hovering a menu link fires one; Tab-focusing a link fires one; clicking still navigates. Repeat on `/en` (the request path is the localized `/en/...` URL) and on a service card link (object `href`).
- [ ] **Step 4:** `npm run lint` and `npm run check:i18n` pass.
- [ ] **Step 5: Commit** — `git commit -m "perf(nav): prefetch links on hover, focus and touch only"`

### Task 4: Usage-alert checklist

**Files:**
- Create: `docs/free-tier-limits.md`

- [ ] **Step 1:** Write a short checklist: where to see usage and set notifications in Vercel (Usage tab; Hobby pauses at limits, never bills), Blob (store usage), Neon (project → Usage; free plan suspends compute at the limit). Note: run seed/migrate with `NODE_ENV=production` so Payload does not dev-push into production.
- [ ] **Step 2: Commit** — `git commit -m "docs: free-tier usage checklist"` (include the spec and this plan in the first commit of the branch).
