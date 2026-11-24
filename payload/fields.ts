import type { ArrayField, TextFieldSingleValidation, TextField } from "payload";

export const slugRule: TextFieldSingleValidation = (v) =>
  typeof v === "string" && /^[a-z0-9-]+$/.test(v) ? true : "Doar a-z, 0-9 și -";

export const slug = (name = "slug"): TextField => ({
  name,
  type: "text",
  unique: true,
  index: true,
  required: true,
  validate: slugRule,
});

export const textArray = (name: string): ArrayField => ({
  name,
  type: "array",
  fields: [{ name: "text", type: "text", localized: true, required: true }],
});
