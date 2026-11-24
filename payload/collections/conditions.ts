import type { CollectionConfig } from "payload";
import { revalidate } from "../hooks/revalidate.ts";

export const Conditions: CollectionConfig = {
  slug: "conditions",
  labels: { singular: "Afecțiune", plural: "Afecțiuni" },
  orderable: true,
  admin: { useAsTitle: "title", group: "Conținut" },
  hooks: revalidate("conditions"),
  fields: [
    { name: "title", type: "text", localized: true, required: true },
    { name: "text", type: "textarea", localized: true },
  ],
};
