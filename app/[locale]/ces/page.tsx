import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "@phosphor-icons/react/ssr";
import { priceOf, site } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { PriceList } from "@/components/price-list";
import { CtaSection } from "@/components/cta-band";
import { ButtonLink, TextLink } from "@/components/ui";
import { PageMotion } from "@/components/motion";

export const metadata: Metadata = {
  title: "Evaluări pentru dosarul CES",
  description:
    "Evaluări psihologice și psihiatrice pentru comisiile CES/CJRAE, în română și maghiară. Vă ajutăm să întocmiți și să completați dosarul CES.",
  alternates: { canonical: "/ces" },
};

const evaluations = [
  { title: "Evaluare psihologică", text: "Examen psihologic cu teste standardizate și raport scris pentru comisie." },
  { title: "Evaluare psihiatrică pediatrică", text: "Consultație și document medical de la medicul psihiatru pediatru." },
  { title: "Evaluare logopedică", text: "Pentru copiii cu dificultăți de vorbire, limbaj, citire sau scriere." },
  { title: "Certificate și referate", text: "Certificat A5, referat medical și adeverințe, la nevoie." },
];

const documents = [
  "Certificatul de naștere al copilului și actele de identitate ale părinților",
  "Documente medicale anterioare: scrisori medicale, rezultate ale evaluărilor",
  "Caracterizarea psihopedagogică de la școală sau grădiniță",
  "Recomandarea medicului de familie sau a specialistului, dacă există",
];

const steps = [
  "Ne sunați și stabilim de ce evaluări are nevoie copilul.",
  "Evaluările au loc la cabinet, în una sau mai multe întâlniri.",
  "Primiți rapoartele și documentele, gata pentru depunere la CJRAE.",
];

export default function CesPage() {
  return (
    <>
      <PageHero
        title="Evaluări pentru dosarul CES"
        lede="Oferim sprijin în întocmirea și completarea dosarului CES. Evaluările și investigațiile necesare sunt disponibile în limba română și maghiară."
        crumbs={[{ href: "/servicii", label: "Servicii" }]}
      >
        <ButtonLink href={{ pathname: "/programare", query: { serviciu: "ces" } }}>Programează-te</ButtonLink>
      </PageHero>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pb-28">
        <div data-reveal className="overflow-hidden lg:col-span-5">
          <Image
            data-parallax
            src="/images/clinic/evaluari.webp"
            alt="Materiale pentru evaluarea psihologică a copiilor"
            width={848}
            height={1272}
            preload
            sizes="(min-width: 1024px) 480px, 100vw"
            className="aspect-[4/5] w-full scale-110 object-cover"
          />
        </div>
        <div className="lg:col-span-7">
          <h2 data-reveal className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Ce evaluări facem
          </h2>
          <p data-reveal className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Certificatul de orientare școlară și profesională (CES) se obține de la comisia CJRAE, pe baza unor evaluări de
            specialitate. Le puteți face pe toate la noi, cu o echipă care lucrează împreună.
          </p>
          <ul className="mt-10 grid gap-px bg-ink/15 sm:grid-cols-2">
            {evaluations.map((e) => (
              <li key={e.title} data-reveal className="bg-paper py-6 sm:p-6 sm:[&:nth-child(odd)]:pl-0">
                <h3 className="text-lg font-semibold tracking-tight">{e.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{e.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-olive text-white">
        <div className="mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
          <div data-reveal>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Ce documente aduceți</h2>
            <ul className="mt-8 border-t border-white/40">
              {documents.map((d) => (
                <li key={d} className="flex gap-4 border-b border-white/20 py-4">
                  <Check size={20} weight="bold" className="mt-0.5 shrink-0 text-lime" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-white/75">Lista exactă diferă de la caz la caz; vă confirmăm la telefon.</p>
          </div>
          <div data-reveal>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Pașii</h2>
            <ol className="mt-8 space-y-px bg-white/20">
              {steps.map((s, i) => (
                <li key={s} className="flex gap-5 bg-olive py-5">
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lime text-sm font-semibold text-olive-900">{i + 1}</span>
                  <p className="pt-2 leading-relaxed">{s}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-28">
        <div data-reveal className="lg:col-span-4">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Prețuri</h2>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <TextLink href="/teste">Teste psihologice</TextLink>
            <TextLink href="/preturi">Toate prețurile</TextLink>
          </div>
        </div>
        <div className="lg:col-span-8">
          <PriceList items={["examen-psihologic", "consult-psihiatric", "logopedie", "certificat-a5", "referat-medical"].map(priceOf)} />
        </div>
      </section>

      <CtaSection />
      <PageMotion />
    </>
  );
}
