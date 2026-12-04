// One-off content fixes from the 2026-12-03 content audit (docs/superpowers/specs/2026-12-04-content-audit-fixes-design.md).
// Applies the same find/replace rules to content/*.json and to an already seeded database.
//   JSON only:  node scripts/fix-content.ts --json
//   JSON + DB:  npx payload run scripts/fix-content.ts --disable-transpile   (DATABASE_URL from env)
// Idempotent: a rule that no longer matches is reported and skipped. The CLI cannot bust the Next cache,
// so redeploy after a DB run. ponytail: delete this file once it has run on production.
import { readFileSync, writeFileSync } from "node:fs";

type Locale = "ro" | "en" | "hu";
type Rule = { c: string; l: Locale; find: string | RegExp; to: string; slug?: string; quiet?: boolean };

// British spelling for every English text (E2). Lowercase stems; the capitalised form is generated below.
const BRITISH: [string, string][] = [
  ["characterized", "characterised"], ["disorganized", "disorganised"], ["behavior", "behaviour"],
  ["personaliz", "personalis"], ["socializing", "socialising"], ["organizing", "organising"],
  ["specializ", "specialis"], ["counseling", "counselling"], ["counselor", "counsellor"],
  ["pediatric", "paediatric"], ["centered", "centred"], ["realize", "realise"],
  ["individualized", "individualised"], ["recognize", "recognise"], ["emphasize", "emphasise"],
  ["apnea", "apnoea"], ["training program ", "training programme "],
];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const british: Rule[] = ["team", "services", "conditions", "tests", "faq", "prices"].flatMap((c) =>
  BRITISH.flatMap(([a, b]) => [
    { c, l: "en" as const, find: new RegExp(`\\b${a}`, "g"), to: b, quiet: true },
    { c, l: "en" as const, find: new RegExp(`\\b${cap(a)}`, "g"), to: cap(b), quiet: true },
  ]),
);

const RULES: Rule[] = [
  // Romanian (R1–R12, R15)
  { c: "team", slug: "ioana-sabaciag", l: "ro", find: "sunt recunoscător să fac parte", to: "sunt recunoscătoare să fac parte" },
  { c: "team", slug: "fodor-noemi", l: "ro", find: "sunt angajat și conștiincios", to: "sunt angajată și conștiincioasă" },
  { c: "conditions", l: "ro", find: "puteți învăța să strategii", to: "puteți învăța strategii" },
  { c: "conditions", l: "ro", find: "manipulative sau evitate.", to: "manipulative sau evitante." },
  { c: "conditions", l: "ro", find: "o tulburare neurodezvoltare", to: "o tulburare de neurodezvoltare" },
  { c: "conditions", l: "ro", find: "gândirea, judecată și limbajul", to: "gândirea, judecata și limbajul" },
  { c: "conditions", l: "ro", find: /^Tulburări de vorbire și a limbajului$/, to: "Tulburări de vorbire și de limbaj" },
  { c: "conditions", l: "ro", find: /^Tulburări de panică$/, to: "Tulburarea de panică" },
  { c: "team", slug: "vaida-ildiko", l: "ro", find: "Secției de Psihiatrie al Spitalului", to: "Secției de Psihiatrie a Spitalului" },
  { c: "team", slug: "vaida-ildiko", l: "ro", find: "lucrez ca și medic specialist", to: "lucrez ca medic specialist" },
  { c: "team", slug: "vaida-ildiko", l: "ro", find: "cu experiență în ambulatorul de specialitate cât și în cadrul clinic", to: "cu experiență atât în ambulatoriul de specialitate, cât și în mediul clinic" },
  { c: "team", slug: "vaida-ildiko", l: "ro", find: "încerc să tratez oameni nu numai boli", to: "încerc să tratez oameni, nu doar boli" },
  { c: "team", slug: "crecan-suciu-bianca", l: "ro", find: "stimulare magnetică transcerebrală", to: "stimulare magnetică transcraniană" },
  { c: "team", slug: "crecan-suciu-bianca", l: "ro", find: "cât și ambulatoriu", to: "cât și în ambulatoriu" },
  { c: "team", slug: "crecan-suciu-bianca", l: "ro", find: "Spitalului Clinic de Urgență Cluj-Napoca", to: "Spitalului Clinic Județean de Urgență Cluj-Napoca" },
  { c: "team", slug: "kontes-tunde-beata", l: "ro", find: "fiecare partener să învețe", to: "fiecare client să învețe" },
  { c: "team", slug: "kontes-tunde-beata", l: "ro", find: "care îi fac capabili", to: "care îl fac capabil" },
  { c: "team", slug: "kontes-tunde-beata", l: "ro", find: "Ca sesiuni de grup, aș menționa", to: "Dintre sesiunile de grup, aș menționa" },
  { c: "team", slug: "bunduc-nicoleta", l: "ro", find: "planuri de tratament individualizat ", to: "planuri de tratament individualizate " },
  { c: "team", slug: "bunduc-nicoleta", l: "ro", find: "TSA etc)", to: "TSA etc.)" },
  { c: "team", slug: "simonfi-kinga", l: "ro", find: "în familiile lor, în comunitățile mai înguste și mai largi.", to: "în familie, în comunitatea apropiată și în societate." },
  // Hungarian (H1–H10)
  { c: "prices", l: "hu", find: "Pszichiátriai kontroll 30 napon belül", to: "Pszichiátriai kontroll 30 nap után" },
  { c: "team", slug: "vaida-ildiko", l: "hu", find: "Azóta Pszichiáter szakorvosként", to: "Azóta pszichiáter szakorvosként" },
  { c: "team", slug: "vaida-ildiko", l: "hu", find: "széleskörű", to: "széles körű" },
  { c: "team", slug: "vaida-ildiko", l: "hu", find: "Kolozsvári Megyei Sürgősségi Klinikai Kórház", to: "Kolozs Megyei Sürgősségi Klinikai Kórház" },
  { c: "team", slug: "kontes-tunde-beata", l: "hu", find: "minden partner elsajátítsa", to: "minden kliens elsajátítsa" },
  { c: "team", slug: "kontes-tunde-beata", l: "hu", find: "tegye azokat gondolkodási módokat", to: "tegye azokat a gondolkodási módokat" },
  { c: "team", slug: "kontes-tunde-beata", l: "hu", find: "amelyek képessé tesznek", to: "amelyek képessé teszik őt" },
  { c: "team", slug: "kontes-tunde-beata", l: "hu", find: "Magam empatikus", to: "Magamat empatikus" },
  { c: "conditions", l: "hu", find: ", jelentősen javíthatva életminőségükön.", to: ", és jelentősen javíthatják életminőségüket." },
  { c: "conditions", l: "hu", find: "A szorongásos páciensek jellemzően elkerülik", to: "A szorongással küzdők gyakran kerülik" },
  { c: "conditions", l: "hu", find: "Vannak azonban hatékony kezelések a szorongás kezelésére.", to: "A szorongás ugyanakkor hatékonyan kezelhető." },
  { c: "team", slug: "nistor-raluca", l: "hu", find: "értékes hozzájárulást kölcsönöz a világunknak", to: "értékes módon járul hozzá a világhoz" },
  { c: "team", slug: "farcas-sabina", l: "hu", find: "valóban látva van olyannak, amilyen", to: "valóban olyannak látják, amilyen" },
  { c: "team", slug: "crecan-suciu-bianca", l: "hu", find: "Később elnyertem az egyetemi adjunktusi címet a Pszichiátria és Gyermekpszichiátria Tanszéken", to: "Később egyetemi tanársegéd lettem a Pszichiátria és Gyermekpszichiátria Tanszéken" },
  { c: "conditions", l: "hu", find: "A depresszió egy létező és súlyos állapot", to: "A depresszió valódi és súlyos betegség" },
  { c: "team", slug: "vekony-henrietta-eva", l: "hu", find: "mesterképzést végeztem", to: "mesterképzést teljesítettem" },
  // English (H1, R8, E1–E3)
  { c: "prices", l: "en", find: "Psychiatric check-up in 30 days", to: "Psychiatric follow-up after 30 days" },
  { c: "conditions", l: "en", find: "addicts can learn", to: "people with addictions can learn" },
  { c: "conditions", l: "en", find: /\beg\./g, to: "e.g." },
  { c: "conditions", l: "en", find: /^Sleep disorder$/, to: "Sleep disorders" },
  { c: "conditions", l: "en", find: "intense and recurrent episodes of intense fear", to: "recurrent episodes of intense fear" },
  { c: "team", slug: "vaida-ildiko", l: "en", find: "medicinal therapy", to: "medication" },
  { c: "team", slug: "vaida-ildiko", l: "en", find: "participated in the anti-covid fight", to: "took part in the COVID-19 response" },
  { c: "team", slug: "vaida-ildiko", l: "en", find: "I try to treat people not only diseases", to: "I try to treat people, not just diseases" },
  // P2: supervised / in-training status
  { c: "team", slug: "laura-barariu", l: "ro", find: /^Psiholog clinician, psihoterapeut$/, to: "Psiholog clinician, psihoterapeut (în supervizare)" },
  { c: "team", slug: "laura-barariu", l: "en", find: /^Clinical psychologist, psychotherapist$/, to: "Clinical psychologist, psychotherapist (under supervision)" },
  { c: "team", slug: "laura-barariu", l: "hu", find: /^Klinikai pszichológus, pszichoterapeuta$/, to: "Klinikai pszichológus, pszichoterapeuta (szupervízió alatt)" },
  { c: "team", slug: "laszlo-boglarka", l: "ro", find: /^Psihoterapie integrativă pentru copii și adolescenți$/, to: "Psihoterapie integrativă pentru copii și adolescenți (în formare)" },
  { c: "team", slug: "laszlo-boglarka", l: "en", find: /^Integrative psychotherapy for children and adolescents$/, to: "Integrative psychotherapy for children and adolescents (in training)" },
  { c: "team", slug: "laszlo-boglarka", l: "hu", find: /^Integratív pszichoterápia gyermekeknek és serdülőknek$/, to: "Integratív pszichoterápia gyermekeknek és serdülőknek (képzésben)" },
  { c: "team", slug: "cristina-szekely", l: "ro", find: /^Psihoterapie familială sistemică$/, to: "Psihoterapie familială sistemică (sub supervizare)" },
  { c: "team", slug: "cristina-szekely", l: "en", find: /^Systemic family psychotherapy$/, to: "Systemic family psychotherapy (under supervision)" },
  { c: "team", slug: "cristina-szekely", l: "hu", find: /^Szisztémás családterápia$/, to: "Szisztémás családterápia (szupervízió alatt)" },
  // P3: stigmatising wording
  { c: "conditions", l: "ro", find: "comportament bizar", to: "comportament dezorganizat" },
  { c: "conditions", l: "hu", find: "a bizarr viselkedés", to: "a dezorganizált viselkedés" },
  { c: "conditions", l: "en", find: "bizarre behavior", to: "disorganised behaviour" },
  ...british,
];

const hits = new Map<Rule, number>();
const apply = (s: string, c: string, l: Locale, slug?: string) => {
  for (const r of RULES) {
    if (r.c !== c || r.l !== l || (r.slug && r.slug !== slug)) continue;
    const re = typeof r.find === "string" ? new RegExp(r.find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g") : r.find;
    const n = s.match(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g"))?.length ?? 0;
    if (!n) continue;
    hits.set(r, (hits.get(r) ?? 0) + n);
    s = s.replace(re, () => r.to);
  }
  return s;
};

// 1. content/*.json. Find changed strings on the parsed rows, then swap their JSON-encoded form in the raw text,
// so the file keeps its own formatting. Every raw occurrence of a changed string must be one of the matched values.
const LOCALES: Locale[] = ["ro", "en", "hu"];
for (const c of [...new Set(RULES.map((r) => r.c))]) {
  const file = `content/${c}.json`;
  let raw = readFileSync(file, "utf8");
  const swaps: [string, string][] = [];
  const walk = (v: unknown, slug?: string): void => {
    if (Array.isArray(v)) return v.forEach((x) => walk(x, slug));
    if (!v || typeof v !== "object") return;
    const o = v as Record<string, unknown>;
    if (LOCALES.every((l) => typeof o[l] === "string"))
      for (const l of LOCALES) {
        const nv = apply(o[l] as string, c, l, slug);
        if (nv !== o[l]) swaps.push([JSON.stringify(o[l]), JSON.stringify(nv)]);
      }
    // oldUrls also has ro/en/hu keys but holds redirect sources, not text.
    else for (const [k, x] of Object.entries(o)) if (k !== "oldUrls") walk(x, slug);
  };
  (JSON.parse(raw) as Record<string, unknown>[]).forEach((row) => walk(row, row.slug as string | undefined));
  // The same short string (e.g. a specialty) may appear in several rows: swap all, but only if every occurrence was matched.
  for (const [a, b] of new Map(swaps)) {
    const n = raw.split(a).length - 1;
    const want = swaps.filter(([x]) => x === a).length;
    if (n !== want) throw new Error(`${file}: ${n} occurrences, ${want} matched: ${a.slice(0, 80)}`);
    raw = raw.replaceAll(a, () => b);
  }
  JSON.parse(raw);
  writeFileSync(file, raw);
}
const report = (where: string) => {
  for (const r of RULES) if (!hits.get(r) && !r.quiet) console.log(`${where}: no match  ${r.c}/${r.slug ?? "*"}/${r.l}  ${String(r.find)}`);
  console.log(`${where}: ${[...hits.values()].reduce((a, b) => a + b, 0)} replacement(s)`);
  hits.clear();
};
report("json");

// 2. Database (only under `payload run`).
if (!process.argv.includes("--json")) {
  const { getPayload } = await import("payload");
  const { default: config } = await import("../payload.config.ts");
  // ponytail: runtime collection names -> loosely typed Local API, as in seed.ts
  const payload = (await getPayload({ config })) as unknown as {
    find: (a: Record<string, unknown>) => Promise<{ docs: Record<string, unknown>[] }>;
    update: (a: Record<string, unknown>) => Promise<unknown>;
  };
  const SKIP = new Set(["id", "slug", "key", "createdAt", "updatedAt"]);
  for (const c of [...new Set(RULES.map((r) => r.c))])
    for (const l of LOCALES) {
      const { docs } = await payload.find({ collection: c, locale: l, fallbackLocale: false, depth: 0, limit: 0, pagination: false });
      for (const doc of docs) {
        const slug = doc.slug as string | undefined;
        const data: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(doc)) {
          if (SKIP.has(k)) continue;
          if (typeof v === "string") {
            const nv = apply(v, c, l, slug);
            if (nv !== v) data[k] = nv;
          } else if (Array.isArray(v) && v.every((row) => row && typeof row === "object" && "id" in row)) {
            let changed = false;
            const rows = v.map((row: Record<string, unknown>) =>
              Object.fromEntries(Object.entries(row).map(([rk, rv]) => {
                if (rk === "id" || typeof rv !== "string") return [rk, rv];
                const nv = apply(rv, c, l, slug);
                if (nv !== rv) changed = true;
                return [rk, nv];
              })),
            );
            if (changed) data[k] = rows;
          }
        }
        if (Object.keys(data).length) {
          await payload.update({ collection: c, id: doc.id, locale: l, data });
          console.log(`db: ${c} ${slug ?? doc.id} (${l}): ${Object.keys(data).join(", ")}`);
        }
      }
    }
  report("db");
  process.exit(0);
}
