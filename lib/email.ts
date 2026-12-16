import "server-only";
import { getTranslations } from "next-intl/server";
import { getPayload } from "payload";
import config from "@payload-config";
import type { BookingInput, ContactInput, Lang } from "./booking.ts";
import { layout, plain } from "./email-html.ts";
import { errorSummary } from "../payload/email.ts";

export type Mail = { to: string; subject: string; html: string; text: string; headers?: Record<string, string> };

const t = (locale: Lang) => getTranslations({ locale, namespace: "Emails" });

function mail(to: string, subject: string, title: string, intro: string, rows: [string, string][], footer: string, cta?: { href: string; label: string }, headers?: Record<string, string>): Mail {
  return { to, subject, html: layout(title, intro, rows, cta, footer), text: plain(title, intro, rows, cta), headers };
}

async function bookingRows(d: BookingInput, locale: Lang): Promise<[string, string][]> {
  const tr = await t(locale);
  const rows: [string, string][] = [
    [tr("service"), d.serviceLabel],
    ...(d.payment ? [[tr("paymentLabel"), tr(`payment.${d.payment}`)] as [string, string]] : []),
    [tr("language"), tr(`languages.${d.language}`)],
    [tr("specialist"), d.specialist?.name ?? tr("anySpecialist")],
    [tr("location"), d.online ? tr("online") : (d.location?.name ?? "—")],
    [tr("urgency"), tr(d.urgency)],
    [tr("name"), d.name],
    [tr("phone"), d.phone],
    [tr("email"), d.email],
  ];
  if (d.notes) rows.push([tr("notes"), d.notes]);
  return rows;
}

/** To the visitor, in the page language. */
export async function bookingConfirmation(d: BookingInput): Promise<Mail> {
  const tr = await t(d.locale);
  return mail(d.email, tr("bookingSubject"), tr("bookingTitle"), tr("bookingIntro", { name: d.name }), await bookingRows(d, d.locale), tr("footer"));
}

/** To reception, always in Romanian, with a link to the request in the admin. */
export async function bookingReception(d: BookingInput, id: number | string, site: { email: string; url: string }): Promise<Mail> {
  const tr = await t("ro");
  const subject = `${d.urgency === "urgent" ? "URGENT · " : ""}${tr("receptionBookingSubject", { id: String(id), service: d.serviceLabel })}`;
  return mail(
    site.email,
    subject,
    tr("receptionBookingTitle"),
    tr("receptionBookingIntro"),
    await bookingRows(d, "ro"),
    tr("footer"),
    { href: `${site.url}/admin/collections/booking-requests/${id}`, label: tr("openAdmin") },
    { "X-Request-Id": String(id) },
  );
}

async function contactRows(d: ContactInput, locale: Lang): Promise<[string, string][]> {
  const tr = await t(locale);
  const rows: [string, string][] = [
    [tr("name"), d.name],
    [tr("phone"), d.phone],
    [tr("email"), d.email],
  ];
  if (d.subject) rows.push([tr("subject"), d.subject]);
  rows.push([tr("message"), d.message]);
  return rows;
}

export async function contactConfirmation(d: ContactInput): Promise<Mail> {
  const tr = await t(d.locale);
  return mail(d.email, tr("contactSubject"), tr("contactTitle"), tr("contactIntro", { name: d.name }), await contactRows(d, d.locale), tr("footer"));
}

export async function contactReception(d: ContactInput, site: { email: string }): Promise<Mail> {
  const tr = await t("ro");
  return mail(site.email, tr("receptionContactSubject"), tr("receptionContactTitle"), tr("receptionContactIntro"), await contactRows(d, "ro"), tr("footer"));
}

/** Sends every mail; failures are logged and never thrown (the request is already stored). */
export async function sendAll(mails: Mail[]): Promise<void> {
  const payload = await getPayload({ config });
  const from = process.env.EMAIL_FROM;
  const results = await Promise.allSettled(mails.map((m) => payload.sendEmail(from ? { ...m, from } : m)));
  results.forEach((r, i) => {
    if (r.status === "rejected") payload.logger.error(`email failed: ${mails[i].subject} (${errorSummary(r.reason)})`);
  });
}
