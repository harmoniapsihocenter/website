import type { Metadata } from "next";
import { team, t, type Specialist } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { PersonCard } from "@/components/person-card";
import { CtaSection } from "@/components/cta-band";
import { PageMotion } from "@/components/motion";

// Ported from the old echipa-harmonia-psihocenter.html
export const metadata: Metadata = {
  title: { absolute: "Echipa - Harmonia Psihocenter - Echipa de profesioniști" },
  description: "Psihiatri, psihologi, psihoterapeuți și logopezi pentru copii și adulți, în Cluj-Napoca.",
  alternates: { canonical: "/echipa" },
};

// Groups derived from the role text, in display order.
const groups: { title: string; match: (role: string) => boolean }[] = [
  { title: "Psihiatrie pentru adulți", match: (r) => r.includes("psihiatrie") && !r.includes("pediatric") },
  { title: "Psihiatrie pediatrică", match: (r) => r.includes("pediatric") },
  { title: "Psihologie și psihoterapie", match: (r) => r.startsWith("psiholog") || r.startsWith("psihoterapeut") },
  { title: "Logopedie", match: (r) => r.startsWith("logoped") },
];

export default function TeamPage() {
  const byGroup = groups.map((g) => ({
    ...g,
    people: team.filter((p: Specialist) => g.match(t(p.role).toLowerCase())),
  }));

  return (
    <>
      <PageHero
        title="Specialiștii noștri"
        lede={`${team.length} medici, psihologi, psihoterapeuți și logopezi cu experiență, pentru copii și adulți, în română și maghiară.`}
      />

      <div className="mx-auto max-w-7xl space-y-20 px-4 pb-20 sm:px-6 lg:space-y-28 lg:px-8 lg:pb-28">
        {byGroup.map((g, i) => (
          <section key={g.title} aria-labelledby={`grup-${i}`} className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <div data-reveal className="lg:col-span-3">
              <div className="border-t border-ink/80 pt-5 lg:sticky lg:top-28">
                <h2 id={`grup-${i}`} className="text-2xl font-semibold tracking-tight text-balance">
                  {g.title}
                </h2>
                <p className="mt-2 text-sm text-ink-soft tabular-nums">{g.people.length} specialiști</p>
              </div>
            </div>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:col-span-9 lg:gap-x-6">
              {g.people.map((p) => (
                <li key={p.slug} data-reveal>
                  <PersonCard p={p} sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw" />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <CtaSection />
      <PageMotion />
    </>
  );
}
