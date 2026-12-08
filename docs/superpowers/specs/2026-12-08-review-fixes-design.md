# Review fixes 2026-12-08 — design

Source: Google Doc "Visszajelzések az oldalról" (tabs Gellért and Zsuzsa). Gellért's points 1–19 are the
same as Zsuzsa's 1–19; Zsuzsa adds the CAS price labels (20), a team comparison with the clinic's
spreadsheet ("Harmonia csapat infók.xlsx") and ~150 Hungarian wording fixes.

## Decisions (user, 2026-12-08)

- Everything in one round, except the three new specialists (no photos or bios yet; "17 specialiști" stays).
- Founder surname is **Vajda** (the old site's URLs already used it). Profile slug `vaida-ildiko` → `vajda-ildiko`, 301 in `redirects.ts`.
- Both phone numbers at the top of every page, tappable.
- Romanian changes are translated to en/hu by us; where Gellért and Zsuzsa differ, Zsuzsa's text wins.
- Run the database script on production.

## Where the changes live

| What | Where |
|---|---|
| UI text (hero, CAS labels + footnote, question marks, team intro, Hungarian UI wording, city name) | `messages/{ro,en,hu}.json` |
| Services, FAQ, conditions, prices, locations, legal, team bios | `content/*.json` + database via `scripts/fix-content.ts` |
| Team data from the spreadsheet (names, roles, languages, locations, service membership) | same script, structural part |
| Phone bar | `components/header.tsx` |
| CAS footnote | `components/home/cas.tsx` |
| CES: "Pszichológiai tesztek" link removed, child-only consultation name | `app/[locale]/ces/page.tsx` |
| Hungarian "specialists" heading per service | ICU `select` in `Service.specialists` (keys use `_`, ICU rejects `-`) |

## Calls we made (check with the clinic)

- "Maluczán Boglárka" (married name) replaces "László Boglárka"; slug `maluczan-boglarka`, 301 from the old slug.
- "Crecan-Suciu Bianca" is unchanged: the doc names the difference but not which form is right.
- Maluczán Boglárka and Farcaș Sabina get "psihoterapeut" as in the spreadsheet; Maluczán's specialty still says
  "psihoterapie integrativă (în formare)". Laura Barariu loses "psihoterapeut (în supervizare)" (spreadsheet: only "psiholog clinician").
- Languages follow the spreadsheet literally (e.g. Fodor, Halmágyi, Joó, Köntés: Hungarian only).
- FAQ "Cât durează o consultație?" keeps the question; the answer no longer gives durations.
- Shared consent text in Hungarian is neutral ("a kérésem feldolgozásához") because the contact and booking forms share it.
