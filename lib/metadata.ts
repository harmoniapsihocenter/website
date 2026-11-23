import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import type { Locale } from "@/lib/content";

type Href = Parameters<typeof getPathname>[0]["href"];

const ogLocale: Record<Locale, string> = { ro: "ro_RO", en: "en_US", hu: "hu_HU" };
const hreflang: Record<Locale, string> = { ro: "ro-RO", en: "en", hu: "hu-HU" };

/** Per-page metadata: title, description, OG, canonical and hreflang alternates (+ x-default → ro) for one route. */
export function pageMetadata({
  locale,
  href,
  title,
  absolute,
  description,
  image,
}: {
  locale: Locale;
  href: Href;
  /** Omit on the home page to use the layout's default title. */
  title?: string;
  /** Title replaces the "%s | Harmonia Psihocenter" template (old pages with a full keyword title). */
  absolute?: boolean;
  description: string;
  image?: { url: string; width: number; height: number };
}): Metadata {
  const url = (l: Locale) => getPathname({ locale: l, href });
  return {
    ...(title && { title: absolute ? { absolute: title } : title }),
    description,
    alternates: {
      canonical: url(locale),
      languages: {
        ...Object.fromEntries(routing.locales.map((l) => [hreflang[l], url(l)])),
        "x-default": url(routing.defaultLocale),
      },
    },
    openGraph: {
      ...(title && { title }),
      description,
      url: url(locale),
      locale: ogLocale[locale],
      ...(image && { images: [image] }),
    },
  };
}
