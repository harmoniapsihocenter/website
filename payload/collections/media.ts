import type { CollectionConfig } from "payload";
import { revalidate } from "../hooks/revalidate.ts";

export const Media: CollectionConfig = {
  slug: "media",
  admin: { group: "Sistem", useAsTitle: "filename" },
  upload: true, // no imageSizes: next/image resizes
  hooks: revalidate("media"),
  fields: [{ name: "alt", type: "text", localized: true, required: true }],
};
