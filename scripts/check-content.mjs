// Content guard: every Localized ({ro,...}) in content/*.json has ro+en+hu; team has category + oldUrls that exist on disk.
// Run: npm run check:content
import { readFileSync, readdirSync, existsSync } from "node:fs";

const errors = [];
const filled = (v) => typeof v === "string" && v.trim() !== "";

const walk = (v, path, file) => {
  if (Array.isArray(v)) return v.forEach((x, i) => walk(x, `${path}[${i}]`, file));
  if (!v || typeof v !== "object") return;
  // ro === "" = intentionally empty field (e.g. cookie policy intro): en/hu stay empty too.
  if ("ro" in v && v.ro !== "") for (const l of ["ro", "en", "hu"]) if (!filled(v[l])) errors.push(`${file}:${path}.${l}`);
  for (const [k, x] of Object.entries(v)) walk(x, `${path}.${k}`, file);
};

for (const f of readdirSync("content").filter((f) => f.endsWith(".json"))) {
  const data = JSON.parse(readFileSync(`content/${f}`, "utf8"));
  walk(data, "$", `content/${f}`);
  if (f === "team.json")
    data.forEach((p, i) => {
      const at = `content/team.json:[${i}](${p.slug})`;
      if (!["adult", "child", "psy", "speech"].includes(p.category)) errors.push(`${at}.category`);
      // specialists who joined after the old site have no old pages: empty oldUrls is fine
      if (Object.keys(p.oldUrls ?? {}).length === 0) return;
      for (const l of ["ro", "en", "hu"]) {
        const u = p.oldUrls?.[l];
        if (!filled(u) || !existsSync(`sources/old_website${u}`)) errors.push(`${at}.oldUrls.${l} (${u ?? "missing"})`);
      }
    });
}

if (errors.length) {
  console.error(errors.join("\n") + `\n\ncheck:content FAILED (${errors.length})`);
  process.exit(1);
}
console.log("check:content OK");
