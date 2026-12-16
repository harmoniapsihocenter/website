import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing, type StaticPathname } from "@/i18n/routing";
import { getSite, getSlugs } from "@/lib/content";

type Href = Parameters<typeof getPathname>[0]["href"];

// Same hreflang codes as lib/metadata.ts.
const hreflang = { ro: "ro-RO", en: "en", hu: "hu-HU" } as const;

// /v1 is the frozen old design (noindex).
const pages = (Object.keys(routing.pathnames) as (keyof typeof routing.pathnames)[]).filter(
  (p): p is StaticPathname => !p.includes("[") && p !== "/v1",
);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ url: base }, services, team] = await Promise.all([getSite(), getSlugs("services"), getSlugs("team")]);
  const hrefs: Href[] = [
    ...pages,
    ...services.map((slug) => ({ pathname: "/servicii/[slug]" as const, params: { slug } })),
    ...team.map((slug) => ({ pathname: "/echipa/[slug]" as const, params: { slug } })),
  ];
  const abs = (locale: (typeof routing.locales)[number], href: Href) => {
    const path = getPathname({ locale, href });
    return base + (path === "/" ? "" : path);
  };
  // One entry per locale, each listing all three language versions (+ x-default → ro).
  return hrefs.flatMap((href) => {
    const languages = {
      ...Object.fromEntries(routing.locales.map((l) => [hreflang[l], abs(l, href)])),
      "x-default": abs(routing.defaultLocale, href),
    };
    return routing.locales.map((locale) => ({ url: abs(locale, href), alternates: { languages } }));
  });
}
