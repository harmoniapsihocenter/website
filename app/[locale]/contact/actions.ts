"use server";

import { getSite } from "@/lib/content";
import { LANGS, validateContact, type ContactState, type Lang } from "@/lib/booking";
import { contactConfirmation, contactReception, sendAll } from "@/lib/email";

// Contact messages are not stored (spec): two emails only.
export async function submitContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  if (String(form.get("website") ?? "")) return { status: "ok" }; // honeypot

  const raw = Object.fromEntries([...form.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]));
  const locale: Lang = (LANGS as string[]).includes(raw.locale) ? (raw.locale as Lang) : "ro";
  const result = validateContact({ ...raw, locale });
  if (!result.ok) return { status: "error", errors: result.errors };

  const site = await getSite();
  await sendAll([await contactConfirmation(result.data), await contactReception(result.data, { email: site.email })]);
  return { status: "ok" };
}
