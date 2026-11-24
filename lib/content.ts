import "server-only";
import siteJson from "@/content/site.json";
import locationsJson from "@/content/locations.json";
import teamJson from "@/content/team.json";
import servicesJson from "@/content/services.json";
import pricesJson from "@/content/prices.json";
import faqJson from "@/content/faq.json";
import testsJson from "@/content/tests.json";
import conditionsJson from "@/content/conditions.json";
import legalJson from "@/content/legal.json";
import { cacheTag } from "next/cache";
import { getPayload } from "payload";
import config from "@payload-config";
import type { Price as PayloadPrice } from "@/payload-types";

export type Locale = "ro" | "en" | "hu";
// ponytail: en/hu optional until those locales are built; t() falls back to ro.
export type Localized = { ro: string; en?: string; hu?: string };

export const t = (v: Localized, locale: Locale = "ro") => v[locale] ?? v.ro;

export type Location = {
  id: string;
  name: Localized;
  street: Localized;
  city: string;
  postalCode: string;
  phone: string;
  phoneDisplay: string;
  mapUrl: string;
  photo: string;
  photoAlt: Localized;
};

export type Specialist = {
  slug: string;
  name: string;
  role: Localized;
  locations: string[];
  photo: string;
  category: "adult" | "child" | "psy" | "speech";
  oldUrls: { ro: string; en: string; hu: string };
  bio: Localized;
  specialties: Localized[];
  languages: string[];
};

export type Service = {
  slug: string;
  title: Localized;
  summary: Localized;
  image: string;
  imageAlt: Localized;
  intro: Localized;
  forWhom: Localized[];
  steps: Localized[];
  priceIds: string[];
  team: string[];
  /** Bookable online (booking page location step). */
  online?: boolean;
};

export type PriceCategory = "psihiatrie" | "psihoterapie" | "psihologie" | "logopedie" | "acte";
export type Price = { id: string; category: PriceCategory; name: Localized; price: number; cas?: boolean };
export type Faq = { q: Localized; a: Localized };
export type Test = {
  slug: string;
  name: string;
  full: Localized;
  purpose: Localized;
  forWhom: Localized;
  how: Localized;
  by: Localized;
  priceId: string;
};
export type Condition = { title: Localized; text: Localized };
export type LegalDoc = {
  slug: string;
  title: Localized;
  intro: Localized;
  sections: { heading: Localized; body: Localized }[];
};

export const site = siteJson;
/** Link targets only; labels come from messages `Nav.*` (keyed by the href without its slash). */
export const navHrefs = ["/servicii", "/despre-noi", "/echipa", "/preturi", "/contact"] as const;
export const legalHrefs = ["/politica-de-confidentialitate", "/politica-de-cookie", "/termeni-si-conditii"] as const;
export const locations: Location[] = locationsJson;
export const team = teamJson as Specialist[];
export const services = servicesJson as Service[];
export const prices = pricesJson as Price[];
export const faq: Faq[] = faqJson;
export const tests: Test[] = testsJson;
export const conditions: Condition[] = conditionsJson;
export const legal: LegalDoc[] = legalJson;

export const priceOf = (id: string) => prices.find((p) => p.id === id)!;
export const specialist = (slug: string) => team.find((p) => p.slug === slug);
export const locationName = (id: string) => t(locations.find((l) => l.id === id)!.name);


/** Prices from Payload, `name` resolved to `locale` (ro fallback). Busted by the prices hooks. */
export async function getPrices(locale: Locale): Promise<PayloadPrice[]> {
  "use cache";
  cacheTag("prices");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "prices", locale, sort: "_order", limit: 0, pagination: false });
  return docs;
}
