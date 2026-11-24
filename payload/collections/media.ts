import type { CollectionConfig } from "payload";
import { revalidate } from "../hooks/revalidate.ts";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Fișier", plural: "Media" },
  admin: { group: "Sistem", useAsTitle: "filename" },
  upload: true, // no imageSizes: next/image resizes
  access: { read: () => true }, // public site loads /api/media/file/* (and next/image fetches it) without a login
  hooks: revalidate("media"),
  fields: [{ name: "alt", type: "text", localized: true, required: true }],
};
