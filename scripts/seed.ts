// Create-only seed: content/*.json -> Payload. Existing rows (by slug/key/ro title) are skipped, never updated.
// Run: npm run seed   (uses DATABASE_URL from env; run `payload migrate` first on a fresh DB)
import { readFileSync } from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import config from "../payload.config.ts";

type L = { ro: string; en: string; hu: string };
const LOCALES = ["ro", "en", "hu"] as const;
const read = <T>(f: string) => JSON.parse(readFileSync(`content/${f}.json`, "utf8")) as T;
const loc = (v: L | undefined, l: (typeof LOCALES)[number]) => v?.[l] ?? "";
const arr = (a: L[] | undefined, l: (typeof LOCALES)[number]) => (a ?? []).map((x) => ({ text: x[l] }));

// ponytail: dynamic collection names -> loosely typed Local API; payload-types.ts can't type a runtime slug
const payload = (await getPayload({ config })) as unknown as {
  find: (a: Record<string, unknown>) => Promise<{ docs: { id: string | number }[] }>;
  create: (a: Record<string, unknown>) => Promise<{ id: string | number } & Record<string, unknown>>;
  findByID: (a: Record<string, unknown>) => Promise<Record<string, unknown>>;
  update: (a: Record<string, unknown>) => Promise<unknown>;
  findGlobal: (a: Record<string, unknown>) => Promise<{ name?: string }>;
  updateGlobal: (a: Record<string, unknown>) => Promise<unknown>;
};
const stats: Record<string, { created: number; skipped: number; completed: number }> = {};
const count = (c: string, k: "created" | "skipped" | "completed") => ((stats[c] ??= { created: 0, skipped: 0, completed: 0 })[k] += 1);

// array rows are shared across locales: reuse the ro row ids (same count, by index) or the update would replace the rows
const withRowIds = (data: Record<string, unknown>, ro: Record<string, unknown>) => {
  for (const [k, v] of Object.entries(data))
    if (Array.isArray(v)) data[k] = v.map((row, i) => ({ ...row, id: (ro[k] as { id: string }[])[i].id }));
  return data;
};
const must = (m: Record<string, string | number>, k: string) => {
  if (m[k] === undefined) throw new Error(`seed: unresolved relation key "${k}"`);
  return m[k];
};

// Create in ro, then update same id per other locale. `fields(l)` returns the localized part
// (plus, for ro, the non-localized part via `base`).
async function seed(
  collection: string,
  where: Record<string, unknown>,
  base: Record<string, unknown>,
  fields: (l: (typeof LOCALES)[number]) => Record<string, unknown>,
): Promise<string | number | undefined> {
  const found = await payload.find({ collection, where, limit: 1, depth: 0, pagination: false });
  if (found.docs[0]) {
    // Crash-safe: a row left RO-only by an interrupted run gets only its EMPTY locales filled. ro and filled locales are never touched.
    const id = found.docs[0].id;
    const probe = Object.entries(fields("ro")).find(([, v]) => typeof v === "string" && v !== "")?.[0];
    const ro = await payload.findByID({ collection, id, locale: "ro", depth: 0 });
    let completed = false;
    for (const l of ["en", "hu"] as const) {
      const cur = await payload.findByID({ collection, id, locale: l, fallbackLocale: false, depth: 0 });
      if (!probe || cur[probe]) continue;
      await payload.update({ collection, id, locale: l, data: withRowIds(fields(l), ro) });
      console.log(`${collection} ${String(id)}: completed ${l}`);
      completed = true;
    }
    count(collection, completed ? "completed" : "skipped");
    return id;
  }
  const doc = await payload.create({ collection, locale: "ro", data: { ...base, ...fields("ro") } });
  for (const l of ["en", "hu"] as const)
    await payload.update({ collection, id: doc.id, locale: l, data: withRowIds(fields(l), doc) });
  count(collection, "created");
  return doc.id;
}

// Media: one upload per distinct file, alt localized.
const mediaIds = new Map<string, string | number>();
async function media(file: string | undefined, alt: L | undefined) {
  if (!file || !alt) return undefined;
  if (mediaIds.has(file)) return mediaIds.get(file);
  const filename = path.basename(file);
  const found = await payload.find({ collection: "media", where: { filename: { equals: filename } }, limit: 1, depth: 0 });
  let id = found.docs[0]?.id;
  if (id) count("media", "skipped");
  else {
    const doc = await payload.create({ collection: "media", locale: "ro", data: { alt: alt.ro }, filePath: path.join("public", file) });
    id = doc.id;
    for (const l of ["en", "hu"] as const) await payload.update({ collection: "media", id, locale: l, data: { alt: alt[l] } });
    count("media", "created");
  }
  mediaIds.set(file, id);
  return id;
}

type Loc = { id: string; name: L; street: L; city: string; postalCode: string; phone: string; phoneDisplay: string; mapUrl: string; photo: string; photoAlt: L };
type Price = { id: string; category: string; name: L; price: number; cas?: boolean };
type Person = { slug: string; name: string; role: L; category: string; locations: string[]; photo: string; oldUrls: Record<string, string>; bio: L; specialties: L[]; languages: string[] };
type Service = { slug: string; title: L; summary: L; image: string; imageAlt: L; intro: L; forWhom: L[]; steps: L[]; priceIds: string[]; team: string[]; online?: boolean };
type Test = { slug: string; name: string; full: L; purpose: L; forWhom: L; how: L; by: L; priceId: string };
type Cond = { title: L; text: L };
type Faq = { q: L; a: L };
type Legal = { slug: string; title: L; intro: L; sections: { heading: L; body: L }[] };

// 1. locations (with photo media)
const locIds: Record<string, string | number> = {};
for (const x of read<Loc[]>("locations")) {
  const photo = await media(x.photo, x.photoAlt);
  locIds[x.id] = (await seed("locations", { key: { equals: x.id } }, { key: x.id, city: x.city, postalCode: x.postalCode, phone: x.phone, phoneDisplay: x.phoneDisplay, mapUrl: x.mapUrl, photo }, (l) => ({ name: loc(x.name, l), street: loc(x.street, l) })))!;
}

// 2. prices
const priceIds: Record<string, string | number> = {};
for (const x of read<Price[]>("prices"))
  priceIds[x.id] = (await seed("prices", { key: { equals: x.id } }, { key: x.id, category: x.category, price: x.price, cas: !!x.cas }, (l) => ({ name: loc(x.name, l) })))!;

// 3. team
const teamIds: Record<string, string | number> = {};
for (const x of read<Person[]>("team")) {
  const photo = await media(x.photo, Object.fromEntries(LOCALES.map((l) => [l, `${x.name} - ${loc(x.role, l)}`])) as L);
  teamIds[x.slug] = (await seed("team", { slug: { equals: x.slug } }, { slug: x.slug, name: x.name, category: x.category, languages: x.languages, locations: x.locations.map((k) => must(locIds, k)), photo, oldUrls: x.oldUrls }, (l) => ({ role: loc(x.role, l), bio: loc(x.bio, l), specialties: arr(x.specialties, l) })))!;
}

// 4. services
for (const x of read<Service[]>("services")) {
  const image = await media(x.image, x.imageAlt);
  await seed("services", { slug: { equals: x.slug } }, { slug: x.slug, image, online: !!x.online, prices: x.priceIds.map((k) => must(priceIds, k)), team: x.team.map((k) => must(teamIds, k)) }, (l) => ({ title: loc(x.title, l), summary: loc(x.summary, l), intro: loc(x.intro, l), forWhom: arr(x.forWhom, l), steps: arr(x.steps, l) }));
}

// 5. tests
for (const x of read<Test[]>("tests"))
  await seed("tests", { slug: { equals: x.slug } }, { slug: x.slug, name: x.name, price: must(priceIds, x.priceId) }, (l) => ({ full: loc(x.full, l), purpose: loc(x.purpose, l), forWhom: loc(x.forWhom, l), how: loc(x.how, l), by: loc(x.by, l) }));

// 6. conditions, faq (no slug: lookup by ro title / question)
for (const x of read<Cond[]>("conditions")) await seed("conditions", { title: { equals: x.title.ro } }, {}, (l) => ({ title: loc(x.title, l), text: loc(x.text, l) }));
for (const x of read<Faq[]>("faq")) await seed("faq", { q: { equals: x.q.ro } }, {}, (l) => ({ q: loc(x.q, l), a: loc(x.a, l) }));

// 7. legal
for (const x of read<Legal[]>("legal"))
  await seed("legal", { slug: { equals: x.slug } }, { slug: x.slug }, (l) => ({ title: loc(x.title, l), intro: loc(x.intro, l), sections: x.sections.map((s) => ({ heading: loc(s.heading, l), body: loc(s.body, l) })) }));

// 8. site global: only if empty (name is required, so empty = never saved)
const site = await payload.findGlobal({ slug: "site", depth: 0 });
if (site?.name) (stats.site = { created: 0, skipped: 1, completed: 0 });
else {
  await payload.updateGlobal({ slug: "site", data: read<Record<string, unknown>>("site")  });
  stats.site = { created: 1, skipped: 0, completed: 0 };
}

for (const [c, s] of Object.entries(stats)) console.log(`${c}: created ${s.created} / skipped ${s.skipped} / completed ${s.completed}`);
process.exit(0);
