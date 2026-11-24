import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { EnvelopeSimple } from "@phosphor-icons/react/ssr";
import { getSite } from "@/lib/content";
import { ButtonLink } from "./ui";

/** Closing booking band: bookends the home hero with the same waiting-room photo under the olive wash. */
export async function CtaBand({ title }: { title?: string }) {
  const [t, site] = await Promise.all([getTranslations("Common"), getSite()]);
  return (
    <div data-reveal className="relative isolate overflow-hidden rounded-3xl bg-olive-900 text-white">
      <Image
        data-parallax
        src="/images/clinic/zambilei-asteptare.webp"
        alt=""
        fill
        sizes="(min-width: 1280px) 1216px, 100vw"
        className="-z-10 scale-110 object-cover"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,rgb(44_50_21/0.94)_30%,rgb(44_50_21/0.6))]" />
      <div className="flex flex-col items-start gap-8 p-6 py-14 sm:p-12 lg:flex-row lg:items-end lg:justify-between lg:p-16">
        <div>
          <p className="max-w-xl text-2xl font-semibold tracking-tight text-balance sm:text-3xl lg:text-4xl">{title ?? t("ctaTitle")}</p>
          <a
            href={`mailto:${site.email}`}
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm text-lime-100 hover:text-white"
          >
            <EnvelopeSimple size={18} aria-hidden /> {site.email}
          </a>
        </div>
        <ButtonLink href="/programare" variant="light">
          {t("book")}
        </ButtonLink>
      </div>
    </div>
  );
}

/** Standalone section wrapper for inner pages. */
export function CtaSection({ title }: { title?: string }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
      <CtaBand title={title} />
    </section>
  );
}
