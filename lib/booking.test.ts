import { test } from "node:test";
import assert from "node:assert/strict";
import {
  candidates,
  autoLanguage,
  languagesFor,
  exclude,
  localize,
  locationOptions,
  validateBooking,
  validateContact,
  type FlowData,
} from "./booking.ts";

const flow: FlowData = {
  services: [
    { value: "psihiatrie-adulti", docId: 1, label: "Psihiatrie adulți", team: ["a"], online: true, cas: true },
    { value: "logopedie", docId: 2, label: "Logopedie", team: ["a", "b"], online: false, cas: false },
  ],
  people: [
    { slug: "a", docId: 10, name: "A", role: "", photo: null, locations: ["zambilei", "decembrie"], languages: ["ro", "hu"] },
    { slug: "b", docId: 11, name: "B", role: "", photo: null, locations: ["zambilei"], languages: ["ro"] },
  ],
  places: [
    { key: "zambilei", docId: 20, name: "Zambilei", street: "" },
    { key: "decembrie", docId: 21, name: "Decembrie", street: "" },
  ],
};

const valid = {
  service: "logopedie",
  language: "ro",
  specialist: "b",
  location: "zambilei",
  urgency: "urgent",
  name: "Ana Pop",
  phone: "+40 744 123 456",
  email: "ana@example.ro",
  notes: "",
  consent: "on",
  locale: "hu",
};
const errorsOf = (form: Record<string, string>) => {
  const r = validateBooking(form, flow);
  return r.ok ? {} : r.errors;
};

test("candidates filters by language", () => {
  assert.deepEqual(candidates(flow, "logopedie", "hu").map((p) => p.slug), ["a"]);
});

test("languagesFor specialist", () => {
  assert.deepEqual(languagesFor(flow, "logopedie", "b"), ["ro"]);
  assert.deepEqual(languagesFor(flow, "logopedie", "any"), ["ro", "hu"]);
});

test("autoLanguage picks only when there is no choice", () => {
  assert.equal(autoLanguage(["ro", "hu"]), null);
  assert.equal(autoLanguage(["ro"]), "ro");
  assert.equal(autoLanguage([]), null);
});

test("locationOptions any", () => {
  assert.deepEqual(locationOptions(flow, "psihiatrie-adulti", "ro", "any").map((o) => o.value), ["zambilei", "decembrie", "online"]);
  assert.deepEqual(locationOptions(flow, "logopedie", "ro", "b").map((o) => o.value), ["zambilei"]);
});

test("valid booking", () => {
  const r = validateBooking(valid, flow);
  assert.ok(r.ok);
  assert.equal(r.data.specialist?.slug, "b");
  assert.equal(r.data.online, false);
  assert.equal(r.data.locale, "hu");
});

test("rejects unknown specialist", () => {
  assert.equal(errorsOf({ ...valid, specialist: "zz" }).specialist, "invalid");
});

test("rejects specialist without language", () => {
  assert.equal(errorsOf({ ...valid, language: "hu" }).specialist, "invalid");
});

test("rejects location not offered", () => {
  assert.equal(errorsOf({ ...valid, location: "decembrie" }).location, "invalid");
});

test("phone formats", () => {
  for (const phone of ["+40 744 123 456", "0744-123-456", "(0264) 123456"]) assert.equal(errorsOf({ ...valid, phone }).phone, undefined, phone);
  for (const phone of ["abc", "123"]) assert.equal(errorsOf({ ...valid, phone }).phone, "phone", phone);
});

test("missing consent and email", () => {
  const noConsent: Record<string, string> = { ...valid };
  delete noConsent.consent;
  const e = errorsOf({ ...noConsent, email: "x@" });
  assert.equal(e.consent, "required");
  assert.equal(e.email, "email");
});

test("contact valid / too long", () => {
  const form = { name: "Ana Pop", phone: "0744123456", email: "ana@example.ro", subject: "", message: "Salut", consent: "on", locale: "ro" };
  assert.ok(validateContact(form).ok);
  const r = validateContact({ ...form, message: "x".repeat(2001) });
  assert.equal(r.ok ? undefined : r.errors.message, "tooLong");
});

test("localize swaps labels to the visitor's language", () => {
  const r = validateBooking(valid, flow);
  assert.ok(r.ok);
  const en: FlowData = {
    services: flow.services.map((s) => ({ ...s, label: s.value === "logopedie" ? "Speech therapy" : s.label })),
    people: flow.people,
    places: flow.places.map((p) => ({ ...p, name: p.key === "zambilei" ? "Zambilei practice" : p.name })),
  };
  const d = localize(r.data, en);
  assert.equal(d.serviceLabel, "Speech therapy");
  assert.equal(d.location?.name, "Zambilei practice");
  assert.equal(r.data.serviceLabel, "Logopedie"); // stored data stays as validated
});

test("exclude drops rejected options everywhere", () => {
  const f = exclude(flow, ["b", "decembrie"]);
  assert.deepEqual(f.people.map((p) => p.slug), ["a"]);
  assert.deepEqual(f.services.find((s) => s.value === "logopedie")?.team, ["a"]);
  assert.deepEqual(f.places.map((p) => p.key), ["zambilei"]);
  assert.equal(exclude(flow, []), flow);
});

test("CAS: online is hidden, payment stored only for CAS services and valid values", () => {
  assert.ok(locationOptions(flow, "psihiatrie-adulti", "ro", "a").some((o) => o.value === "online"));
  assert.ok(!locationOptions(flow, "psihiatrie-adulti", "ro", "a", "cas").some((o) => o.value === "online"));
  const adult = { ...valid, service: "psihiatrie-adulti", specialist: "a", location: "decembrie" };
  const r = validateBooking({ ...adult, payment: "cas" }, flow);
  assert.ok(r.ok && r.data.payment === "cas");
  const online = validateBooking({ ...adult, payment: "cas", location: "online" }, flow);
  assert.ok(!online.ok && online.errors.location === "invalid");
  const bogus = validateBooking({ ...adult, payment: "x" }, flow);
  assert.ok(bogus.ok && bogus.data.payment === null);
  const notCas = validateBooking({ ...valid, payment: "cas" }, flow);
  assert.ok(notCas.ok && notCas.data.payment === null);
});
