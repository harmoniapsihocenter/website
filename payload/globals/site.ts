import type { GlobalConfig } from "payload";
import { revalidate } from "../hooks/revalidate.ts";

export const Site: GlobalConfig = {
  slug: "site",
  label: "Setări site",
  admin: { group: "Clinică" },
  hooks: { afterChange: revalidate("site").afterChange },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "url", type: "text", required: true },
    { name: "email", type: "email", required: true },
    { name: "bookingHref", type: "text" },
    {
      name: "socials",
      type: "group",
      fields: [
        { name: "facebook", type: "text" },
        { name: "instagram", type: "text" },
        { name: "tiktok", type: "text" },
      ],
    },
  ],
};
