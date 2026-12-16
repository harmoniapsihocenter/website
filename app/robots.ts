import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { url } = await getSite();
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    // ponytail: /v1 and /api stay crawlable: /v1 carries noindex (a block would hide it), /api/media serves the images.
    sitemap: `${url}/sitemap.xml`,
    host: url,
  };
}
