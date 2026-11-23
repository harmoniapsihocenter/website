// i18n guard: message key parity across locales + no Romanian text left hardcoded in app/ or components/.
// Run: npm run check:i18n
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const flat = (o, p = "") =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" ? flat(v, `${p}${k}.`) : [[`${p}${k}`, v]]));
const load = (l) => new Map(flat(JSON.parse(readFileSync(`messages/${l}.json`, "utf8"))));

const errors = [];
const ro = load("ro");
for (const l of ["ro", "en", "hu"]) {
  const m = l === "ro" ? ro : load(l);
  for (const [k, v] of m) if (typeof v !== "string" || !v.trim()) errors.push(`messages/${l}.json: empty ${k}`);
  if (l === "ro") continue;
  for (const k of ro.keys()) if (!m.has(k)) errors.push(`messages/${l}.json: missing ${k}`);
  for (const k of m.keys()) if (!ro.has(k)) errors.push(`messages/${l}.json: extra ${k}`);
}

// ponytail: diacritics catch Romanian copy, not plain-ASCII words (e.g. "Contact"); review covers the rest.
const skip = /[\\/]v1[\\/]/;
const walk = (d) =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".tsx") || p.endsWith(".ts") ? [p] : [];
  });
for (const file of [...walk("app"), ...walk("components")].filter((f) => !skip.test(f))) {
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((line, i) => {
      if (/^\s*(\/\/|\*|\/\*)/.test(line)) return; // comments may stay Romanian
      if (/[ăâîșțşţĂÂÎȘȚŞŢ]/.test(line)) errors.push(`${file}:${i + 1}: ${line.trim().slice(0, 80)}`);
    });
}

if (errors.length) {
  console.error(errors.join("\n") + `\n\n${errors.length} i18n problem(s)`);
  process.exit(1);
}
console.log("i18n OK");
