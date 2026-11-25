"use server";

import { getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import config from "@payload-config";
import { getLocations, getServices, getSite, getTeam, safeSiteUrl } from "@/lib/content";
import { buildFlowData, LANGS, validateBooking, type BookingState, type Lang } from "@/lib/booking";
import { bookingConfirmation, bookingReception, sendAll } from "@/lib/email";

export async function submitBooking(_prev: BookingState, form: FormData): Promise<BookingState> {
  // Honeypot: bots fill every field. Pretend it worked, do nothing.
  if (String(form.get("website") ?? "")) return { status: "ok" };

  const raw = Object.fromEntries([...form.entries()].map(([k, v]) => [k, typeof v === "string" ? v : ""]));
  const locale: Lang = (LANGS as string[]).includes(raw.locale) ? (raw.locale as Lang) : "ro";

  const [tr, services, team, locations, site] = await Promise.all([
    getTranslations({ locale, namespace: "BookingPage" }),
    getServices(locale),
    getTeam(locale),
    getLocations(locale),
    getSite(),
  ]);
  const flow = buildFlowData(services, team, locations, { ces: tr("optionCes"), cas: tr("optionCas") });
  const result = validateBooking({ ...raw, locale }, flow);
  if (!result.ok) return { status: "error", errors: result.errors };
  const d = result.data;

  let id: number;
  try {
    const payload = await getPayload({ config });
    const doc = await payload.create({
      collection: "booking-requests",
      overrideAccess: true,
      data: {
        status: "new",
        urgency: d.urgency,
        name: d.name,
        phone: d.phone,
        email: d.email,
        service: d.serviceDocId,
        serviceLabel: d.serviceLabel,
        language: d.language,
        specialist: d.specialist?.docId ?? null,
        location: d.location?.docId ?? null,
        online: d.online,
        notes: d.notes,
        locale: d.locale,
      },
    });
    id = doc.id;
  } catch (err) {
    console.error("booking request not stored", err);
    return { status: "failed" };
  }

  await sendAll([await bookingConfirmation(d), await bookingReception(d, id, { email: site.email, url: safeSiteUrl(site.url) })]);
  return { status: "ok" };
}
