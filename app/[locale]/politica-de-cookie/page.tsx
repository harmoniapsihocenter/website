import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

// Ported from the old cookie.html
export const metadata: Metadata = {
  title: { absolute: "Politica de cookie" },
  description: "Politica de cookie - Harmonia Psihocenter - Centru de igienă mentală",
  alternates: { canonical: "/politica-de-cookie" },
};

export default function Page() {
  return <LegalPage slug="politica-de-cookie" />;
}
