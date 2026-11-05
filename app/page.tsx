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
import { faq, locations, site, t } from "@/lib/content";

// Ported from the old index.html
const description =
  "Centru de igienă mentală din Cluj-Napoca. Psihiatri, psihologi, psihoterapeuți și logopezi profesioniști - servicii de tratarea problemelor de igienă mentală.";

export const metadata: Metadata = {
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Harmonia Psihocenter - Centru de igienă mentală Cluj-Napoca",
    description,
    url: "/",
    images: [{ url: "/images/og-home.webp", width: 1272, height: 848 }],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, url: site.url, inLanguage: "ro-RO" },
    ...locations.map((l, i) => ({
      "@type": "MedicalClinic",
      "@id": `${site.url}/#${l.id}`,
      name: i === 0 ? site.name : `${site.name} - ${t(l.name)}`,
      url: site.url,
      image: `${site.url}${l.photo}`,
      logo: `${site.url}/brand/logo.svg`,
      telephone: l.phone,
      email: site.email,
      medicalSpecialty: ["Psychiatric", "Pediatric"],
      address: {
        "@type": "PostalAddress",
        streetAddress: t(l.street),
        addressLocality: l.city,
        addressRegion: "CJ",
        addressCountry: "RO",
        ...(l.postalCode && { postalCode: l.postalCode }),
      },
      ...(i === 0 ? { sameAs: Object.values(site.socials) } : { parentOrganization: { "@id": `${site.url}/#${locations[0].id}` } }),
    })),
    {
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: t(f.q),
        acceptedAnswer: { "@type": "Answer", text: t(f.a) },
      })),
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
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
