import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { team, t, type Locale, type Specialist } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { PersonCard } from "@/components/person-card";
import { CtaSection } from "@/components/cta-band";
import { PageMotion } from "@/components/motion";

// Title ported from the old echipa-harmonia-psihocenter.html, hu/harmonia-psihocenter-csapat.html.
export async function generateMetadata({ params }: PageProps<"/[locale]/echipa">): Promise<Metadata> {
  const tr = await getTranslations("Team.meta");
  return pageMetadata({ locale: (await params).locale as Locale, href: "/echipa", title: tr("title"), absolute: true, description: tr("description") });
}

// Groups derived from the (RO) role text, in display order; titles in messages Team.groups.
const groups: { key: string; match: (role: string) => boolean }[] = [
  { key: "adult", match: (r) => r.includes("psihiatrie") && !r.includes("pediatric") },
  { key: "child", match: (r) => r.includes("pediatric") },
  { key: "psy", match: (r) => r.startsWith("psiholog") || r.startsWith("psihoterapeut") },
  { key: "speech", match: (r) => r.startsWith("logoped") },
];

export default async function TeamPage() {
  const tr = await getTranslations("Team");
  const byGroup = groups.map((g) => ({
    title: tr(`groups.${g.key}`),
    people: team.filter((p: Specialist) => g.match(t(p.role, "ro").toLowerCase())),
  }));

  return (
    <>
      <PageHero
        title={tr("title")}
        lede={tr("lede", { count: team.length })}
      />

      <div className="mx-auto max-w-7xl space-y-20 px-4 pb-20 sm:px-6 lg:space-y-28 lg:px-8 lg:pb-28">
        {byGroup.map((g, i) => (
          <section key={g.title} aria-labelledby={`grup-${i}`} className="grid gap-8 lg:grid-cols-12 lg:gap-16">
            <div data-reveal className="lg:col-span-3">
              <div className="border-t border-ink/80 pt-5 lg:sticky lg:top-28">
                <h2 id={`grup-${i}`} className="text-2xl font-semibold tracking-tight text-balance">
                  {g.title}
                </h2>
                <p className="mt-2 text-sm text-ink-soft tabular-nums">{tr("count", { count: g.people.length })}</p>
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
