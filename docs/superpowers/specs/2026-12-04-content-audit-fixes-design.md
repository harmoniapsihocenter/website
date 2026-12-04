# Content audit fixes — design

Source: `Harmonia_weboldal_hibalista.docx` (Drive, content audit of the preview deploy, 2026-12-03).
40 findings: 5 critical (K), 13 important, 19 minor, 3 to confirm with the clinic (D).
Item IDs below (K1, R3, H8 …) are the audit's IDs.

## Intent

Fix every finding in the audit in all three locales, at the place the text actually lives, so the
fix survives the next seed / deploy. Get the open facts (D items, name spelling, legal texts) from
the clinic before launch.

## Where the text lives

| Location | What | How a fix reaches the live site |
|---|---|---|
| `messages/{ro,en,hu}.json` | static UI text, page titles, About/home copy, AI-image caption | commit + deploy |
| `content/*.json` → Payload | team bios, services, conditions, prices, FAQ, legal pages | see "Payload content" below |
| `app/`, `components/` | rendering logic | commit + deploy |

### Payload content

`npm run seed` is create-only: it never overwrites an existing row. So an edit in `content/*.json`
alone does not change a database that is already seeded. For each Payload fix:

1. Edit `content/*.json` (keeps the seed source correct for new branches).
2. Apply the same edit to every seeded database (preview Neon branch, production) with a one-off
   script `scripts/fix-content.ts` (`payload run … --disable-transpile`): a list of
   `{ collection | global, slug, locale, find, replace }`, applied with the Payload local API.
   It is idempotent (a `find` that no longer matches is skipped and logged), so it can run on
   preview first, then production. The revalidate hooks refresh the cache on save.
3. Delete the script after it has run on production (the admin is the source of truth after that).

ponytail: a find/replace list, not a generic migration tool. Hand edits in `/admin` are the fallback
if the script fails on a rich-text field.

## Fixes

### 1. Code / UI messages

- **K1 — consultation languages** (`messages/*.json` → `Languages`). Root cause: the namespace is
  transposed — each locale file holds the name of *its own* language in three languages, instead of
  the three language names in its own language. `app/[locale]/echipa/[slug]/page.tsx:106` is
  correct. Fix:
  - ro: `ro: "Română", hu: "Maghiară", en: "Engleză"`
  - hu: `ro: "román", hu: "magyar", en: "angol"`
  - en: `ro: "Romanian", hu: "Hungarian", en: "English"`
  - Then confirm each specialist's `languages` in `content/team.json` / Payload with the clinic (also
    closes **D3**: at least one psychotherapist must list `en`).
- **R14 — titles**: ro price-page title → „Prețurile ședințelor de psihoterapie și ale
  consultațiilor”; home title „Centru de igienă mentală Cluj-Napoca” → „Centru de sănătate mintală
  Cluj-Napoca”; en „Mental Hygiene Center” → „Mental Health Centre”. Same wording in the About text.
- **K3 (title)** — `Termene și condiții` → `Termeni și condiții` (`messages/ro.json`,
  `app/[locale]/termeni-si-conditii/page.tsx`).
- **K5 — founder names** (`messages/*.json`, `components/home/about.tsx`, `content/team.json`,
  `content/services.json`, `content/legal.json`): one official spelling (clinic to confirm; current
  majority is **Vaida**). Name order: ro/hu family-first („Dr. Vaida Ildikó”), en given-first
  („Dr. Ildikó Vaida”). Same for „Vaida István Gellért”. Includes legal pages and JSON-LD.
- **P1 — About copy** (`messages/*.json` About/home statement, 3 locales): drop „medici / orvosok /
  doctors” as the label for the whole team and drop the „fast/efficient recovery” promise. Use the
  audit's wording: „Szakembereink – pszichiáterek, pszichológusok, pszichoterapeuták és logopédusok –
  tapasztalattal és korszerű módszerekkel támogatják pácienseiket.” + ro/en equivalents.
- **R13 — CAS vs CNAS** (`messages/*.json`, `components/home/cas.tsx`, `components/price-list.tsx`,
  `content/faq.json`): use **CAS** everywhere on the new design; explain it once on the CAS page
  („Casa de Asigurări de Sănătate Cluj”). `components/v1/` stays untouched (frozen old design).
- **P4 — AI hero image**: replace with a real clinic photo from `sources/old_website/assets/img/scenery/`
  (figaro → webp, keep it the preloaded LCP image), remove the `aiImage` caption key from all three
  message files. Same for the „Descoperiți lumea din spatele ușilor noastre” block if it uses an AI image.

### 2. Legal pages (Payload `legal`, `content/legal.json`) — K2, K3, K4

The three current texts are third-party templates. Patching them is not enough: they need new text.

- **K2 — cookie policy**: rewrite for Harmonia Psihocenter SRL. Today the site sets no analytics
  cookies (no GTM/consent banner exists yet), so list only what is actually set (strictly necessary;
  the admin session cookie is not visitor-facing). Remove the Sud-Muntenia agency, the
  `generator_machete_*` cookies and the „Resetare cookie-uri” reference. When GTM + Consent Mode v2 is
  built, add a „Setări cookie” footer link and the GA cookies in the same change.
- **K3 — terms**: replace the web-shop terms with terms for a healthcare provider: booking,
  cancellation / no-show, payment, CAS-covered services, liability, contact. Fix the GDPR reference
  (2016/679; drop Legea 677/2001), remove `vi_gellert@yahoo.com` and „mail @ HARMONIA PSIHOCENTER.ro”;
  one official data-protection contact (default `harmoniapsihocenter@gmail.com`, from `site.email`).
- **K4 — privacy policy**: rewrite with diacritics. Cover: what the contact and booking forms collect
  (`app/[locale]/programare/actions.ts`, `components/contact-form.tsx`), legal basis (incl. GDPR
  art. 9 for health data), retention, processors (Vercel, Neon, Vercel Blob, email provider),
  rights, contact. Remove newsletter, account and payment-processor template lines.
- Who writes them: the clinic's lawyer, or Claude drafts and the lawyer approves. **Do not launch
  before approval.** All three locales follow the approved ro text.

### 3. Payload content — language fixes

Applied through `content/*.json` + `scripts/fix-content.ts` (see above). Exact replacements are in
the audit; listed here with their file.

| ID | File | Locale | Fix |
|---|---|---|---|
| R1 | team (ioana-sabaciag) | ro | „recunoscător” → „recunoscătoare” |
| R2 | team (fodor-noemi) | ro | „angajat și conștiincios” → „angajată și conștiincioasă” |
| R3 | conditions (panică) | ro | „puteți învăța să strategii” → „puteți învăța strategii” |
| R4 | conditions (personalitate) | ro | „evitate” → „evitante” |
| R5 | conditions (ADHD) | ro | „tulburare neurodezvoltare” → „tulburare de neurodezvoltare” |
| R6 | conditions (cognitive) | ro | „judecată” → „judecata” |
| R7 | conditions | ro | title → „Tulburări de vorbire și de limbaj” |
| R8 | conditions | ro, en | title → „Tulburarea de panică” / „Panic disorder” |
| R9 | team (vaida-ildiko) | ro | 4 fixes per audit („a Spitalului”, „ca medic specialist”, „atât … cât și în mediul clinic”, „oameni, nu doar boli”) |
| R10 | team (crecan-suciu-bianca) | ro | „transcerebrală” → „transcraniană”; „cât și în ambulatoriu”; hospital name → confirm |
| R11 | team (kontes-tunde-beata) | ro | „partener” → „client”; „care îl fac capabil”; „Dintre sesiunile de grup” + native-speaker review |
| R12 | team (bunduc-nicoleta) | ro | „individualizate”; „etc.)” |
| R15 | team (simonfi-kinga) | ro | „în familie, în comunitatea apropiată și în societate” |
| H1 | prices (+ legal?, faq) | hu, en | „kontroll 30 napon belül” → „kontroll 30 nap után”; „check-up in 30 days” → „follow-up after 30 days” |
| H2 | team (vaida-ildiko) | hu | „pszichiáter szakorvosként”; „széles körű”; one hospital name |
| H3 | team (kontes-tunde-beata) | hu | „azokat a gondolkodási módokat … képessé teszik őt”; „Magamat”; „kliens” |
| H4 | conditions (bipoláris) | hu | „és jelentősen javíthatják életminőségüket” |
| H5 | conditions (szorongás) | hu | „A szorongással küzdők gyakran kerülik…”; „A szorongás ugyanakkor hatékonyan kezelhető.” |
| H6 | team (nistor-raluca) | hu | „értékes módon járul hozzá a világhoz” |
| H7 | team (farcas-sabina) | hu | „valóban olyannak látják, amilyen” |
| H8 | team (crecan-suciu-bianca) | hu | „egyetemi tanársegéd lettem a … Tanszéken” |
| H9 | conditions (depresszió) | hu | „valódi és súlyos betegség” |
| H10 | team (vekony-henrietta-eva) | hu | second „végeztem” → „teljesítettem” |
| E1 | conditions (addictions) | en | „addicts” → „people with addictions” |
| E2 | conditions, services | en | „e.g.”; British spelling throughout (paediatric, personalised, behaviour, characterised); „Sleep disorders”; „recurrent episodes of intense fear” |
| E3 | team (vaida-ildiko) | en | „medication”; „took part in the COVID-19 response”; „people, not just diseases” |
| P2 | team (laura-barariu, laszlo-boglarka, cristina-szekely) | all | role / specialty shows supervised status: „psihoterapeut (în supervizare)”, „psihoterapie integrativă (în formare)” — confirm with each specialist |
| P3 | conditions (schizofrenie) | all | „bizar” → „dezorganizat” / „dezorganizált” / „disorganised” |

The H1 match in `content/legal.json` is the privacy text's „30 napon belül” reply deadline — that one
is correct and stays.

### 4. Confirm with the clinic (D)

- **D1**: home visit in Cluj-Napoca vs. Cluj county — both 500 lei. Correct?
- **D2**: wheelchair ramp — which location(s)? Update the FAQ per location.
- **D3**: closed by K1 + the per-specialist languages confirmation.
- Also: official founder name spelling (K5), hospital name (R10), specialist languages (K1),
  supervised status (P2), legal texts author (K2–K4).

## Order

1. K1 (code + check), R14, K3 title, R13, P1 — messages only, one commit.
2. `content/*.json` language fixes (section 3) + `scripts/fix-content.ts`; run on preview, check pages.
3. After clinic answers: K5, D1, D2, P2, R10 hospital, team languages.
4. Legal rewrite (K2–K4) after lawyer approval.
5. P4 photo swap.

## Verification

- `npm run check:i18n`, `npm run check:content`, `npm run lint`, `npm run build`.
- Grep for leftovers: `Vajda|Vaida` (one spelling only), `CNAS` (outside `components/v1/`),
  `igienă|Hygiene`, `generator_machete`, `yahoo`, `bizar`, `addicts`, `30 napon belül` (prices),
  `Imagine generată`.
- Open on preview: one profile per locale (languages list), `/preturi`, `/servicii`, the three legal
  pages per locale, home page hero at 375 / 768 / 1280 px after P4.

## Out of scope

- `/v1` (frozen old design).
- A cookie consent banner / GTM — separate task; K2 only removes the false references now.

## Status (2026-12-04)

Done (code, `content/*.json` and the production database):

- K1, R1–R15, H1–H10, E1–E3, P1–P3, R13 (incl. FAQ), R14, D3 (Köntes Tünde Beáta lists English).
- K5: **Vaida** everywhere (team name and profile slug already used it); ro/hu family-first, en given-first.
  The team `name` field is not localized, so profile headings stay „Dr. Vaida Ildikó” in English too.
- K2–K4: the three legal pages are rewritten for the clinic (drafts, see below). The booking consent checkbox now
  names health data explicitly (GDPR art. 9).
- 301 map for every old `.html` URL: `redirects.ts`.

Defaults chosen without the clinic — confirm before launch:

- K5 spelling „Vaida” (not „Vajda”).
- R10 hospital name: Spitalul Clinic Județean de Urgență Cluj-Napoca / Kolozs Megyei Sürgősségi Klinikai Kórház.
- P2 wording: „(în supervizare)”, „(în formare)”, „(sub supervizare)”.
- Legal texts: 12-month retention for booking requests and messages, „at least 24 hours” cancellation notice,
  payment at the clinic after the consultation, processors Vercel / Neon / email provider. **A lawyer must approve
  the three texts before launch.**

Open:

- P4: no high-resolution real clinic photo exists (largest is 763 px wide); the AI hero image and its label stay
  until the clinic sends photos.
- D1 (home-visit price, Cluj-Napoca vs. county) and D2 (ramp per location): need the clinic's answer.
- Specialist languages (K1): confirm the list per specialist.

### Review round (4 subagents: coverage + code, Romanian, Hungarian + English, rendered pages + redirects)

Applied: legal texts (no ANPC/SAL — it does not cover health services; complaints to DSP Cluj / professional
colleges; Gmail listed as a recipient; health data sent through the contact form; required fields notice;
Law 46/2003; payment methods incl. online sessions; Hungarian legal terms), CAS wording „poate fi decontată”,
About text in Romanian, „paediatric” in English, grammar fixes in team and condition texts.

Not applied, on purpose:

- P2 status in the `role` of cristina-szekely and laszlo-boglarka: their supervision / training is about
  psychotherapy only; their main title (paediatric psychiatrist, clinical psychologist) is full. The status is
  on the psychotherapy specialty.
- Laura Barariu's Hungarian bio is a different, longer text than ro/en — the specialist should confirm which is
  current.
- Hungarian „mentálhigiénés központ” stays (correct in Hungarian; the audit named only ro/en).
- Old sitemap URLs: redirect them once `app/sitemap.ts` exists (there is no sitemap yet).
