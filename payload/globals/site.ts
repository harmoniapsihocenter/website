import type { GlobalConfig } from "payload";
import { revalidate } from "../hooks/revalidate.ts";

export const Site: GlobalConfig = {
  slug: "site",
  label: "Setări site",
  admin: { group: "Clinică" },
  hooks: { afterChange: revalidate("site").afterChange },
  fields: [
    { name: "name", type: "text", required: true },
    {
      name: "url",
      type: "text",
      required: true,
      admin: { readOnly: true },
      validate: (v: string | null | undefined) => (v && /^https:\/\/[^\s/]+$/.test(v) ? true : "Format: https://domeniu (fără / la final)"),
    },
    { name: "email", type: "email", required: true },
    { name: "bookingHref", type: "text" },
    {
      name: "notice",
      type: "group",
      label: "Bară de informare",
      admin: { description: "Bandă verde închis sub meniu, pe toate paginile. Apare doar dacă este pornită și are mesaj." },
      fields: [
        { name: "enabled", type: "checkbox", defaultValue: false, label: "Afișează bara" },
        { name: "text", type: "text", localized: true, label: "Mesaj" },
        { name: "href", type: "text", label: "Link (opțional)", admin: { description: "Ex.: /programare sau https://..." } },
      ],
    },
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
