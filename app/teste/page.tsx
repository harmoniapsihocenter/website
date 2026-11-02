import type { Metadata } from "next";
import { priceOf, site, t, tests } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { CtaSection } from "@/components/cta-band";
import { ButtonLink, TextLink } from "@/components/ui";
import { PageMotion } from "@/components/motion";

export const metadata: Metadata = {
  title: "Teste și evaluări psihologice",
  description: "Teste psihologice disponibile la Harmonia Psihocenter din Cluj-Napoca: DIVA-5 pentru ADHD la adulți, Raven Color și altele.",
  alternates: { canonical: "/teste" },
};

export default function TestsPage() {
  return (
    <>
      <PageHero
        title="Teste și evaluări psihologice"
        lede="Instrumente standardizate, aplicate de psihologi clinicieni, pentru diagnostic, școală sau comisii. Evaluările sunt disponibile în română și maghiară."
        crumbs={[{ href: "/servicii", label: "Servicii" }]}
        image="/images/clinic/biblioteca.webp"
        imageAlt="Rafturi cu cărți de specialitate în cabinetul de psihologie"
      />

      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        {tests.map((x) => {
          const price = priceOf(x.priceId);
          const rows = [
            { label: "La ce folosește", value: t(x.purpose) },
            { label: "Pentru cine", value: t(x.forWhom) },
            { label: "Cum decurge", value: t(x.how) },
            { label: "Cine îl realizează", value: t(x.by) },
          ];
          return (
            <article key={x.slug} id={x.slug} className="grid scroll-mt-24 gap-8 border-t border-ink/80 py-12 lg:grid-cols-12 lg:gap-16 lg:py-16">
              <div data-reveal className="lg:col-span-4">
                <h2 className="text-4xl font-semibold tracking-tight text-olive sm:text-5xl">{x.name}</h2>
                <p className="mt-3 text-lg font-medium text-balance">{t(x.full)}</p>
                <p className="mt-6 text-sm text-ink-soft">
                  de la <span className="text-2xl font-semibold text-ink tabular-nums">{price.price}</span> lei
                </p>
                <div className="mt-6">
                  <ButtonLink href={site.bookingHref}>Programează-te</ButtonLink>
                </div>
              </div>
              <dl data-reveal className="grid gap-px bg-ink/15 sm:grid-cols-2 lg:col-span-8">
                {rows.map((r) => (
                  <div key={r.label} className="bg-paper py-5 sm:p-6 sm:first:pl-0 sm:[&:nth-child(3)]:pl-0">
                    <dt className="text-xs font-semibold tracking-wide text-ink-soft uppercase">{r.label}</dt>
                    <dd className="mt-2 text-base leading-relaxed">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          );
        })}

        <div data-reveal className="flex flex-wrap gap-x-8 gap-y-3 border-t border-ink/80 pt-8">
          <TextLink href="/ces">Evaluări pentru dosarul CES</TextLink>
          <TextLink href="/servicii/psihologie-clinica">Psihologie clinică</TextLink>
          <TextLink href="/preturi">Toate prețurile</TextLink>
        </div>
      </div>

      <CtaSection />
      <PageMotion />
    </>
  );
}
