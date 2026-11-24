import type { CollectionConfig } from "payload";
import { revalidate } from "../hooks/revalidate.ts";

export const Faq: CollectionConfig = {
  slug: "faq",
  labels: { singular: "Întrebare", plural: "Întrebări frecvente" },
  orderable: true,
  admin: { useAsTitle: "q", group: "Conținut" },
  hooks: revalidate("faq"),
  fields: [
    { name: "q", type: "text", localized: true, required: true },
    { name: "a", type: "textarea", localized: true, required: true },
  ],
};
