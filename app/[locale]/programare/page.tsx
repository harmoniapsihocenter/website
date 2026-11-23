import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Phone } from "@phosphor-icons/react/ssr";
import { locations, services, site, t, team } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { BookingFlow, BookingFromParams } from "@/components/programare/booking-flow";
import { PageMotion } from "@/components/motion";

export const metadata: Metadata = {
  title: "Programare online",
  description: "Cereți o programare la psihiatru, psiholog, psihoterapeut sau logoped la Harmonia Psihocenter, Cluj-Napoca.",
  alternates: { canonical: "/programare" },
};

const teamOf = (...slugs: string[]) => services.filter((s) => slugs.includes(s.slug)).flatMap((s) => s.team);

// Service options + who offers each (from services.json `team`). CES/CAS reuse the matching service teams.
const flow = {
  services: [
    ...services.map((s) => ({ value: s.slug, label: t(s.title), team: s.team, online: !!s.online })),
    { value: "ces", label: "Evaluări pentru dosarul CES", team: teamOf("psihologie-clinica", "psihiatrie-pediatrica", "logopedie"), online: false },
    { value: "cas", label: "Consultație prin CAS (cu bilet de trimitere)", team: teamOf("psihiatrie-adulti", "psihiatrie-pediatrica"), online: false },
  ].map((o) => ({ ...o, team: [...new Set(o.team)] })),
  people: team.map((p) => ({ slug: p.slug, name: p.name, role: t(p.role), photo: p.photo, locations: p.locations })),
  places: locations.map((l) => ({ id: l.id, name: t(l.name), street: t(l.street) })),
};

const next = [
  "Recepția verifică disponibilitatea specialistului ales.",
  "Vă sunăm sau vă scriem pentru a confirma ziua și ora.",
  "Primiți confirmarea programării. Vă așteptăm!",
];

export default function BookingPage() {
  return (
    <>
      <PageHero
        title="Programare"
        lede="Alegeți serviciul, specialistul și ora potrivită. Cererea nu este încă o programare: recepția o verifică și revine cu o confirmare."
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pb-28">
        <div className="min-w-0 lg:col-span-8">
          {/* ?serviciu= / ?specialist= are read on the client; the fallback is the plain flow, prerendered. */}
          <Suspense fallback={<BookingFlow {...flow} />}>
            <BookingFromParams {...flow} />
          </Suspense>
        </div>

        <aside className="lg:col-span-4">
          <div className="space-y-8 rounded-3xl bg-olive p-6 text-white sm:p-8 lg:sticky lg:top-28">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Ce urmează</h2>
              <ol className="mt-5 space-y-4">
                {next.map((n, i) => (
                  <li key={n} className="flex gap-4 text-sm leading-relaxed">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-lime text-xs font-semibold text-olive-900">{i + 1}</span>
                    <span className="pt-1">{n}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="border-t border-white/20 pt-6">
              <h2 className="text-sm font-semibold">Preferați telefonul?</h2>
              <ul className="mt-3 space-y-1">
                {locations.map((l) => (
                  <li key={l.id}>
                    <a href={`tel:${l.phone}`} className="flex min-h-11 items-center gap-3 font-semibold hover:text-lime">
                      <Phone size={18} aria-hidden /> {l.phoneDisplay}
                      <span className="text-xs font-normal text-white/70">{t(l.name)}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-center gap-3 text-sm text-white/80">
                <Clock size={18} aria-hidden /> {t(site.hours)}
              </p>
            </div>
            <p className="border-t border-white/20 pt-6 text-sm leading-relaxed text-white/80">
              Pentru consultații prin CAS aveți nevoie de bilet de trimitere de la medicul de familie.
            </p>
          </div>
        </aside>
      </section>
      <PageMotion />
    </>
  );
}
