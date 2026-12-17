// One-off: the booking form's hardcoded "CES" option becomes a "booking only" service in the admin
// (the hardcoded "CAS" option is dropped: services carry their own CAS checkbox).
//   npx payload run scripts/add-ces-booking.ts --disable-transpile   (DATABASE_URL from env)
// Idempotent: skips when the "ces" service exists. Redeploy afterwards (the CLI cannot bust the Next cache).
// ponytail: delete this file once it has run on production.
import { getPayload } from "payload";
import config from "../payload.config.ts";

const payload = await getPayload({ config });
const exists = await payload.find({ collection: "services", where: { slug: { equals: "ces" } }, limit: 1, depth: 0 });
if (exists.docs.length) {
  console.log("ces exists, skipped");
} else {
  // Starting team: the people of the services CES assessments come from (as the hardcoded option did).
  const { docs } = await payload.find({
    collection: "services",
    where: { slug: { in: ["psihologie-clinica", "psihiatrie-pediatrica", "logopedie"] } },
    depth: 0,
    limit: 0,
  });
  const team = [...new Set(docs.flatMap((s) => (s.team ?? []).map((t) => (typeof t === "number" ? t : t.id))))];
  const doc = await payload.create({
    collection: "services",
    locale: "ro",
    data: { slug: "ces", title: "Evaluări pentru dosarul CES", bookingOnly: true, team },
  });
  await payload.update({ collection: "services", id: doc.id, locale: "en", data: { title: "Assessments for the CES file" } });
  await payload.update({ collection: "services", id: doc.id, locale: "hu", data: { title: "Vizsgálatok a CES-dossziéhoz" } });
  console.log(`ces created (id ${doc.id}, team ${team.length})`);
}
const cas = await payload.find({ collection: "services", where: { cas: { equals: true } }, depth: 0, limit: 0 });
console.log("services with CAS ticked:", cas.docs.map((s) => s.slug).join(", ") || "none");
process.exit(0);
