import type { Metadata } from "next";
import Image from "next/image";
import { FileText, IdentificationCard, Phone, Stethoscope } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { currentLocale, getFaq, getLocations, getPrices, type Locale } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { PriceList } from "@/components/price-list";
import { CtaSection } from "@/components/cta-band";
import { PageMotion } from "@/components/motion";

export async function generateMetadata({ params }: PageProps<"/[locale]/cas">): Promise<Metadata> {
  const tr = await getTranslations("CasPage");
  return pageMetadata({ locale: (await params).locale as Locale, href: "/cas", title: tr("metaTitle"), description: tr("metaDescription") });
}

const stepIcons = [FileText, Phone, Stethoscope];
const documentIcons = [FileText, IdentificationCard, Stethoscope];

export default async function CasPage() {
  const locale = await currentLocale();
  const [tr, tn, locations, faq, prices] = await Promise.all([
    getTranslations("CasPage"),
    getTranslations("Nav"),
    getLocations(locale),
    getFaq(locale),
    getPrices(locale),
  ]);
  const steps = (tr.raw("steps") as string[]).map((text, i) => ({ text, Icon: stepIcons[i] }));
  const documents = (tr.raw("documents") as string[]).map((text, i) => ({ text, Icon: documentIcons[i] }));
  return (
    <>
      <PageHero
        title={tr("title")}
        lede={tr("lede")}
        crumbs={[{ href: "/servicii", label: tn("servicii") }]}
        image="/images/clinic/receptie-zambilei.webp"
        imageAlt={tr("imageAlt")}
      />

      <section id="cas" className="bg-olive text-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <h2 data-reveal className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tr("howTitle")}</h2>
          <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            <span data-cas-line aria-hidden className="absolute top-7 left-7 hidden h-px w-[calc(100%-3.5rem)] origin-left bg-lime/60 md:block" />
            {steps.map(({ Icon, text }) => (
              <li key={text} data-reveal className="relative flex gap-5 md:block">
                <span className="grid size-14 shrink-0 place-items-center rounded-full bg-lime text-olive-900">
                  <Icon size={26} aria-hidden />
                </span>
                <p className="pt-3 text-lg leading-relaxed md:mt-5 md:max-w-xs md:pt-0">{text}</p>
              </li>
            ))}
          </ol>
          <div data-reveal className="mt-14 grid gap-px bg-white/20 sm:grid-cols-2">
            {locations.map((l) => (
              <a key={l.key} href={`tel:${l.phone}`} className="group flex items-center justify-between gap-4 bg-olive py-5 sm:px-6 sm:first:pl-0">
                <span>
                  <span className="block text-sm text-white/75">{tr("phoneLabel", { place: l.name })}</span>
                  <span className="mt-1 block text-2xl font-semibold tracking-tight tabular-nums">{l.phoneDisplay}</span>
                </span>
                <span className="grid size-12 place-items-center rounded-full bg-white/10 transition-colors group-hover:bg-lime group-hover:text-olive-900">
                  <Phone size={20} aria-hidden />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-16 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
        <div data-reveal>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tr("coveredTitle")}</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            {tr("coveredText")}
          </p>
          <div className="mt-8">
            <PriceList items={prices.filter((p) => p.cas)} showCas />
          </div>
          <p className="mt-4 text-sm text-ink-soft">{tr("pricesNote")}</p>
        </div>
        <div data-reveal>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tr("bringTitle")}</h2>
          <ul className="mt-8 border-t border-ink/80">
            {documents.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-4 border-b border-ink/15 py-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-lime-100 text-olive-900">
                  <Icon size={22} aria-hidden />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <div className="relative mt-10 overflow-hidden">
            <Image
              data-parallax
              src="/images/clinic/zambilei-exterior.webp"
              alt={tr("buildingAlt")}
              width={1272}
              height={848}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="aspect-[16/10] w-full scale-110 object-cover"
            />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        <h2 data-reveal className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tr("faqTitle")}</h2>
        <div className="mt-8 grid gap-px bg-ink/15 md:grid-cols-2">
          {faq.slice(0, 2).map((f) => (
            <div key={f.id} data-reveal className="bg-paper py-6 md:p-8 md:first:pl-0">
              <h3 className="text-lg font-semibold tracking-tight">{f.q}</h3>
              <p className="mt-3 leading-relaxed text-ink-soft">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <CtaSection />
      <PageMotion />
    </>
  );
}
