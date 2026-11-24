import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { getPrices, type Locale, type PriceCategory } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { PriceList } from "@/components/price-list";
import { CtaSection } from "@/components/cta-band";
import { PageMotion } from "@/components/motion";

// Title ported from the old preturi-consultari-sedinte.html (+ en/hu versions).
export async function generateMetadata({ params }: PageProps<"/[locale]/preturi">): Promise<Metadata> {
  const tr = await getTranslations("Prices.meta");
  return pageMetadata({ locale: (await params).locale as Locale, href: "/preturi", title: tr("title"), absolute: true, description: tr("description") });
}

// Display order; titles and notes in messages Prices.categories.<id>.
const categories: PriceCategory[] = ["psihiatrie", "psihoterapie", "psihologie", "logopedie", "acte"];

export default async function PricesPage({ params }: PageProps<"/[locale]/preturi">) {
  const tr = await getTranslations("Prices");
  const prices = await getPrices((await params).locale as Locale);
  return (
    <>
      <PageHero
        title={tr("title")}
        lede={tr("lede")}
      />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/cas"
          data-reveal
          className="group flex flex-col gap-4 rounded-3xl bg-olive p-6 text-white transition hover:bg-olive-700 sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <p className="max-w-2xl text-base leading-relaxed">
            <span className="mr-2 rounded-full bg-lime px-2.5 py-0.5 text-xs font-semibold tracking-wide text-olive-900 uppercase">CAS</span>
            {tr("casNote")}
          </p>
          <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold">
            {tr("casLink")}
            <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-20 sm:px-6 lg:space-y-20 lg:px-8 lg:py-28">
        {categories.map((id) => (
          <section key={id} className="grid gap-6 lg:grid-cols-12 lg:gap-16">
            <div data-reveal className="lg:col-span-4">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{tr(`categories.${id}.title`)}</h2>
              {tr.has(`categories.${id}.note`) && <p className="mt-3 text-sm leading-relaxed text-ink-soft">{tr(`categories.${id}.note`)}</p>}
            </div>
            <div className="rounded-3xl bg-white px-6 py-2 shadow-soft sm:px-8 lg:col-span-8 [&_li:last-child]:border-b-0 [&_ul]:border-t-0">
              <PriceList items={prices.filter((p) => p.category === id)} showCas />
            </div>
          </section>
        ))}
      </div>

      <CtaSection title={tr("cta")} />
      <PageMotion />
    </>
  );
}
