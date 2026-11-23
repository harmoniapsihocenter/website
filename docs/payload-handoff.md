# Payload CMS handoff — content still Romanian only

Status after the i18n step (2026-11-23). All static UI text is translated in `messages/{ro,en,hu}.json`.
The content below lives in `content/*.json`, is **unchanged**, and is **RO only**. Every translatable field already has
the shape `{ "ro": "...", "en"?: "...", "hu"?: "..." }`, read through `t(value, locale)` in `lib/content.ts`, which
falls back to `ro`. Pages under `/en` and `/hu` therefore show these fields in Romanian until Payload provides them.

Import plan: seed Payload from these files (the `ro` values), then fill `en`/`hu` from the old-site pages listed.

| File | Translatable fields (RO only today) | Old-site EN/HU source for the translation |
|---|---|---|
| `team.json` (17) | `role`, `bio`, `specialties[]` | One page per person: `sources/old_website/en/<name>-en.html`, `sources/old_website/hu/<name>-*-hu.html` (e.g. `en/psihiatru-vajda-ildiko-en.html`, `hu/vajda-ildiko-pszichiater-hu.html`). The RO page is in `oldUrl`. |
| `services.json` (6) | `title`, `summary`, `imageAlt`, `intro`, `forWhom[]`, `steps[]` | `en/psychiatric-logopedic-psychotherapy-services-cluj-en.html`, `hu/harmonia-psihocenter-szolgaltatasok.html` |
| `conditions.json` | `title`, `text` | Same services pages (conditions list: Stress/Depression/… and Stressz/Depresszió/…) |
| `faq.json` | `q`, `a` | `en/info-harmonia-psihocenter-en.html`, `hu/tudnivalok-harmonia-psihocenter.html` (partial match) |
| `tests.json` | `full`, `purpose`, `forWhom`, `how`, `by` | None (new content) |
| `prices.json` | `name` | `en/psychiatric-consultation-session-prices-en.html`, `hu/konzultacio-terapia-arlista.html` |
| `locations.json` | `name`, `street`, `photoAlt` | Footer/contact of any EN/HU page (`en/contact-harmonia-psihocenter-en.html`, `hu/kapcsolat-harmonia-psihocenter-hu.html`) |
| `legal.json` | `title`, `intro`, `sections[].heading`, `sections[].body` | `en/privacy-en.html`, `en/cookies-en.html` (old EN pages are RO text), `hu/adatvedelmi-szabalyzat-hu.html`, `hu/sutik.html`, `hu/ASZF-hu.html` |
| `site.json` | `hours`, `nav[].label`, `legal[].label` | **Not used any more** — the UI reads these from `messages/*` (`Common.hours`, `Nav.*`). Drop them when moving to Payload. |

Notes for the Payload step:

- **Slugs.** `[slug]` routes use the JSON `slug` in every locale (`/en/services/psihoterapie`, `/hu/csapat/vaida-ildiko`).
  If Payload adds localized slugs, extend `i18n/routing.ts` only for the section prefix; the `[slug]` value comes from the CMS.
- **Team grouping** on `/echipa` matches on the RO `role` text (`app/[locale]/echipa/page.tsx`). Replace with a category field.
- **Booking options** for CES/CAS are UI strings (`messages BookingPage.optionCes/optionCas`); service options come from `services.json`.
- **301 redirects.** Each person needs the old EN and HU URLs too (today only RO `oldUrl`), for the old-URL redirect map.
- **Never** import anything from `sources/old_website/config/` (mail credentials).
