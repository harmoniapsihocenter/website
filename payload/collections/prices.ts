import type { CollectionConfig } from "payload";
import { slug } from "../fields.ts";
import { revalidate } from "../hooks/revalidate.ts";

export const Prices: CollectionConfig = {
  slug: "prices",
  labels: { singular: "Preț", plural: "Prețuri" },
  orderable: true,
  admin: { useAsTitle: "name", group: "Clinică", defaultColumns: ["name", "category", "price", "cas"] },
  hooks: revalidate("prices"),
  fields: [
    slug("key"),
    {
      name: "category",
      type: "select",
      required: true,
      options: ["psihiatrie", "psihoterapie", "psihologie", "logopedie", "acte"],
    },
    { name: "name", type: "text", localized: true, required: true },
    { name: "price", type: "number", required: true },
    { name: "cas", type: "checkbox" },
  ],
};
