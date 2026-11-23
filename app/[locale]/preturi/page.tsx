import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import { prices, type PriceCategory } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { PriceList } from "@/components/price-list";
import { CtaSection } from "@/components/cta-band";
import { PageMotion } from "@/components/motion";

// Ported from the old preturi-consultari-sedinte.html
export const metadata: Metadata = {
  title: { absolute: "Prețurile ședințelor de psihoterapiei și consultațiilor" },
  description:
    "Prețuri pentru consultații psihiatrice, psihoterapie, examen psihologic, logopedie și documente medicale la Harmonia Psihocenter, Cluj-Napoca.",
  alternates: { canonical: "/preturi" },
};

const categories: { id: PriceCategory; title: string; note?: string }[] = [
  { id: "psihiatrie", title: "Psihiatrie", note: "Consultația inițială durează 45 de minute, controlul 30 de minute." },
  { id: "psihoterapie", title: "Psihoterapie", note: "O ședință durează 60 de minute, la cabinet sau online." },
  { id: "psihologie", title: "Evaluări psihologice" },
  { id: "logopedie", title: "Logopedie" },
  { id: "acte", title: "Documente și certificate" },
];

export default function PricesPage() {
  return (
    <>
      <PageHero
        title="Prețuri"
        lede="Unul dintre obiectivele noastre principale este să oferim servicii de specialitate la prețuri accesibile. Plata se face numerar, cu cardul sau prin transfer bancar."
      />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/cas"
          data-reveal
          className="group flex flex-col gap-4 rounded-3xl bg-olive p-6 text-white transition hover:bg-olive-700 sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <p className="max-w-2xl text-base leading-relaxed">
            <span className="mr-2 rounded-full bg-lime px-2.5 py-0.5 text-xs font-semibold tracking-wide text-olive-900 uppercase">CAS</span>
            Cu bilet de trimitere de la medicul de familie, consultațiile marcate pot fi gratuite, în limita fondurilor lunare.
          </p>
          <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold">
            Cum funcționează
            <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-20 sm:px-6 lg:space-y-20 lg:px-8 lg:py-28">
        {categories.map((c) => (
          <section key={c.id} className="grid gap-6 lg:grid-cols-12 lg:gap-16">
            <div data-reveal className="lg:col-span-4">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{c.title}</h2>
              {c.note && <p className="mt-3 text-sm leading-relaxed text-ink-soft">{c.note}</p>}
            </div>
            <div className="rounded-3xl bg-white px-6 py-2 shadow-soft sm:px-8 lg:col-span-8 [&_li:last-child]:border-b-0 [&_ul]:border-t-0">
              <PriceList items={prices.filter((p) => p.category === c.id)} showCas />
            </div>
          </section>
        ))}
      </div>

      <CtaSection title="Schimbarea este posibilă. Faceți primul pas către o viață mai bună." />
      <PageMotion />
    </>
  );
}
