import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/legal-page";
import type { Locale } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";

// RO title ported from the old termeneconditii.html.
export async function generateMetadata({ params }: PageProps<"/[locale]/termeni-si-conditii">): Promise<Metadata> {
  const tr = await getTranslations("Legal.termeni-si-conditii");
  return pageMetadata({ locale: (await params).locale as Locale, href: "/termeni-si-conditii", title: tr("title"), absolute: true, description: tr("description") });
}

export default function Page() {
  return <LegalPage slug="termeni-si-conditii" />;
}
