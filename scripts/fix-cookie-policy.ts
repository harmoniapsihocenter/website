// One-off: the cookie and privacy policies now describe CookieScript, Google Analytics 4 and Google Ads (GTM went live).
// Replaces those two `legal` docs in the database with content/legal.json, but only if the database still holds the
// text of the previous commit (content/legal.json at HEAD~ is passed in as OLD_LEGAL), so admin edits are never lost.
//   OLD_LEGAL=<path> npx payload run scripts/fix-cookie-policy.ts --disable-transpile   (DATABASE_URL from env)
// Idempotent: a doc that already matches the new text is skipped. Redeploy after the run (the CLI cannot bust the
// Next cache). ponytail: delete this file once it has run on production.
import { readFileSync } from "node:fs";
import { getPayload } from "payload";
import config from "../payload.config.ts";

type Locale = "ro" | "en" | "hu";
type L = Record<Locale, string>;
type Doc = { slug: string; title: L; intro: L; sections: { heading: L; body: L }[] };
type DbDoc = { id: string | number; sections: { id: string; heading: string; body: string }[] };

const SLUGS = ["politica-de-cookie", "politica-de-confidentialitate"];
const LOCALES: Locale[] = ["ro", "en", "hu"];
const load = (f: string) => JSON.parse(readFileSync(f, "utf8")) as Doc[];
const next = load("content/legal.json");
const prev = load(process.env.OLD_LEGAL ?? "");
const bodies = (d: Doc, l: Locale) => JSON.stringify(d.sections.map((s) => [s.heading[l], s.body[l]]));

// ponytail: runtime collection name -> loosely typed Local API, as in seed.ts
const payload = (await getPayload({ config })) as unknown as {
  find: (a: Record<string, unknown>) => Promise<{ docs: DbDoc[] }>;
  update: (a: Record<string, unknown>) => Promise<DbDoc>;
};

// Check every doc before writing any, so a hand-edited doc stops the run with nothing changed.
const todo: { slug: string; id: DbDoc["id"]; want: Doc }[] = [];
for (const slug of SLUGS) {
  const want = next.find((d) => d.slug === slug)!;
  const old = prev.find((d) => d.slug === slug)!;
  const state: Record<Locale, "old" | "new"> = { ro: "old", en: "old", hu: "old" };
  let id: DbDoc["id"] = "";
  for (const l of LOCALES) {
    const { docs } = await payload.find({ collection: "legal", where: { slug: { equals: slug } }, locale: l, fallbackLocale: false, limit: 1, depth: 0 });
    if (!docs[0]) throw new Error(`legal ${slug} not found`);
    id = docs[0].id;
    const have = JSON.stringify(docs[0].sections.map((s) => [s.heading, s.body]));
    if (have === bodies(want, l)) state[l] = "new";
    else if (have !== bodies(old, l)) throw new Error(`legal ${slug} (${l}) was edited in the admin; update it by hand. Nothing written.`);
  }
  if (LOCALES.every((l) => state[l] === "new")) console.log(`skip: ${slug} already up to date`);
  else todo.push({ slug, id, want });
}
for (const { slug, id, want } of todo) {
  const data = (l: Locale) => ({ sections: want.sections.map((s) => ({ heading: s.heading[l], body: s.body[l] })) });
  // ro first (it may create section rows), then en/hu reuse its row ids, as in seed.ts.
  const ro = await payload.update({ collection: "legal", id, locale: "ro", data: data("ro") });
  for (const l of ["en", "hu"] as const) {
    const x = data(l);
    await payload.update({ collection: "legal", id, locale: l, data: { sections: x.sections.map((s, i) => ({ ...s, id: ro.sections[i].id })) } });
  }
  console.log(`db: ${slug} updated (${want.sections.length} sections, ro/en/hu)`);
}
process.exit(0);
