import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { currentLocale, getPrices, pricesByKey, type Locale } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { PriceList } from "@/components/price-list";
import { CtaSection } from "@/components/cta-band";
import { ButtonLink, TextLink } from "@/components/ui";
import { PageMotion } from "@/components/motion";

export async function generateMetadata({ params }: PageProps<"/[locale]/ces">): Promise<Metadata> {
  const tr = await getTranslations("Ces");
  return pageMetadata({ locale: (await params).locale as Locale, href: "/ces", title: tr("title"), description: tr("metaDescription") });
}

export default async function CesPage() {
  const [tr, tc, tn, prices] = await Promise.all([getTranslations("Ces"), getTranslations("Common"), getTranslations("Nav"), currentLocale().then(getPrices)]);
  const evaluations = tr.raw("evaluations") as { title: string; text: string }[];
  const documents = tr.raw("documents") as string[];
  const steps = tr.raw("steps") as string[];
  return (
    <>
      <PageHero
        title={tr("title")}
        lede={tr("lede")}
        crumbs={[{ href: "/servicii", label: tn("servicii") }]}
      >
        <ButtonLink href={{ pathname: "/programare", query: { serviciu: "ces" } }}>{tc("book")}</ButtonLink>
      </PageHero>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pb-28">
        <div data-reveal className="overflow-hidden lg:col-span-5">
          <Image
            data-parallax
            src="/images/clinic/evaluari.webp"
            alt={tr("imageAlt")}
            width={848}
            height={1272}
            preload
            sizes="(min-width: 1024px) 480px, 100vw"
            className="aspect-[4/5] w-full scale-110 object-cover"
          />
        </div>
        <div className="lg:col-span-7">
          <h2 data-reveal className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {tr("evaluationsTitle")}
          </h2>
          <p data-reveal className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            {tr("evaluationsLede")}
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
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tr("documentsTitle")}</h2>
            <ul className="mt-8 border-t border-white/40">
              {documents.map((d) => (
                <li key={d} className="flex gap-4 border-b border-white/20 py-4">
                  <Check size={20} weight="bold" className="mt-0.5 shrink-0 text-lime" aria-hidden />
                  {d}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-white/75">{tr("documentsNote")}</p>
          </div>
          <div data-reveal>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tr("stepsTitle")}</h2>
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
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">{tn("preturi")}</h2>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <TextLink href="/preturi">{tr("linkPrices")}</TextLink>
          </div>
        </div>
        <div className="lg:col-span-8">
          {/* CES is for children: the shared adult+child consultation price shows under a child-only name here. */}
          <PriceList
            items={pricesByKey(prices, ["examen-psihologic", "consult-psihiatric", "logopedie", "certificat-a5", "referat-medical"]).map((p) =>
              p.key === "consult-psihiatric" ? { ...p, name: tr("childConsult") } : p,
            )}
          />
        </div>
      </section>

      <CtaSection />
      <PageMotion />
    </>
  );
}
