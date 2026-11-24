import type { CollectionConfig } from "payload";
import { slug, textArray } from "../fields.ts";
import { revalidate } from "../hooks/revalidate.ts";

export const Team: CollectionConfig = {
  slug: "team",
  labels: { singular: "Specialist", plural: "Echipă" },
  orderable: true,
  admin: { useAsTitle: "name", group: "Echipă", defaultColumns: ["name", "role", "category", "slug"] },
  hooks: revalidate("team"),
  fields: [
    slug(),
    { name: "name", type: "text", required: true },
    { name: "role", type: "text", localized: true, required: true },
    {
      name: "category",
      type: "select",
      required: true,
      options: ["adult", "child", "psy", "speech"],
    },
    { name: "locations", type: "relationship", relationTo: "locations", hasMany: true },
    { name: "photo", type: "upload", relationTo: "media" },
    { name: "bio", type: "textarea", localized: true },
    textArray("specialties"),
    { name: "languages", type: "select", hasMany: true, options: ["ro", "en", "hu"] },
    {
      name: "oldUrls",
      type: "group",
      fields: [
        { name: "ro", type: "text" },
        { name: "en", type: "text" },
        { name: "hu", type: "text" },
      ],
    },
  ],
};
