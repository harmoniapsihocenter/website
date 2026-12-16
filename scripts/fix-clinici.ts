// One-off (2026-12-16): "cabinet" -> "clinică" where it means the clinic/location (not a consulting room),
// plus one Hungarian wording fix. Applies to content/*.json and to the database. Team bios are not touched.
//   JSON only:  node scripts/fix-clinici.ts --json
//   JSON + DB:  npx payload run scripts/fix-clinici.ts --disable-transpile   (DATABASE_URL from .env.local), then redeploy.
// Idempotent. ponytail: delete this file once it has run on production.
import { readFileSync, writeFileSync } from "node:fs";

type Locale = "ro" | "en" | "hu";
const RULES: { l: Locale; find: string; to: string }[] = [
  { l: "ro", find: "Cabinetul Zambilei", to: "Clinica Zambilei" },
  { l: "ro", find: "Cabinetul 21 Decembrie", to: "Clinica 21 Decembrie" },
  { l: "ro", find: "Recepția cabinetului Harmonia", to: "Recepția clinicii Harmonia" },
  { l: "ro", find: "Sala de așteptare a cabinetului", to: "Sala de așteptare a clinicii" },
  { l: "ro", find: "la cabinet sau online", to: "la clinică sau online" },
  { l: "ro", find: "drumul la cabinet", to: "drumul la clinică" },
  { l: "ro", find: "online sau la cabinet", to: "online sau la clinică" },
  { l: "ro", find: "pentru cabinetele medicale", to: "pentru clinicile medicale" },
  { l: "hu", find: "iskolai felmérésekhez", to: "iskolai vizsgálatokhoz" },
];
const COLLECTIONS = ["services", "conditions", "tests", "faq", "prices", "locations", "legal"];

const fix = (s: string, l: Locale) => RULES.filter((r) => r.l === l).reduce((acc, r) => acc.split(r.find).join(r.to), s);

// JSON: the strings are unique per locale, so a text replace on the file is enough.
for (const c of COLLECTIONS) {
  const f = `content/${c}.json`;
  const before = readFileSync(f, "utf8");
  const after = RULES.reduce((acc, r) => acc.split(r.find).join(r.to), before);
  if (after !== before) writeFileSync(f, after);
  console.log(`${f}: ${after === before ? "unchanged" : "updated"}`);
}

if (!process.argv.includes("--json")) {
  const { getPayload } = await import("payload");
  const { default: config } = await import("../payload.config.ts");
  // ponytail: loosely typed Local API, same as scripts/seed.ts
  const payload = (await getPayload({ config })) as unknown as {
    find: (a: Record<string, unknown>) => Promise<{ docs: Record<string, unknown>[] }>;
    update: (a: Record<string, unknown>) => Promise<unknown>;
  };
  const walk = (v: unknown, l: Locale): unknown =>
    typeof v === "string" ? fix(v, l) : Array.isArray(v) ? v.map((x) => walk(x, l)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, l)])) : v;
  const SKIP = new Set(["id", "createdAt", "updatedAt", "slug", "key"]);
  // media: location photo alts live on the upload, not in a content file
  for (const c of [...COLLECTIONS, "media"])
    for (const l of ["ro", "en", "hu"] as const) {
      const { docs } = await payload.find({ collection: c, locale: l, fallbackLocale: false, depth: 0, limit: 0, pagination: false });
      for (const d of docs) {
        const data: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(d)) {
          if (SKIP.has(k)) continue;
          const nv = walk(v, l);
          if (JSON.stringify(nv) !== JSON.stringify(v)) data[k] = nv;
        }
        if (!Object.keys(data).length) continue;
        await payload.update({ collection: c, id: d.id, locale: l, data });
        console.log(`db ${c} ${String(d.id)} [${l}]: ${Object.keys(data).join(", ")}`);
      }
    }
  process.exit(0);
}
