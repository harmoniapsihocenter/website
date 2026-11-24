import type { CollectionConfig } from "payload";
import { slug } from "../fields.ts";
import { revalidate } from "../hooks/revalidate.ts";

export const Legal: CollectionConfig = {
  slug: "legal",
  labels: { singular: "Pagină legală", plural: "Pagini legale" },
  admin: { useAsTitle: "title", group: "Legal" },
  hooks: revalidate("legal"),
  fields: [
    slug(),
    { name: "title", type: "text", localized: true, required: true },
    { name: "intro", type: "textarea", localized: true },
    {
      name: "sections",
      type: "array",
      fields: [
        { name: "heading", type: "text", localized: true },
        { name: "body", type: "textarea", localized: true },
      ],
    },
  ],
};
