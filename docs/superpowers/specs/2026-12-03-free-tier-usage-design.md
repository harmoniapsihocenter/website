# Free-tier usage limits — design

## Intent

The site runs on free tiers (Vercel Hobby, Vercel Blob, Neon Free). Expected traffic is about 500
visitors a month. Free tiers pause the service when a limit is hit, so the risk is downtime, not a
bill. Cut the per-visit cost of images, database reads and link prefetching so the site stays far
below every limit.

## Goals

- Images load straight from Blob: no Vercel Function and no database query per image.
- The image optimizer makes as few transformations as possible without hurting mobile LCP.
- The database is read only after content changes in `/admin`, not on a timer.
- Links prefetch only when the visitor shows intent (hover, focus, touch), not when they scroll into view.

## Non-goals

- No change to content, layout or design.
- No new dependencies.

## Anti-goals

- Slower mobile pages (large unresized photos would hurt LCP).
- Stale content after an edit in `/admin`.

## Constraints

- Content edits must show up after save (already handled by `payload/hooks/revalidate.ts` tags).
- Clinic and team photos may be public (user confirmed).
- Next 16 App Router: `prefetch={false}` disables hover prefetch too, so hover-only needs `router.prefetch()`.

## Approaches

1. **Images from Blob** — one sensible way: `disablePayloadAccessControl: true` on `vercelBlobStorage`.
   URLs become `*.public.blob.vercel-storage.com/...` (already in `images.remotePatterns`). Rows need no
   migration; Payload builds the URL on read.
2. **Image optimizer** — picked **A: keep it, but limit it**: fewer `deviceSizes`/`imageSizes`, WebP only,
   `minimumCacheTTL` of one year. Rejected B (`unoptimized`): zero quota but phones download full photos.
3. **Database** — one sensible way: `cacheLife("max")` in every `lib/content.ts` loader; save hooks
   already revalidate the tags.
4. **Prefetch** — picked **hover only**: a small client wrapper around next-intl's `Link` with
   `prefetch={false}` plus `router.prefetch()` on `onMouseEnter` / `onFocus` / `onTouchStart`.
   `i18n/navigation.ts` re-exports it as `Link`, so the 13 importers do not change.
   Rejected: no prefetch at all (slower navigation), header-only prefetch (more code, little gain).
5. **Limits** — no code: a checklist in `docs/` for usage alerts in Vercel and Neon.

## Decided

- `deviceSizes: [640, 828, 1080, 1440, 1920]`, `imageSizes: [64, 128, 256, 384]` — covers every `sizes`
  value in use at 1x and 2x (smallest is `56px`, widest is `1216px`). `formats: ["image/webp"]`,
  `minimumCacheTTL: 31536000`.

## Left to the builder

- Exact wrapper file name and how it passes next-intl `href` objects to `router.prefetch()`.
- Wording of the usage-alert checklist.
