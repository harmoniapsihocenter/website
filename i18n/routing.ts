import { defineRouting } from "next-intl/routing";

// Translated slugs. Keys are the internal (RO) routes under app/[locale]/; [slug] stays the JSON slug in every locale.
export const routing = defineRouting({
  locales: ["ro", "en", "hu"],
  defaultLocale: "ro",
  localePrefix: "as-needed",
  localeDetection: false,
  // No auto-detection, so no NEXT_LOCALE cookie either (nothing set before cookie consent).
  localeCookie: false,
  // Our own hreflang alternates come from generateMetadata (lib/metadata.ts).
  alternateLinks: false,
  pathnames: {
    "/": "/",
    "/v1": "/v1",
    "/servicii": { ro: "/servicii", en: "/services", hu: "/szolgaltatasok" },
    "/servicii/[slug]": { ro: "/servicii/[slug]", en: "/services/[slug]", hu: "/szolgaltatasok/[slug]" },
    "/echipa": { ro: "/echipa", en: "/team", hu: "/csapat" },
    "/echipa/[slug]": { ro: "/echipa/[slug]", en: "/team/[slug]", hu: "/csapat/[slug]" },
    "/despre-noi": { ro: "/despre-noi", en: "/about-us", hu: "/rolunk" },
    "/preturi": { ro: "/preturi", en: "/prices", hu: "/arak" },
    "/contact": { ro: "/contact", en: "/contact", hu: "/kapcsolat" },
    "/programare": { ro: "/programare", en: "/booking", hu: "/idopontfoglalas" },
    "/teste": { ro: "/teste", en: "/tests", hu: "/tesztek" },
    "/cas": "/cas",
    "/ces": "/ces",
    "/politica-de-confidentialitate": { ro: "/politica-de-confidentialitate", en: "/privacy-policy", hu: "/adatvedelem" },
    "/politica-de-cookie": { ro: "/politica-de-cookie", en: "/cookie-policy", hu: "/cookie-szabalyzat" },
    "/termeni-si-conditii": { ro: "/termeni-si-conditii", en: "/terms-and-conditions", hu: "/aszf" },
  },
});

export type Pathname = keyof typeof routing.pathnames;

// Routes without params (nav/legal links from site.json).
export type StaticPathname = Exclude<Pathname, `${string}[${string}`>;
