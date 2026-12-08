// 301 map: every old static-site .html URL (ro at /, en at /en/, hu at /hu/) -> its new route. The one place for it.
// Specialists come from content/team.json `oldUrls`; old URLs are history, so the seed file is the source, not Payload.
// The old sitemaps listed en/hu files without their folder (/about-us-en.html), so those get a root alias too.
import team from "./content/team.json";
import { routing, type Pathname } from "./i18n/routing";

type Locale = (typeof routing.locales)[number];

const path = (l: Locale, key: Pathname, slug?: string) => {
  const p = routing.pathnames[key];
  const local = (typeof p === "string" ? p : p[l]).replace("[slug]", slug ?? "");
  const prefix = l === routing.defaultLocale ? "" : `/${l}`;
  return local === "/" ? prefix || "/" : prefix + local;
};

// Old file name -> route key, per locale.
const PAGES: Record<Locale, Record<string, Pathname>> = {
  ro: {
    "index.html": "/",
    "despre-noi.html": "/despre-noi",
    "echipa-harmonia-psihocenter.html": "/echipa",
    "contact-harmonia-psihocenter.html": "/contact",
    "informatii-harmonia-psihocenter.html": "/", // FAQ now lives on the home page
    "galeria-poze-centru-psihiatrie.html": "/despre-noi",
    "preturi-consultari-sedinte.html": "/preturi",
    "servicii-psihiatrice-logopedie-psihoterapie-cluj.html": "/servicii",
    "confidentialitate.html": "/politica-de-confidentialitate",
    "cookie.html": "/politica-de-cookie",
    "termeneconditii.html": "/termeni-si-conditii",
    "multumim.html": "/",
    // former specialists without a new profile
    "alexandra-nistor-psiholog-ro.html": "/echipa",
    "psihiatru-hanches-melinda-ro.html": "/echipa",
    "marton-boglarka-ro.html": "/echipa",
    "nagy-dorottya-ro.html": "/echipa",
    "orban-imola-ro.html": "/echipa",
  },
  en: {
    "index-en.html": "/",
    "about-us-en.html": "/despre-noi",
    "team-and-experts-en.html": "/echipa",
    "contact-harmonia-psihocenter-en.html": "/contact",
    "info-harmonia-psihocenter-en.html": "/",
    "gallery-inside-psychiatric-centre-en.html": "/despre-noi",
    "psychiatric-consultation-session-prices-en.html": "/preturi",
    "psychiatric-logopedic-psychotherapy-services-cluj-en.html": "/servicii",
    "privacy-en.html": "/politica-de-confidentialitate",
    "cookies-en.html": "/politica-de-cookie",
    "termsannconditions-en.html": "/termeni-si-conditii",
    "thankyou.html": "/",
    "alexandra-nistor-psychologist-en.html": "/echipa",
    "psihiatru-hanches-melinda-en.html": "/echipa",
    "marton-boglarka-en.html": "/echipa",
    "nagy-dorottya-en.html": "/echipa",
    "orban-imola-en.html": "/echipa",
  },
  hu: {
    "index-hu.html": "/",
    "rolunk.html": "/despre-noi",
    "harmonia-psihocenter-csapat.html": "/echipa",
    "kapcsolat-harmonia-psihocenter-hu.html": "/contact",
    "tudnivalok-harmonia-psihocenter.html": "/",
    "fotogaleria-harmonia-psihocenter-hu.html": "/despre-noi",
    "konzultacio-terapia-arlista.html": "/preturi",
    "harmonia-psihocenter-szolgaltatasok.html": "/servicii",
    "adatvedelmi-szabalyzat-hu.html": "/politica-de-confidentialitate",
    "sutik.html": "/politica-de-cookie",
    "ASZF-hu.html": "/termeni-si-conditii",
    "koszonjuk.html": "/",
    "alexandra-nistor-klinikai-pszichologus-hu.html": "/echipa",
    "hanches-melinda-pszichiater-hu.html": "/echipa",
    "marton-evelyn-hu.html": "/echipa",
    "nagy-dorottya-hu.html": "/echipa",
    "orban-imola-hu.html": "/echipa",
  },
};

// Profile slugs changed after launch (2026-12-08 review: surname spellings).
const RENAMED: Record<string, string> = { "vaida-ildiko": "vajda-ildiko", "laszlo-boglarka": "maluczan-boglarka" };

const pairs: [string, string][] = [];
for (const l of routing.locales) {
  const dir = l === routing.defaultLocale ? "" : `/${l}`;
  for (const [file, key] of Object.entries(PAGES[l])) pairs.push([`${dir}/${file}`, path(l, key)]);
  for (const p of team) {
    const old = p.oldUrls[l as keyof typeof p.oldUrls];
    if (old) pairs.push([old, path(l, "/echipa/[slug]", p.slug)]);
  }
  // Renamed profiles of the new site (old slug -> new slug).
  for (const [from, to] of Object.entries(RENAMED)) pairs.push([path(l, "/echipa/[slug]", from), path(l, "/echipa/[slug]", to)]);
}
// Root aliases for en/hu files (old sitemaps); a ro file of the same name wins.
const taken = new Set(pairs.map(([s]) => s));
for (const [s, d] of [...pairs]) {
  const alias = s.replace(/^\/(en|hu)\//, "/");
  if (alias === s || taken.has(alias)) continue;
  taken.add(alias);
  pairs.push([alias, d]);
}

export const redirects = pairs.map(([source, destination]) => ({ source, destination, statusCode: 301 as const }));
