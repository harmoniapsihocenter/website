import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { Services } from "@/components/home/services";
import { Cas } from "@/components/home/cas";
import { Evaluations } from "@/components/home/evaluations";
import { About } from "@/components/home/about";
import { Team } from "@/components/home/team";
import { Faq } from "@/components/home/faq";
import { Locations } from "@/components/home/locations";
import { PageMotion } from "@/components/motion";
import { Loader } from "@/components/loader";
import { getTranslations } from "next-intl/server";
import { absUrl, getFaq, getLocations, getSite, type Faq as FaqDoc, type Locale, type Location, type Site } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

// Title/description ported from the old index.html, en/index-en.html, hu/index-hu.html.
export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const locale = (await params).locale as Locale;
  const t = await getTranslations("Meta.Home");
  const meta = pageMetadata({
    locale,
    href: "/",
    description: t("description"),
    image: { url: "/images/og-home.webp", width: 1272, height: 848 },
  });
  return { ...meta, openGraph: { ...meta.openGraph, title: t("title") } };
}

const inLanguage: Record<Locale, string> = { ro: "ro-RO", en: "en", hu: "hu-HU" };

const jsonLd = (locale: Locale, site: Site, locations: Location[], faq: FaqDoc[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, url: site.url, inLanguage: inLanguage[locale] },
    ...locations.map((l, i) => ({
      "@type": "MedicalClinic",
      "@id": `${site.url}/#${l.key}`,
      name: i === 0 ? site.name : `${site.name} - ${l.name}`,
      url: site.url,
      ...(l.photo?.url && { image: absUrl(l.photo.url, site.url) }),
      logo: `${site.url}/brand/logo.svg`,
      telephone: l.phone,
      email: site.email,
      medicalSpecialty: ["Psychiatric", "Pediatric"],
      address: {
        "@type": "PostalAddress",
        streetAddress: l.street,
        addressLocality: l.city,
        addressRegion: "CJ",
        addressCountry: "RO",
        ...(l.postalCode && { postalCode: l.postalCode }),
      },
      ...(i === 0 ? { sameAs: Object.values(site.socials ?? {}).filter(Boolean) } : { parentOrganization: { "@id": `${site.url}/#${locations[0].key}` } }),
    })),
    {
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
});

export default async function Home({ params }: PageProps<"/[locale]">) {
  const locale = (await params).locale as Locale;
  const [site, locations, faq] = await Promise.all([getSite(), getLocations(locale), getFaq(locale)]);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(locale, site, locations, faq)).replace(/</g, "\\u003c") }}
      />
      <Loader />
      <Hero />
      <Services />
      <Cas />
      <Evaluations />
      <About />
      <Team />
      <Faq />
      <Locations />
      <PageMotion />
    </>
  );
}
