import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getLocale } from "next-intl/server";
import { getPayload } from "payload";
import config from "@payload-config";
import type {
  Condition,
  Faq,
  Legal,
  Location as PayloadLocation,
  Media,
  Price,
  Service as PayloadService,
  Site,
  Team,
  Test as PayloadTest,
} from "@/payload-types";

export type Locale = "ro" | "en" | "hu";
export type PriceCategory = Price["category"];
export type { Condition, Faq, Legal, Media, Price, Site };

/** Relations come back populated (`depth`) with deleted/unresolved ones removed; media is `null` when missing. */
type LocationText = "street" | "city" | "postalCode" | "phone" | "phoneDisplay" | "mapUrl";
export type Location = Omit<PayloadLocation, "photo" | LocationText> & { photo: Media | null } & Record<LocationText, string>;
export type Specialist = Omit<Team, "photo" | "locations"> & { photo: Media | null; locations: Location[] };
export type Service = Omit<PayloadService, "image" | "prices" | "team"> & {
  image: Media | null;
  prices: Price[];
  team: Specialist[];
};
export type Test = Omit<PayloadTest, "price"> & { price: Price | null };

/** Static UI link targets (not CMS data); labels come from messages `Nav.*` (keyed by the href without its slash). */
export const navHrefs = ["/servicii", "/despre-noi", "/echipa", "/preturi", "/contact"] as const;
export const legalHrefs = ["/politica-de-confidentialitate", "/politica-de-cookie", "/termeni-si-conditii"] as const;

export const currentLocale = async () => (await getLocale()) as Locale;

/** `media.url` is relative locally (`/api/media/file/...`) and absolute on Vercel Blob; JSON-LD/OG need absolute. */
const SITE_URL = "https://www.harmoniapsihocenter.ro";
// A bad admin value must never throw in new URL() / break canonicals.
export const safeSiteUrl = (u?: string | null) => (u && /^https:\/\/[^\s/]+$/.test(u) ? u : SITE_URL);
export const absUrl = (url: string, siteUrl: string) => (/^https?:\/\//.test(url) ? url : `${siteUrl}${url}`);

const isObj = <T extends object>(v: unknown): v is T => typeof v === "object" && v !== null;
const many = <T extends object>(a: readonly unknown[] | null | undefined): T[] => (a ?? []).filter((v): v is T => isObj(v));
const media = (v: unknown): Media | null => (isObj<Media>(v) && v.url ? v : null);

const toLocation = (l: PayloadLocation): Location => ({
  ...l,
  photo: media(l.photo),
  street: l.street ?? "",
  city: l.city ?? "",
  postalCode: l.postalCode ?? "",
  phone: l.phone ?? "",
  phoneDisplay: l.phoneDisplay ?? "",
  mapUrl: l.mapUrl ?? "",
});
const toSpecialist = (p: Team): Specialist => ({
  ...p,
  photo: media(p.photo),
  locations: many<PayloadLocation>(p.locations).map(toLocation),
});
const toService = (s: PayloadService): Service => ({
  ...s,
  image: media(s.image),
  prices: many<Price>(s.prices),
  team: many<Team>(s.team).map(toSpecialist),
});
const toTest = (x: PayloadTest): Test => ({ ...x, price: isObj<Price>(x.price) ? x.price : null });

// All reads: `locale` falls back to ro per field (Payload `fallback: true`). Tags match the collection slugs busted by
// payload/hooks/revalidate.ts; relations add the tags of what they embed.

// locale only matters for localized fields (notice.text); the rest is the same in every locale
export async function getSite(locale: Locale = "ro"): Promise<Site> {
  "use cache";
  cacheLife("max");
  cacheTag("site");
  const payload = await getPayload({ config });
  const site = await payload.findGlobal({ slug: "site", locale });
  return { ...site, url: safeSiteUrl(site.url) };
}

export async function getLocations(locale: Locale): Promise<Location[]> {
  "use cache";
  cacheLife("max");
  cacheTag("locations", "media");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "locations", locale, depth: 1, sort: "id", limit: 0, pagination: false });
  return docs.map(toLocation);
}

export async function getTeam(locale: Locale): Promise<Specialist[]> {
  "use cache";
  cacheLife("max");
  cacheTag("team", "locations", "media");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "team", locale, depth: 1, sort: "_order", limit: 0, pagination: false });
  return docs.map(toSpecialist);
}

export async function getSpecialist(slug: string, locale: Locale): Promise<Specialist | null> {
  "use cache";
  cacheLife("max");
  cacheTag("team", "locations", "media");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "team", locale, depth: 1, where: { slug: { equals: slug } }, limit: 1, pagination: false });
  return docs[0] ? toSpecialist(docs[0]) : null;
}

/** Services with a page. `booking: true` adds the "booking only" ones (options of the booking form). */
const listed = { bookingOnly: { not_equals: true } };

export async function getServices(locale: Locale, { booking = false } = {}): Promise<Service[]> {
  "use cache";
  cacheLife("max");
  cacheTag("services", "prices", "team", "locations", "media");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "services", locale, depth: 2, where: booking ? {} : listed, sort: "_order", limit: 0, pagination: false });
  return docs.map(toService);
}

export async function getService(slug: string, locale: Locale): Promise<Service | null> {
  "use cache";
  cacheLife("max");
  cacheTag("services", "prices", "team", "locations", "media");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "services", locale, depth: 2, where: { slug: { equals: slug }, ...listed }, limit: 1, pagination: false });
  return docs[0] ? toService(docs[0]) : null;
}

export async function getPrices(locale: Locale): Promise<Price[]> {
  "use cache";
  cacheLife("max");
  cacheTag("prices");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "prices", locale, sort: "_order", limit: 0, pagination: false });
  return docs;
}

/** Picks prices by `key`, in the given order; keys that no longer exist are skipped. */
export const pricesByKey = (prices: Price[], keys: string[]) => keys.flatMap((k) => prices.filter((p) => p.key === k));

export async function getFaq(locale: Locale): Promise<Faq[]> {
  "use cache";
  cacheLife("max");
  cacheTag("faq");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "faq", locale, sort: "_order", limit: 0, pagination: false });
  return docs;
}

export async function getTests(locale: Locale): Promise<Test[]> {
  "use cache";
  cacheLife("max");
  cacheTag("tests", "prices");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "tests", locale, depth: 1, sort: "id", limit: 0, pagination: false });
  return docs.map(toTest);
}

export async function getConditions(locale: Locale): Promise<Condition[]> {
  "use cache";
  cacheLife("max");
  cacheTag("conditions");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "conditions", locale, sort: "_order", limit: 0, pagination: false });
  return docs;
}

export async function getLegal(slug: string, locale: Locale): Promise<Legal | null> {
  "use cache";
  cacheLife("max");
  cacheTag("legal");
  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: "legal", locale, where: { slug: { equals: slug } }, limit: 1, pagination: false });
  return docs[0] ?? null;
}

export async function getSlugs(collection: "team" | "services"): Promise<string[]> {
  "use cache";
  cacheLife("max");
  cacheTag(collection);
  const payload = await getPayload({ config });
  const where = collection === "services" ? listed : {};
  const { docs } = await payload.find({ collection, depth: 0, select: { slug: true }, where, sort: "_order", limit: 0, pagination: false });
  return docs.map((d) => d.slug);
}
