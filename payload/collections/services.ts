import type { CollectionConfig } from "payload";
import { slug, textArray } from "../fields.ts";
import { revalidate } from "../hooks/revalidate.ts";

export const Services: CollectionConfig = {
  slug: "services",
  labels: { singular: "Serviciu", plural: "Servicii" },
  orderable: true,
  admin: { useAsTitle: "title", group: "Conținut", defaultColumns: ["title", "slug", "online", "cas", "bookingOnly"] },
  hooks: revalidate("services"),
  fields: [
    slug(),
    { name: "title", type: "text", localized: true, required: true },
    { name: "summary", type: "textarea", localized: true },
    { name: "image", type: "upload", relationTo: "media" },
    { name: "intro", type: "textarea", localized: true },
    textArray("forWhom"),
    textArray("steps"),
    { name: "prices", type: "relationship", relationTo: "prices", hasMany: true },
    { name: "team", type: "relationship", relationTo: "team", hasMany: true },
    { name: "online", type: "checkbox" },
    { name: "cas", type: "checkbox", label: "CAS", admin: { description: "La programare, pacientul alege: prin CAS sau privat." } },
    {
      name: "bookingOnly",
      type: "checkbox",
      label: "Doar la programare",
      admin: { description: "Apare doar ca opțiune în formularul de programare (fără pagină proprie, nu apare în lista de servicii)." },
    },
  ],
};
