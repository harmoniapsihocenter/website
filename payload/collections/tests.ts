import type { CollectionConfig } from "payload";
import { slug } from "../fields.ts";
import { revalidate } from "../hooks/revalidate.ts";

export const Tests: CollectionConfig = {
  slug: "tests",
  labels: { singular: "Test", plural: "Teste" },
  admin: { useAsTitle: "name", group: "Conținut" },
  hooks: revalidate("tests"),
  fields: [
    slug(),
    { name: "name", type: "text", required: true },
    { name: "full", type: "text", localized: true },
    { name: "purpose", type: "textarea", localized: true },
    { name: "forWhom", type: "textarea", localized: true },
    { name: "how", type: "textarea", localized: true },
    { name: "by", type: "text", localized: true },
    { name: "price", type: "relationship", relationTo: "prices" },
  ],
};
