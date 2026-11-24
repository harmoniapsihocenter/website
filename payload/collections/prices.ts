import { revalidateTag } from "next/cache.js";
import type { CollectionConfig } from "payload";

// ponytail: inline hooks for the spike; Task 2 moves them to a shared file.
const bust = () => {
  try {
    revalidateTag("prices", { expire: 0 });
  } catch {
    // outside a Next request (CLI/seed scripts) there is no cache to bust
  }
};

export const Prices: CollectionConfig = {
  slug: "prices",
  orderable: true,
  admin: { useAsTitle: "name" },
  hooks: {
    afterChange: [
      ({ doc }) => {
        bust();
        return doc;
      },
    ],
    afterDelete: [
      ({ doc }) => {
        bust();
        return doc;
      },
    ],
  },
  fields: [
    { name: "key", type: "text", unique: true, required: true },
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
