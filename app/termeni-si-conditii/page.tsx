import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

// Ported from the old termeneconditii.html
export const metadata: Metadata = {
  title: { absolute: "Termene și condiții - Harmonia Psihocenter" },
  description: "Harmonia Psihocenter - Centru de igienă mentală",
  alternates: { canonical: "/termeni-si-conditii" },
};

export default function Page() {
  return <LegalPage slug="termeni-si-conditii" />;
}
