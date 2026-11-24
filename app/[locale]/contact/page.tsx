import type { Metadata } from "next";
import { EnvelopeSimple, FacebookLogo, InstagramLogo, TiktokLogo } from "@phosphor-icons/react/ssr";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { getLocations, getSite, type Locale } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { LocationCard } from "@/components/location-card";
import { Eyebrow } from "@/components/ui";
import { ContactForm } from "@/components/contact-form";
import { PageMotion } from "@/components/motion";

// Title ported from the old contact-harmonia-psihocenter.html (+ hu/kapcsolat-harmonia-psihocenter-hu.html).
export async function generateMetadata({ params }: PageProps<"/[locale]/contact">): Promise<Metadata> {
  const tr = await getTranslations("Contact.meta");
  return pageMetadata({ locale: (await params).locale as Locale, href: "/contact", title: tr("title"), absolute: true, description: tr("description") });
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const [tr, site, locations] = await Promise.all([
    getTranslations("Contact"),
    getSite(),
    getLocations((await params).locale as Locale),
  ]);
  const socials = [
    { href: site.socials?.facebook, label: "Facebook", Icon: FacebookLogo },
    { href: site.socials?.instagram, label: "Instagram", Icon: InstagramLogo },
    { href: site.socials?.tiktok, label: "TikTok", Icon: TiktokLogo },
  ].filter((s): s is typeof s & { href: string } => !!s.href);
  return (
    <>
      <PageHero
        title={tr("title")}
        lede={tr("lede")}
      />

      <section aria-labelledby="cabinete" className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        <div data-reveal className="max-w-2xl">
          <Eyebrow>{tr("locationsEyebrow")}</Eyebrow>
          <h2 id="cabinete" className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {tr("locationsTitle")}
          </h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {locations.map((l, i) => (
            <LocationCard key={l.key} l={l} preload={i === 0} />
          ))}
        </div>
      </section>

      <section className="bg-lime-50">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-28">
          <div data-reveal className="lg:col-span-4">
            <Eyebrow>{tr("formEyebrow")}</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tr("formTitle")}</h2>
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              {tr("formLede")}
            </p>
            <a href={`mailto:${site.email}`} className="mt-8 flex min-h-11 items-center gap-3 font-semibold break-all hover:text-olive">
              <EnvelopeSimple size={20} className="shrink-0 text-olive" aria-hidden />
              {site.email}
            </a>
            <ul className="mt-6 flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-11 place-items-center rounded-full border border-olive/25 text-olive-900 transition hover:border-olive hover:bg-olive hover:text-white"
                  >
                    <Icon size={20} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-10 border-t border-ink/15 pt-5 text-sm leading-relaxed text-ink-soft">
              {tr("casNote")}
            </p>
          </div>

          {/* Only the namespaces the form (client) reads. */}
          <NextIntlClientProvider messages={pick(await getMessages(), ["Contact", "Forms"])}>
            <ContactForm />
          </NextIntlClientProvider>
        </div>
      </section>
      <PageMotion />
    </>
  );
}
