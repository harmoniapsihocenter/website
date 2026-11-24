@AGENTS.md

# Harmonia Psihocenter — website rebuild

Rebuild of https://www.harmoniapsihocenter.ro/ (mental-health clinic in Cluj-Napoca: psychiatry,
psychology, psychotherapy, speech therapy for children and adults; two locations).
Goal: a faster, better-looking site that keeps every bit of the old site's SEO value.

## How we work

- The user drives: they name the **page**, then we go **section by section, element by element**.
  Build only what was asked for in the current step. Don't scaffold other pages/sections ahead of time.
- Before building a section, check `sources/new_webpage_structure.md` (target IA, written in Hungarian)
  and the matching old page in `sources/old_website/` for content and meta.
- After each section: verify it at 375px, 768px and 1280px (chrome-devtools MCP / screenshots) before
  calling it done.

## Stack

- **Next.js 16.4** (App Router, `cacheComponents: true`, `partialPrefetching: true`), **React 19.3**, TypeScript.
  This Next version differs from training data — read `node_modules/next/dist/docs/` before using an API
  (e.g. `01-app/02-guides/internationalization.md`, `json-ld.md`, `redirecting.md`, metadata/sitemap docs).
- **Tailwind CSS v4** — CSS-first config: tokens live in `app/globals.css` under `@theme`. No `tailwind.config.js`.
- **GSAP** 3.15 + `@gsap/react` (`useGSAP`) for motion. **Icons:** `@phosphor-icons/react` (import from
  `@phosphor-icons/react/ssr` in Server Components). No other UI libraries.
- Commands: `npm run dev`, `npm run build`, `npm run lint`. Run `build` + `lint` before declaring a page done.

## Skills to use

- `design-taste-frontend` (taste) and `impeccable` — for every visual section: layout, typography, polish, critique.
- `marketing-site-dod` — before finishing any page and before launch (CWV, SEO, schema, consent, forms).
- `figaro` — convert/resize every image to webp before it goes into `public/`.
- `vercel:nextjs` / Next docs for framework questions.

## Design direction

Modern, minimalist, calm — but confident with the brand colors. Soft fades, light gradients, generous
whitespace, botanical/organic accents. Reference boards: `sources/design_patterns/Harmonia Psiho Center Brand Sheet.png`,
`design_elements.png`, `new-elements.png`, `page1.png`.

**Brand palette** (`sources/typography&color_palette/Harmonia_ColorPalette.pdf`) — define as `@theme` tokens:

| Token | Hex | Use |
|---|---|---|
| `olive` | `#64702F` | primary: CTAs, links, accents, dark sections |
| `lime` | `#D2DB95` | secondary: highlights, soft backgrounds, gradients |
| `ink` | `#221F1F` | text |
| white / `paper` | `#FFFFFF` / `#FCFDF8` | backgrounds |

Derived tints already defined in `app/globals.css`: `olive-700`, `olive-900`, `lime-200/100/50`, `ink-soft`.
Use those (and olive→lime fades, lime at low opacity) instead of inventing new hexes.
The old site's `#748350` / `#bdc885` are retired — always use the palette above. Check text contrast (WCAG AA):
lime is a background color, never text on white.

**Typography**: **Montserrat** only — headings (as on the old site) and body/UI. Load with `next/font/google`
(subsets `latin` + `latin-ext` for ro/hu diacritics). Build hierarchy with weight, size and tracking, not a second
family. Exception: **all headings (h1–h3) site-wide** use **Scotch Text** from the client's Adobe Fonts kit (`https://use.typekit.net/pyw0nyh.css`, linked in `app/layout.tsx`, weights 400/700). Scotch Text has no ă ș ț ő ű, so **Gelasio** (`next/font`, layout) is next in the stack and supplies only those glyphs. Rule in `app/globals.css`; `/v1` (old design, wrapped in `.design-v1`) is excluded and stays Montserrat-only.

**Assets**:
- Logos: `sources/logo/SVG/` (Primary / Secondary / Brandmark × Color, DGreen, LGreen, Black, White). Prefer SVG.
- Decorative elements: `sources/design_patterns/elements/` (botanical, lineart, landscape, shapes, texture, photo);
  `elements@4x/` for high-DPI sources. Optimize before use.
- Real photos of the clinic and team portraits: `sources/old_website/assets/img/` (`scenery/`, `avatars/`, `*-OG.webp`).
  Prefer real clinic/team photos over stock for hero and people sections.

## Responsive / mobile-first

- Write base styles for ~360px, then layer `sm:` / `md:` / `lg:` / `xl:` upward. Never design desktop and patch down.
- Fluid type and spacing (`clamp()`), no horizontal scroll, tap targets ≥ 44px, sticky/accessible mobile nav.
- Images via `next/image` with correct `sizes`; the hero image is the LCP element — `preload` (`priority` is deprecated
  in Next 16), no fade-in. SVG logos use `unoptimized`.

## Motion (GSAP)

- Sections stay Server Components and only carry `data-*` hooks; one client component per page runs all tweens
  (`components/motion.tsx` → `<PageMotion />` at the end of every page, so it re-runs on navigation; `data-reveal`, `data-parallax`, `data-count`, `data-cas-line`). Reuse it, don't add per-section islands.
- Above-the-fold start states go in CSS behind `.js` (set by the inline script in `app/layout.tsx`) +
  `prefers-reduced-motion: no-preference`, so nothing jumps on hydration and no-JS users see everything.
- Use `useGSAP` for cleanup and `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)` — reduced motion gets no movement.
- Animate only `transform`/`opacity`. Never hide the H1 or LCP image before a tween runs.
- Register ScrollTrigger once; keep effects subtle (fades, gentle reveals, parallax on decorative elements only).

## Content: Payload CMS

Content lives in Payload CMS (admin `/admin`; Postgres on Neon; uploads on Vercel Blob, local `media/` without a token).
Every text field is localized ro/en/hu with fallback to ro.

- `lib/content.ts` is the one loader: async cached getters (`getSite`, `getLocations`, `getTeam`, `getServices`, `getPrices`,
  `getFaq`, `getTests`, `getConditions`, `getSpecialist`, `getService`, `getLegal`, `getSlugs`) with `"use cache"` +
  `cacheTag(<collection>)`. Hooks in `payload/hooks/revalidate.ts` revalidate the tag on save. Server Components only.
  `navHrefs`/`legalHrefs` stay static UI. Extend that file, don't add loaders.
- Schema: `payload/collections/*.ts`, `payload/globals/site.ts`, `payload/fields.ts`. Admin theme: `admin-theme/`.
- Add a field: edit the collection, `npx payload migrate:create <name> --disable-transpile` (then change the value imports to
  `import { type MigrateUpArgs, type MigrateDownArgs, sql }`), `npm run generate:types`.
- Payload CLI always needs `--disable-transpile` (tsx crashes on Node 24).
- Local DB: Neon branch via `neon checkout <branch>` + `neon env pull` (writes `.env.local`; also needs `PAYLOAD_SECRET`).
  Branches created from the `neon.ts` policy expire after 7 days.
- `npm run seed`: one-time create-only bootstrap from `content/*.json`; fills only missing locales on existing rows,
  never overwrites. After the production seed the admin is the source of truth. See `docs/payload-handoff.md`.

## Code layout

- `components/` — shared: `header.tsx`, `footer.tsx`, `mobile-menu.tsx` (native popover), `ui.tsx` (`ButtonLink`, `TextLink`).
- `components/<page>/` — one file per section (e.g. `components/home/hero.tsx`), composed in `app/.../page.tsx`.
- Shape lock: **soft** (follows `sources/design_patterns/page1.png`). Buttons, tags and pills `rounded-full`; cards `rounded-2xl`;
  large panels, feature photos and bands `rounded-3xl`. White cards on paper get `shadow-soft` (token in `globals.css`), no border.
  Section labels use `<Eyebrow>` from `ui.tsx`. Circles for icon chips, number badges and icon-only buttons. One booking CTA label site-wide: **"Programează-te"**.
- Images in `public/images/{clinic,team,decor}`, logos in `public/brand/` (copied from `sources/`, optimized with figaro).

## Languages

Three locales, matching the old site: **ro** (default, at `/`), **en** (`/en/...`), **hu** (`/hu/...`).
Built with **next-intl** (`localePrefix: "as-needed"`, no browser-language redirect, no locale cookie):

- Routes live under `app/[locale]/` with RO folder names. Translated slugs (`/en/services`, `/hu/szolgaltatasok`, …)
  are the `pathnames` map in `i18n/routing.ts` — the one place to add a route. `proxy.ts` runs the next-intl middleware.
- Locale comes from the `[locale]` root param (`i18n/request.ts` reads `next/root-params`), so pages stay static.
- **All static UI text** goes in `messages/{ro,en,hu}.json` (one namespace per page/section). Server Components use
  `getTranslations`.
  Client components use `useTranslations` with only their namespaces passed down: site-wide ones via the layout
  provider (`A11y`, `Menu`, `Lang`), page forms via a nested `NextIntlClientProvider` + `pick()` (`lib/i18n.ts`).
- Internal links: `Link` / `getPathname` from `@/i18n/navigation`; dynamic routes as `{ pathname: "/servicii/[slug]", params }`.
- Metadata: `pageMetadata()` in `lib/metadata.ts` sets title, description, OG, canonical and hreflang (ro-RO / en / hu-HU + x-default → ro).
- `npm run check:i18n` — key parity across the three files + no Romanian left hardcoded in `app/`/`components/`. Run it with build + lint.
- `/v1` (old design) stays RO only.

## SEO — nothing from the old site gets lost

For every page we build, port from the matching old HTML file (ro, `en/`, `hu/`):
- `<title>`, meta description, OG title/description/image, canonical → Next `metadata` / `generateMetadata`.
- JSON-LD (`ProfessionalService`/`MedicalClinic`, `WebSite`, per-specialist `Person`/`Physician`) → `<script type="application/ld+json">` per the Next `json-ld.md` guide.
- hreflang alternates for all three languages.
- **301 redirects** from every old `.html` URL (all three languages — see `sitemap-ro.xml`, `en/sitemap-en.xml`,
  `hu/sitemap-hu.xml` and the file list) to its new route. Keep the mapping in one place.
- `app/sitemap.ts` and `app/robots.ts` generated from routes + Payload content.
- Old `.htaccess` forces `https://www.` but old canonicals/sitemaps use the non-www host — pick **one** host
  (default: `https://www.harmoniapsihocenter.ro`) and use it consistently in canonicals, sitemap, JSON-LD.
- Analytics: GTM container `GTM-KT5VXFTW`, loaded only after cookie consent (Consent Mode v2).
- One `<h1>` per page, semantic headings, descriptive alt text in the page's language.

## Hosting

**Vercel.** Forms use Server Actions (no PHP); email provider is chosen when we build the contact page.
Domain redirects (non-www → www) and the old-URL 301 map go in Next config / `vercel.ts`, not `.htaccess`.

## Open decisions (ask when we reach them)

- Booking flow for the "Időpontfoglalás" page (request form vs. external booking tool).

## Don't

- Don't copy the old Bootstrap/Font Awesome/line-awesome CSS or JS — rebuild with Tailwind.
- Don't hardcode content that belongs in Payload.
- Don't add dependencies for what Tailwind, CSS or a few lines of code can do.
- Don't publish anything from `sources/old_website/config/` (contains mail credentials).
