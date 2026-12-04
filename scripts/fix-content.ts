// One-off content fixes (review round) from the 2026-12-03 content audit (docs/superpowers/specs/2026-12-04-content-audit-fixes-design.md).
// Applies the same find/replace rules to content/*.json and to an already seeded database.
//   JSON only:  node scripts/fix-content.ts --json
//   JSON + DB:  npx payload run scripts/fix-content.ts --disable-transpile   (DATABASE_URL from env)
// Idempotent: a rule that no longer matches is reported and skipped. The CLI cannot bust the Next cache,
// so redeploy after a DB run. ponytail: delete this file once it has run on production.
import { readFileSync, writeFileSync } from "node:fs";

type Locale = "ro" | "en" | "hu";
type Rule = { c: string; l: Locale; find: string | RegExp; to: string; slug?: string };

const RULES: Rule[] = [
  // Review round: grammar and wording
  { c: "conditions", l: "ro", find: "ADHD, sau Tulburarea de Deficit de Atenție și Hiperactivitate, este", to: "ADHD, sau tulburarea cu deficit de atenție și hiperactivitate, este" },
  { c: "conditions", l: "ro", find: "vieții Dvs.", to: "vieții dumneavoastră." },
  { c: "conditions", l: "en", find: "both at school, home, and the workplace", to: "at school, at home and at work" },
  { c: "team", l: "ro", find: "ambulatorul de psihiatrie", to: "ambulatoriul de psihiatrie" },
  { c: "team", slug: "cristina-szekely", l: "ro", find: "Psihoterapie familială sistemică (sub supervizare)", to: "Psihoterapie familială sistemică (în supervizare)" },
  { c: "team", l: "hu", find: "amelyek magukba foglalják", to: "amelyek magukban foglalják" },
  { c: "team", l: "hu", find: "és Pozitív Pszichoterápiás képzésben is részesültem", to: "és pozitív pszichoterápiás képzést is elvégeztem" },
  { c: "team", l: "hu", find: "Mint pszichiáter és pszichoterapeuta,", to: "Pszichiáterként és pszichoterapeutaként" },
  { c: "team", l: "en", find: "since 2001 until now", to: "since 2001" },
  { c: "team", l: "en", find: "Speech therapist teacher with", to: "Speech therapy teacher with" },
  { c: "team", l: "en", find: "the needs of the patient and his family", to: "the needs of patients and their families" },
  { c: "team", l: "en", find: "the right to practice under supervision", to: "the right to practise under supervision" },
  { c: "team", l: "en", find: "the Targu-Mures Faculty of Medicine and Pharmacy", to: "the University of Medicine and Pharmacy of Târgu Mureș" },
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
  for (const r of RULES) if (!hits.get(r)) console.log(`${where}: no match  ${r.c}/${r.slug ?? "*"}/${r.l}  ${String(r.find)}`);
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

  // K2–K4: the legal pages are rewritten, so replace them whole from content/legal.json.
  // ro first (new section rows), then en/hu reuse the new row ids, as in seed.ts.
  type L = Record<Locale, string>;
  type Doc = { slug: string; title: L; intro: L; sections: { heading: L; body: L }[] };
  const legal = JSON.parse(readFileSync("content/legal.json", "utf8")) as Doc[];
  for (const d of legal) {
    const { docs } = await payload.find({ collection: "legal", where: { slug: { equals: d.slug } }, limit: 1, depth: 0 });
    if (!docs[0]) throw new Error(`legal ${d.slug} not found`);
    const id = docs[0].id;
    const data = (l: Locale) => ({ title: d.title[l], intro: d.intro[l], sections: d.sections.map((s) => ({ heading: s.heading[l], body: s.body[l] })) });
    const ro = (await payload.update({ collection: "legal", id, locale: "ro", data: data("ro") })) as { sections: { id: string }[] };
    for (const l of ["en", "hu"] as const) {
      const x = data(l);
      await payload.update({ collection: "legal", id, locale: l, data: { ...x, sections: x.sections.map((s, i) => ({ ...s, id: ro.sections[i].id })) } });
    }
    console.log(`db: legal ${d.slug} replaced (${d.sections.length} sections)`);
  }
  process.exit(0);
}
