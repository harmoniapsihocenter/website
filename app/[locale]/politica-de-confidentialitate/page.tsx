import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/legal-page";
import type { Locale } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

// RO title ported from the old confidentialitate.html.
export async function generateMetadata({ params }: PageProps<"/[locale]/politica-de-confidentialitate">): Promise<Metadata> {
  const tr = await getTranslations("Legal.politica-de-confidentialitate");
  return pageMetadata({ locale: (await params).locale as Locale, href: "/politica-de-confidentialitate", title: tr("title"), absolute: true, description: tr("description") });
}

export default function Page() {
  return <LegalPage slug="politica-de-confidentialitate" />;
}
