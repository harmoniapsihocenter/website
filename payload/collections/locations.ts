import type { CollectionConfig } from "payload";
import { slug } from "../fields.ts";
import { revalidate } from "../hooks/revalidate.ts";

export const Locations: CollectionConfig = {
  slug: "locations",
  labels: { singular: "Locație", plural: "Locații" },
  admin: { useAsTitle: "key", group: "Clinică" },
  hooks: revalidate("locations"),
  fields: [
    slug("key"),
    { name: "name", type: "text", localized: true, required: true },
    { name: "street", type: "text", localized: true },
    { name: "city", type: "text" },
    { name: "postalCode", type: "text" },
    { name: "phone", type: "text" },
    { name: "phoneDisplay", type: "text" },
    { name: "mapUrl", type: "text" },
    { name: "photo", type: "upload", relationTo: "media" },
  ],
};
