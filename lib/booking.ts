// Booking flow data, filtering rules and server-side validation.
// Shared by the client flow and the Server Actions, so it imports types only (no server code, no aliases).
import type { Location, Service, Specialist } from "./content.ts";

export type Lang = "ro" | "en" | "hu";
export const LANGS: Lang[] = ["ro", "en", "hu"];
export const ANY = "any";
export type Urgency = "urgent" | "flexible";
const URGENCIES: Urgency[] = ["urgent", "flexible"];
/** Asked only for services marked CAS in the admin. */
export type Payment = "cas" | "private";
export const PAYMENTS: Payment[] = ["cas", "private"];

export type ServiceOption = { value: string; docId: number | null; label: string; team: string[]; online: boolean; cas: boolean };
export type Person = { slug: string; docId: number; name: string; role: string; photo: string | null; locations: string[]; languages: Lang[] };
export type Place = { key: string; docId: number; name: string; street: string };
export type FlowData = { services: ServiceOption[]; people: Person[]; places: Place[] };

/** Service options + who offers each (the service's `team` relation). CES / CAS reuse the matching service teams. */
export function buildFlowData(services: Service[], team: Specialist[], locations: Location[], labels: { ces: string; cas: string }): FlowData {
  const teamOf = (...slugs: string[]) => services.filter((s) => slugs.includes(s.slug)).flatMap((s) => s.team.map((p) => p.slug));
  return {
    services: [
      ...services.map((s) => ({ value: s.slug, docId: s.id, label: s.title, team: s.team.map((p) => p.slug), online: !!s.online, cas: !!s.cas })),
      { value: "ces", docId: null, label: labels.ces, team: teamOf("psihologie-clinica", "psihiatrie-pediatrica", "logopedie"), online: false, cas: false },
      { value: "cas", docId: null, label: labels.cas, team: teamOf("psihiatrie-adulti", "psihiatrie-pediatrica"), online: false, cas: false },
    ].map((o) => ({ ...o, team: [...new Set(o.team)] })),
    people: team.map((p) => ({
      slug: p.slug,
      docId: p.id,
      name: p.name,
      role: p.role,
      photo: p.photo?.url ?? null,
      locations: p.locations.map((l) => l.key),
      languages: (p.languages ?? []) as Lang[],
    })),
    places: locations.map((l) => ({ key: l.key, docId: l.id, name: l.name, street: l.street ?? "" })),
  };
}

/** The flow without options the server rejected (removed in the admin after the page loaded). */
export function exclude(flow: FlowData, values: string[]): FlowData {
  if (!values.length) return flow;
  return {
    services: flow.services.filter((s) => !values.includes(s.value)).map((s) => ({ ...s, team: s.team.filter((p) => !values.includes(p)) })),
    people: flow.people.filter((p) => !values.includes(p.slug)),
    places: flow.places.filter((p) => !values.includes(p.key)),
  };
}

/** People in the service team who speak `lang` (any language when null). */
export function candidates(flow: FlowData, service: string, lang: Lang | null): Person[] {
  const team = flow.services.find((s) => s.value === service)?.team ?? [];
  return flow.people.filter((p) => team.includes(p.slug) && (!lang || p.languages.includes(lang)));
}

/** Languages with at least one candidate; restricted to the specialist when one is chosen. */
export function languagesFor(flow: FlowData, service: string | null, specialist: string | null): Lang[] {
  const pool = service ? candidates(flow, service, null) : flow.people;
  const who = specialist && specialist !== ANY ? pool.filter((p) => p.slug === specialist) : pool;
  return LANGS.filter((l) => who.some((p) => p.languages.includes(l)));
}

/** The visitor picks the language; it is set for them only when there is no choice. */
export const autoLanguage = (available: Lang[]): Lang | null => (available.length === 1 ? available[0] : null);

/** Places of the specialist (or of every candidate for "any"), plus "online" for online services, except through CAS (in person only). Online label is the UI's job. */
export function locationOptions(flow: FlowData, service: string, lang: Lang, specialist: string, payment: Payment | null = null) {
  const who = specialist === ANY ? candidates(flow, service, lang) : flow.people.filter((p) => p.slug === specialist);
  const opts = flow.places
    .filter((pl) => who.some((p) => p.locations.includes(pl.key)))
    .map((pl) => ({ value: pl.key, label: pl.name, sub: pl.street }));
  if (payment !== "cas" && flow.services.find((s) => s.value === service)?.online) opts.push({ value: "online", label: "", sub: "" });
  return opts;
}

export type BookingField = "service" | "payment" | "language" | "specialist" | "location" | "urgency" | "name" | "phone" | "email" | "notes" | "consent" | "locale";
export type ContactField = "name" | "phone" | "email" | "subject" | "message" | "consent" | "locale";
export type ErrorCode = "required" | "invalid" | "email" | "phone" | "tooLong";
export type Result<T, F extends string> = { ok: true; data: T } | { ok: false; errors: Partial<Record<F, ErrorCode>> };

export type BookingInput = {
  service: string;
  serviceDocId: number | null;
  serviceLabel: string;
  language: Lang;
  specialist: Person | null;
  location: Place | null;
  online: boolean;
  /** null: the service has no CAS option. */
  payment: Payment | null;
  urgency: Urgency;
  name: string;
  phone: string;
  email: string;
  notes: string;
  locale: Lang;
};
export type ContactInput = { name: string; phone: string; email: string; subject: string; message: string; locale: Lang };

/** Server Action results (exported here so client components don't import the action files' types). */
export type FormState<F extends string> =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; errors: Partial<Record<F, ErrorCode>> }
  | { status: "failed" };
export type BookingState = FormState<BookingField>;
export type ContactState = FormState<ContactField>;

const isLang = (v: string): v is Lang => (LANGS as string[]).includes(v);

// Contact details shared by both forms. Writes errors into `e`, returns the trimmed values.
function person(f: Record<string, string>, e: Partial<Record<ContactField, ErrorCode>>) {
  const v = (k: string) => (f[k] ?? "").trim();
  const name = v("name");
  const phone = v("phone");
  const email = v("email");
  if (!name) e.name = "required";
  else if (name.length < 2 || name.length > 100) e.name = "invalid";
  if (!phone) e.phone = "required";
  else if (!/^[0-9+()\-.\s]{8,20}$/.test(phone) || phone.replace(/\D/g, "").length < 8) e.phone = "phone";
  if (!email) e.email = "required";
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "email";
  if (f.consent !== "on") e.consent = "required";
  const locale = v("locale");
  if (!isLang(locale)) e.locale = "invalid";
  return { name, phone, email, locale: locale as Lang };
}

export function validateBooking(form: Record<string, string>, flow: FlowData): Result<BookingInput, BookingField> {
  const e: Partial<Record<BookingField, ErrorCode>> = {};
  const v = (k: string) => (form[k] ?? "").trim();
  const base = person(form, e);
  const notes = v("notes");
  if (notes.length > 2000) e.notes = "tooLong";

  const svc = flow.services.find((s) => s.value === v("service"));
  if (!svc) e.service = v("service") ? "invalid" : "required";
  // ponytail: no error when missing (e.g. the service got its CAS box ticked after the page loaded); reception asks by phone.
  const payment = svc?.cas && PAYMENTS.includes(v("payment") as Payment) ? (v("payment") as Payment) : null;
  const language = v("language");
  if (!isLang(language)) e.language = language ? "invalid" : "required";
  const urgency = v("urgency") as Urgency;
  if (!URGENCIES.includes(urgency)) e.urgency = urgency ? "invalid" : "required";

  let specialist: Person | null = null;
  let location: Place | null = null;
  const slug = v("specialist");
  const loc = v("location");
  if (svc && isLang(language)) {
    const pool = candidates(flow, svc.value, language);
    if (!slug) e.specialist = "required";
    else if (slug !== ANY) {
      specialist = pool.find((p) => p.slug === slug) ?? null;
      if (!specialist) e.specialist = "invalid";
    } else if (!pool.length) e.specialist = "invalid";
    if (!e.specialist) {
      const opts = locationOptions(flow, svc.value, language, slug, payment).map((o) => o.value);
      if (opts.length ? !opts.includes(loc) : loc) e.location = loc ? "invalid" : "required";
      location = flow.places.find((p) => p.key === loc) ?? null;
    }
  }

  if (Object.keys(e).length) return { ok: false, errors: e };
  return {
    ok: true,
    data: {
      service: svc!.value,
      serviceDocId: svc!.docId,
      serviceLabel: svc!.label,
      language: language as Lang,
      specialist,
      location,
      online: loc === "online",
      payment,
      urgency,
      notes,
      ...base,
    },
  };
}

/** The same request with service / place / specialist labels from another locale's flow (slugs and keys match across locales). */
export function localize(d: BookingInput, flow: FlowData): BookingInput {
  return {
    ...d,
    serviceLabel: flow.services.find((s) => s.value === d.service)?.label ?? d.serviceLabel,
    location: d.location ? (flow.places.find((p) => p.key === d.location!.key) ?? d.location) : null,
    specialist: d.specialist ? (flow.people.find((p) => p.slug === d.specialist!.slug) ?? d.specialist) : null,
  };
}

export function validateContact(form: Record<string, string>): Result<ContactInput, ContactField> {
  const e: Partial<Record<ContactField, ErrorCode>> = {};
  const base = person(form, e);
  const subject = (form.subject ?? "").trim();
  const message = (form.message ?? "").trim();
  if (subject.length > 200) e.subject = "tooLong";
  if (!message) e.message = "required";
  else if (message.length > 2000) e.message = "tooLong";
  return Object.keys(e).length ? { ok: false, errors: e } : { ok: true, data: { ...base, subject, message } };
}
