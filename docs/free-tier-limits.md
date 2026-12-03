# Free-tier limits — checklist

The site runs on free plans: Vercel Hobby (hosting, image optimization, Blob) and Neon Free (Postgres).
Free plans never bill you. When a monthly limit is hit, the service is paused until the next cycle.
The risk is downtime, not cost. Expected traffic (~500 visitors/month) stays far below every limit.

## What the code already does

- Images load straight from Blob (`disablePayloadAccessControl` in `payload.config.ts`): no Function, no DB query per image.
- The image optimizer only makes the widths in `next.config.ts` (`deviceSizes`/`imageSizes`), WebP only, cached for a year.
- Content loaders in `lib/content.ts` use `cacheLife("max")`: the database is read only after a save in `/admin`.
- Links prefetch only on hover, focus or touch (`i18n/link.tsx`), not when they scroll into view.

## Where to watch usage

1. **Vercel** — Dashboard → team → **Usage**: Edge Requests, Function Invocations, Image Optimization, Fast Data Transfer.
   Turn on usage notifications under Settings → Billing / Notifications (email at 50% / 75% / 100%).
2. **Vercel Blob** — Storage → the Blob store → **Usage**: storage size, operations, data transfer.
3. **Neon** — Console → project `harmonia` (or the current production project) → **Usage / Monitoring**: compute hours,
   storage. Free plan suspends compute at the limit. Keep autosuspend on (default).

Check these once a month for the first few months, and after any traffic spike.

## Rules that keep usage low

- Run migrate and seed against production with `NODE_ENV=production`. Otherwise Payload "dev-pushes" its schema into
  production and the migration history breaks.
- Never run `npm run dev` with the production `DATABASE_URL` (same reason, plus it keeps the DB awake).
- Keep new images pre-optimized to WebP (`figaro`) before uploading in `/admin`.
- Do not add `prefetch` to links or remove `cacheLife("max")` without a reason.
