import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { ViewTransition } from "react";
import { ArrowRight, ArrowUpRight, Check, Plus } from "@phosphor-icons/react/ssr";
import { conditions, services, site, t } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { CtaSection } from "@/components/cta-band";
import { ButtonLink } from "@/components/ui";
import { PageMotion } from "@/components/motion";

// Ported from the old servicii-psihiatrice-logopedie-psihoterapie-cluj.html
export const metadata: Metadata = {
  title: { absolute: "Servicii psihiatrice, de logopedie și psihoterapie - Cluj" },
  description:
    "La Harmonia Psihocenter oferim servicii psihiatrice, de logopedie și psihoterapie. Vă așteptăm cu o echipă de profesioniști.",
  alternates: { canonical: "/servicii" },
};

const extras = [
  { href: "/teste", title: "Teste psihologice", text: "DIVA-5, Raven Color și alte instrumente de evaluare." },
  { href: "/ces", title: "Dosarul CES", text: "Evaluări psihologice și medicale pentru comisii CES/CJRAE." },
  { href: "/cas", title: "Consultații prin CAS", text: "Consultații decontate, cu bilet de trimitere." },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        title="Servicii psihiatrice, de logopedie și psihoterapie"
        lede="Sănătatea mintală este la fel de importantă ca și cea fizică. Psihiatri, psihologi, psihoterapeuți și logopezi lucrează împreună, pentru adulți și pentru copii."
        crumbs={[]}
      >
        <ButtonLink href="/programare">Programează-te</ButtonLink>
        <ButtonLink href="/preturi" variant="secondary">
          Prețuri
        </ButtonLink>
      </PageHero>

      {/* Alternating photo / text rows, one per service. */}
      <section aria-label="Servicii" className="mx-auto max-w-7xl space-y-20 px-4 pb-20 sm:px-6 lg:space-y-28 lg:px-8 lg:pb-28">
        {services.map((s, i) => (
          <article key={s.slug} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-16">
            <Link
              href={{ pathname: "/servicii/[slug]", params: { slug: s.slug } }}
              data-reveal
              className={`group relative block lg:col-span-7 ${i % 2 ? "lg:order-last" : ""}`}
            >
              {/* Same name as the PageHero photo on /servicii/[slug]: the photo morphs into the hero on click. */}
              <ViewTransition name={`service-${s.slug}`} share="morph" default="none">
                <div className="overflow-hidden rounded-3xl">
                  <Image
                    src={s.image}
                    alt={t(s.imageAlt)}
                    width={1272}
                    height={848}
                    sizes="(min-width: 1024px) 700px, 100vw"
                    className="aspect-[3/2] w-full object-cover transition duration-700 ease-soft group-hover:scale-[1.03]"
                  />
                </div>
              </ViewTransition>
              <span className="absolute top-4 right-4 grid size-12 place-items-center rounded-full bg-paper text-olive-900 transition-colors group-hover:bg-lime">
                <ArrowUpRight size={20} aria-hidden />
              </span>
            </Link>
            <div data-reveal className="lg:col-span-5">
              <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{t(s.title)}</h2>
              <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">{t(s.intro)}</p>
              <ul className="mt-6 border-t border-ink/15">
                {s.forWhom.slice(0, 3).map((f) => (
                  <li key={t(f)} className="flex gap-3 border-b border-ink/15 py-3 text-sm">
                    <Check size={18} weight="bold" className="mt-0.5 shrink-0 text-olive" aria-hidden />
                    {t(f)}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <ButtonLink href={{ pathname: "/programare", query: { serviciu: s.slug } }}>Programează-te</ButtonLink>
                <Link
                  href={{ pathname: "/servicii/[slug]", params: { slug: s.slug } }}
                  className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-olive underline-offset-4 hover:underline"
                >
                  Află mai multe<span className="sr-only"> despre {t(s.title).toLowerCase()}</span>
                  <ArrowRight size={14} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Evaluations & documents: three ruled links, no cards. */}
      <section className="bg-olive text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <h2 data-reveal className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Evaluări, documente și consultații decontate
          </h2>
          <ul className="mt-12 grid gap-px bg-white/20 md:grid-cols-3">
            {extras.map((e, i) => (
              <li key={e.href} data-reveal className="bg-olive">
                <Link href={e.href} className={`group flex h-full flex-col justify-between gap-10 py-6 md:px-8 ${i === 0 ? "md:pl-0" : ""}`}>
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">{e.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/80">{e.text}</p>
                  </div>
                  <span className="grid size-12 place-items-center rounded-full bg-lime text-olive-900 transition-colors group-hover:bg-white">
                    <ArrowRight size={18} aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Conditions ported from the old services page. */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-28">
        <div data-reveal className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Cu ce vă putem ajuta</h2>
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              Dacă vă confruntați cu dificultăți emoționale sau psihologice, nu ezitați să solicitați ajutor.
            </p>
          </div>
        </div>
        <div className="border-t border-ink/80 lg:col-span-8">
          {conditions.map((c) => (
            <details key={t(c.title)} data-reveal className="group border-b border-ink/15">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold">
                {t(c.title)}
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime-100 text-olive-900 transition duration-300 group-open:rotate-45 group-open:bg-olive group-open:text-white">
                  <Plus size={16} weight="bold" aria-hidden />
                </span>
              </summary>
              <p className="max-w-2xl pb-6 text-base leading-relaxed text-ink-soft">{t(c.text)}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaSection />
      <PageMotion />
    </>
  );
}
