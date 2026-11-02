import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";

// Ported from the old confidentialitate.html
export const metadata: Metadata = {
  title: { absolute: "Confidențialitate - Harmonia Psihocenter" },
  description: "Confidențialitate - Harmonia Psihocenter - Centru de igienă mentală",
  alternates: { canonical: "/politica-de-confidentialitate" },
};

export default function Page() {
  return <LegalPage slug="politica-de-confidentialitate" />;
}
