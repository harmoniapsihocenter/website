import type { Metadata } from "next";
import Image from "next/image";
import { Certificate, ChatsCircle, Eye, Handshake } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { currentLocale, getLocations, getTeam, type Locale } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { Locations } from "@/components/home/locations";
import { ButtonLink } from "@/components/ui";
import { PageMotion } from "@/components/motion";

// Title/description ported from the old despre-noi.html, en/about-us-en.html, hu/rolunk.html.
export async function generateMetadata({ params }: PageProps<"/[locale]/despre-noi">): Promise<Metadata> {
  const t = await getTranslations("About.meta");
  return pageMetadata({ locale: (await params).locale as Locale, href: "/despre-noi", title: t("title"), absolute: true, description: t("description") });
}

const valueIcons = [Eye, ChatsCircle, Handshake, Certificate];
type Item = { title: string; text: string };

// Gallery: real clinic photos (alts in messages About.gallery, same order). `span` shapes the mosaic on desktop.
const gallery = [
  { src: "/images/clinic/zambilei-exterior.webp", w: 1272, h: 848, span: "lg:col-span-7 lg:row-span-2" },
  { src: "/images/clinic/biblioteca.webp", w: 1272, h: 848, span: "lg:col-span-5" },
  { src: "/images/clinic/sala-sedinta-1.webp", w: 1272, h: 848, span: "lg:col-span-5" },
  { src: "/images/clinic/copii-2.webp", w: 763, h: 509, span: "lg:col-span-4" },
  { src: "/images/clinic/sala-sedinta-2.webp", w: 1272, h: 848, span: "lg:col-span-4" },
  { src: "/images/clinic/decembrie-interior.webp", w: 763, h: 509, span: "lg:col-span-4" },
  { src: "/images/clinic/copii-4.webp", w: 763, h: 509, span: "lg:col-span-6" },
  { src: "/images/clinic/sala-sedinta-4.webp", w: 1272, h: 848, span: "lg:col-span-6" },
];

export default async function AboutPage() {
  const locale = await currentLocale();
  const [t, tc, team, locations] = await Promise.all([getTranslations("About"), getTranslations("Common"), getTeam(locale), getLocations(locale)]);
  const story = t.raw("story") as string[];
  const values = (t.raw("values") as Item[]).map((v, i) => ({ ...v, Icon: valueIcons[i] }));
  const approach = t.raw("approach") as Item[];
  const alts = t.raw("gallery") as string[];
  return (
    <>
      <PageHero
        title={t("title")}
        lede={t("lede")}
        image="/images/clinic/receptie-zambilei.webp"
        imageAlt={t("imageAlt")}
      />

      <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pb-28">
        <h2 data-reveal className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:col-span-4">
          {t("storyTitle")}
        </h2>
        <div data-reveal className="max-w-[65ch] space-y-5 text-base leading-relaxed text-ink-soft sm:text-lg lg:col-span-8">
          {story.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
          <dl className="!mt-12 grid grid-cols-3 gap-4 text-ink sm:gap-8">
            {[
              { v: 2021, l: t("factYear") },
              { v: team.length, l: t("factTeam") },
              { v: locations.length, l: t("factLocations") },
            ].map((f) => (
              <div key={f.l} className="flex flex-col-reverse border-t border-ink/80 pt-4">
                <dt className="mt-1 text-sm text-ink-soft">{f.l}</dt>
                <dd data-count={f.v < 1000 ? f.v : undefined} className="text-4xl font-semibold tracking-tight text-olive tabular-nums sm:text-5xl">
                  {f.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Values: icon cards on the dark band. */}
      <section className="bg-olive-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <h2 data-reveal className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {t("valuesTitle")}
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-6">
            {values.map(({ Icon, title, text }) => (
              <li key={title} data-reveal className="flex flex-col rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10 lg:p-8">
                <span className="grid size-12 place-items-center rounded-full bg-lime text-olive-900">
                  <Icon size={24} aria-hidden />
                </span>
                <h3 className="mt-8 text-2xl font-semibold tracking-tight text-lime">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/75">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-28">
        <div data-reveal className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{t("approachTitle")}</h2>
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              {t("approachLede")}
            </p>
            <div className="mt-6">
              <ButtonLink href="/programare">{tc("book")}</ButtonLink>
            </div>
          </div>
        </div>
        <ul className="border-t border-ink/80 lg:col-span-8">
          {approach.map((a) => (
            <li key={a.title} data-reveal className="grid gap-2 border-b border-ink/15 py-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
              <h3 className="text-lg font-semibold tracking-tight">{a.title}</h3>
              <p className="leading-relaxed text-ink-soft">{a.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-lime-50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div data-reveal className="grid gap-4 lg:grid-cols-12 lg:gap-16">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:col-span-5">
              {t("galleryTitle")}
            </h2>
            <p className="text-base leading-relaxed text-ink-soft sm:text-lg lg:col-span-7">
              {t("galleryText")}
            </p>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-1 lg:auto-rows-[15rem] lg:grid-cols-12">
            {gallery.map((g, i) => (
              <li key={g.src} data-reveal className={`overflow-hidden ${g.span} ${i === 0 ? "col-span-2" : ""}`}>
                <Image
                  src={g.src}
                  alt={alts[i]}
                  width={g.w}
                  height={g.h}
                  sizes={i === 0 ? "(min-width: 1024px) 700px, 100vw" : "(min-width: 1024px) 500px, 50vw"}
                  className="aspect-[3/2] h-full w-full object-cover transition duration-700 ease-soft hover:scale-[1.03] lg:aspect-auto"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Locations />
      <PageMotion />
    </>
  );
}
