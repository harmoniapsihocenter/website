import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { currentLocale, getTests, type Locale } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { CtaSection } from "@/components/cta-band";
import { ButtonLink, TextLink } from "@/components/ui";
import { PageMotion } from "@/components/motion";

export async function generateMetadata({ params }: PageProps<"/[locale]/teste">): Promise<Metadata> {
  const tr = await getTranslations("Tests");
  return pageMetadata({ locale: (await params).locale as Locale, href: "/teste", title: tr("title"), description: tr("metaDescription") });
}

export default async function TestsPage() {
  const [tr, tc, tn, tests] = await Promise.all([getTranslations("Tests"), getTranslations("Common"), getTranslations("Nav"), currentLocale().then(getTests)]);
  return (
    <>
      <PageHero
        title={tr("title")}
        lede={tr("lede")}
        crumbs={[{ href: "/servicii", label: tn("servicii") }]}
        image="/images/clinic/biblioteca.webp"
        imageAlt={tr("imageAlt")}
      />

      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        {tests.map((x) => {
          const rows = [
            { label: tr("purpose"), value: x.purpose },
            { label: tr("forWhom"), value: x.forWhom },
            { label: tr("how"), value: x.how },
            { label: tr("by"), value: x.by },
          ];
          return (
            <article key={x.slug} id={x.slug} className="grid scroll-mt-24 gap-8 border-t border-ink/80 py-12 lg:grid-cols-12 lg:gap-16 lg:py-16">
              <div data-reveal className="lg:col-span-4">
                <h2 className="text-4xl font-semibold tracking-tight text-olive sm:text-5xl">{x.name}</h2>
                <p className="mt-3 text-lg font-medium text-balance">{x.full}</p>
                {x.price && (
                  <p className="mt-6 text-sm text-ink-soft">
                    {tr.rich("from", { price: x.price.price, b: (c) => <span className="text-2xl font-semibold text-ink tabular-nums">{c}</span> })}
                  </p>
                )}
                <div className="mt-6">
                  <ButtonLink href="/programare">{tc("book")}</ButtonLink>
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
          <TextLink href="/ces">{tr("linkCes")}</TextLink>
          <TextLink href={{ pathname: "/servicii/[slug]", params: { slug: "psihologie-clinica" } }}>{tr("linkClinical")}</TextLink>
          <TextLink href="/preturi">{tr("linkPrices")}</TextLink>
        </div>
      </div>

      <CtaSection />
      <PageMotion />
    </>
  );
}
