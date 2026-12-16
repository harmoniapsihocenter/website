// One-off: add Dr. Patricea Hulubă and Ioana Bun (Google Doc tab "Új szakember") to an already seeded DB.
// Creates their media + team rows from content/team.json and appends them to the services that list them in
// content/services.json. Idempotent: existing rows and existing links are left alone.
// Run: npx payload run scripts/add-specialists.ts --disable-transpile   (DATABASE_URL from .env.local), then redeploy.
// ponytail: delete this file once it has run on production.
import { readFileSync } from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import config from "../payload.config.ts";

const SLUGS = ["patricea-huluba", "ioana-bun"];
type L = { ro: string; en: string; hu: string };
type Person = { slug: string; name: string; role: L; category: string; locations: string[]; photo: string; bio: L; specialties: L[]; languages: string[] };
type Id = string | number;
type Locale = "ro" | "en" | "hu";
const read = <T>(f: string) => JSON.parse(readFileSync(`content/${f}.json`, "utf8")) as T;

// ponytail: loosely typed Local API, same as scripts/seed.ts
const payload = (await getPayload({ config })) as unknown as {
  find: (a: Record<string, unknown>) => Promise<{ docs: ({ id: Id } & Record<string, unknown>)[] }>;
  create: (a: Record<string, unknown>) => Promise<{ id: Id } & Record<string, unknown>>;
  update: (a: Record<string, unknown>) => Promise<unknown>;
};
const one = async (collection: string, where: Record<string, unknown>) =>
  (await payload.find({ collection, where, limit: 1, depth: 0, pagination: false })).docs[0];

const people = read<Person[]>("team").filter((p) => SLUGS.includes(p.slug));
if (people.length !== SLUGS.length) throw new Error("add-specialists: a slug is missing from content/team.json");

const teamIds: Record<string, Id> = {};
for (const p of people) {
  const locations = [];
  for (const key of p.locations) {
    const loc = await one("locations", { key: { equals: key } });
    if (!loc) throw new Error(`add-specialists: unknown location "${key}"`);
    locations.push(loc.id);
  }
  const tags = (l: Locale) => p.specialties.map((s) => ({ text: s[l] }));
  const fields = (l: Locale) => ({ role: p.role[l], bio: p.bio[l], specialties: tags(l) });

  const found = await one("team", { slug: { equals: p.slug } });
  if (found) {
    // Row made in /admin (Ioana Bun, 2026-12-11): fix category + clinic per the clinic's spreadsheet, add tags only
    // if it has none. Name, role, bio and photo stay as the admin has them.
    teamIds[p.slug] = found.id;
    await payload.update({ collection: "team", id: found.id, data: { category: p.category, locations } });
    if (!(found.specialties as unknown[] | undefined)?.length) {
      const doc = await payload.update({ collection: "team", id: found.id, locale: "ro", data: { specialties: tags("ro") } });
      const rowIds = ((doc as Record<string, unknown>).specialties as { id: string }[]).map((r) => r.id);
      for (const l of ["en", "hu"] as const)
        await payload.update({ collection: "team", id: found.id, locale: l, data: { specialties: tags(l).map((s, i) => ({ ...s, id: rowIds[i] })) } });
    }
    console.log(`team ${p.slug}: exists, category/locations/tags synced`);
    continue;
  }
  const filename = path.basename(p.photo);
  let photo = (await one("media", { filename: { equals: filename } }))?.id;
  if (!photo) {
    const alt = (l: Locale) => `${p.name} - ${p.role[l]}`;
    const m = await payload.create({ collection: "media", locale: "ro", data: { alt: alt("ro") }, filePath: path.join("public", p.photo) });
    for (const l of ["en", "hu"] as const) await payload.update({ collection: "media", id: m.id, locale: l, data: { alt: alt(l) } });
    photo = m.id;
  }
  const doc = await payload.create({
    collection: "team",
    locale: "ro",
    data: { slug: p.slug, name: p.name, category: p.category, languages: p.languages, locations, photo, ...fields("ro") },
  });
  // array rows are shared across locales: reuse the ro row ids or the update replaces them
  const rowIds = (doc.specialties as { id: string }[]).map((r) => r.id);
  for (const l of ["en", "hu"] as const) {
    const f = fields(l);
    await payload.update({ collection: "team", id: doc.id, locale: l, data: { ...f, specialties: f.specialties.map((s, i) => ({ ...s, id: rowIds[i] })) } });
  }
  teamIds[p.slug] = doc.id;
  console.log(`team ${p.slug}: created`);
}

for (const s of read<{ slug: string; team: string[] }[]>("services")) {
  const add = s.team.filter((t) => SLUGS.includes(t));
  if (!add.length) continue;
  const svc = await one("services", { slug: { equals: s.slug } });
  if (!svc) throw new Error(`add-specialists: unknown service "${s.slug}"`);
  const cur = (svc.team as Id[] | undefined) ?? [];
  const next = [...cur, ...add.map((t) => teamIds[t]).filter((id) => !cur.includes(id))];
  if (next.length === cur.length) {
    console.log(`services ${s.slug}: already linked`);
    continue;
  }
  await payload.update({ collection: "services", id: svc.id, data: { team: next } });
  console.log(`services ${s.slug}: linked ${add.join(", ")}`);
}
process.exit(0);
