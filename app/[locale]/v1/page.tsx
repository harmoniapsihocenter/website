import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/v1/home/hero";
import { Services } from "@/components/v1/home/services";
import { Cas } from "@/components/v1/home/cas";
import { Evaluations } from "@/components/v1/home/evaluations";
import { About } from "@/components/v1/home/about";
import { Team } from "@/components/v1/home/team";
import { Faq } from "@/components/v1/home/faq";
import { Locations } from "@/components/v1/home/locations";
import { PageMotion } from "@/components/motion";

// Previous home design (v1), kept side by side with the new one at "/". Frozen: design changes go to the new design.
// Not indexed, no JSON-LD: "/" is the canonical home page.
export const metadata: Metadata = {
  title: "Design v1",
  robots: { index: false, follow: false },
  alternates: { canonical: "/" },
};

export default async function HomeV1({ params }: PageProps<"/[locale]/v1">) {
  if ((await params).locale !== "ro") notFound();
  return (
    // .design-v1 opts the whole document out of the site-wide serif headings (globals.css)
    <div className="design-v1">
      <Hero />
      <Services />
      <Cas />
      <Evaluations />
      <About />
      <Team />
      <Faq />
      <Locations />
      <PageMotion />
    </div>
  );
}
