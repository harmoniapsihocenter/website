import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { priceOf, services, specialist, t, type Locale } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { PriceList } from "@/components/price-list";
import { PersonCard } from "@/components/person-card";
import { CtaSection } from "@/components/cta-band";
import { ButtonLink, TextLink } from "@/components/ui";
import { PageMotion } from "@/components/motion";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/servicii/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = services.find((x) => x.slug === slug);
  if (!service) return {};
  const tr = await getTranslations("Service");
  return pageMetadata({
    locale: (await params).locale as Locale,
    href: { pathname: "/servicii/[slug]", params: { slug } },
    title: tr("metaTitle", { name: t(service.title) }),
    description: t(service.summary),
    image: { url: service.image, width: 1272, height: 848 },
  });
}

export default async function ServicePage({ params }: PageProps<"/[locale]/servicii/[slug]">) {
  const { slug } = await params;
  const s = services.find((x) => x.slug === slug);
  if (!s) notFound();

  const items = s.priceIds.map(priceOf);
  const people = s.team.map(specialist).filter((p) => p !== undefined);
  const others = services.filter((x) => x.slug !== s.slug);
  const [tr, tc, tn] = await Promise.all([getTranslations("Service"), getTranslations("Common"), getTranslations("Nav")]);

  return (
    <>
      <PageHero
        title={t(s.title)}
        lede={t(s.intro)}
        crumbs={[{ href: "/servicii", label: tn("servicii") }]}
        image={s.image}
        imageAlt={t(s.imageAlt)}
        imageTransition={`service-${s.slug}`}
      >
        <ButtonLink href={{ pathname: "/programare", query: { serviciu: s.slug } }}>{tc("book")}</ButtonLink>
        <ButtonLink href="#preturi" variant="secondary">
          {tr("seePrices")}
        </ButtonLink>
      </PageHero>

      <section className="mx-auto grid max-w-7xl gap-16 px-4 pb-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pb-28">
        <div data-reveal>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tr("forWhom")}</h2>
          <ul className="mt-8 border-t border-ink/80">
            {s.forWhom.map((f) => (
              <li key={t(f)} className="flex gap-4 border-b border-ink/15 py-4 text-base">
                <Check size={20} weight="bold" className="mt-0.5 shrink-0 text-olive" aria-hidden />
                {t(f)}
              </li>
            ))}
          </ul>
        </div>
        <div data-reveal>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tr("steps")}</h2>
          <ol className="mt-8 space-y-px bg-ink/15">
            {s.steps.map((step, i) => (
              <li key={t(step)} className="flex gap-5 bg-paper py-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-olive text-sm font-semibold text-white tabular-nums">
                  {i + 1}
                </span>
                <p className="pt-2 text-base leading-relaxed">{t(step)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="preturi" className="scroll-mt-24 bg-lime-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-24">
          <div data-reveal className="lg:col-span-4">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tn("preturi")}</h2>
            {items.some((p) => p.cas) && (
              <p className="mt-4 text-base leading-relaxed text-ink-soft">
                {tr.rich("casNote", { tag: (c) => <span className="bg-lime px-1.5 py-0.5 text-xs font-semibold text-olive-900">{c}</span> })}
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              <TextLink href="/preturi">{tr("allPrices")}</TextLink>
              <TextLink href="/cas">{tr("aboutCas")}</TextLink>
            </div>
          </div>
          <div className="lg:col-span-8">
            <PriceList items={items} showCas />
          </div>
        </div>
      </section>

      {people.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <h2 data-reveal className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {tr("specialists", { name: t(s.title).toLowerCase() })}
          </h2>
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
            {people.map((p) => (
              <li key={p.slug} data-reveal>
                <PersonCard p={p} sizes="(min-width: 1024px) 290px, 50vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        <h2 className="text-xl font-semibold tracking-tight">{tr("others")}</h2>
        <ul className="mt-6 grid border-t border-ink/80 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug} className="border-b border-ink/15">
              <Link href={{ pathname: "/servicii/[slug]", params: { slug: o.slug } }} className="group flex min-h-14 items-center justify-between gap-4 py-3 font-semibold hover:text-olive">
                {t(o.title)}
                <ArrowUpRight size={18} aria-hidden className="text-olive transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CtaSection />
      <PageMotion />
    </>
  );
}
