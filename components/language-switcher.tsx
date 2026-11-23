"use client";

import NextLink from "next/link";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { CaretDown, GlobeSimple } from "@phosphor-icons/react";
import { getPathname, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

/**
 * Links to the current page in the other locales. usePathname() gives the internal route template
 * (e.g. "/servicii/[slug]") and useParams() its values, so [slug] pages map to the same slug.
 * `inline`: plain row for the mobile menu; default: globe button + native popover list.
 */
export function LanguageSwitcher({ inline = false }: { inline?: boolean }) {
  const t = useTranslations("Lang");
  const locale = useLocale();
  const pathname = usePathname();
  const { locale: _, ...params } = useParams<{ locale: string; slug?: string }>();
  // ponytail: cast — every route's params are a subset of { slug }; typed per-route hrefs add nothing here.
  const href = { pathname, params } as Parameters<typeof getPathname>[0]["href"];

  const items = routing.locales.map((l) => (
    <li key={l}>
      {/* Plain next/link + getPathname: RO goes straight to "/..." (the localized Link would add "/ro" and a redirect hop). */}
      <NextLink
        href={getPathname({ locale: l, href })}
        hrefLang={l}
        lang={l}
        aria-current={l === locale ? "true" : undefined}
        className={
          inline
            ? "grid min-h-11 min-w-11 place-items-center rounded-full px-3 text-sm font-semibold uppercase aria-[current]:bg-olive aria-[current]:text-white not-aria-[current]:text-ink-soft not-aria-[current]:hover:bg-lime-100"
            : "flex min-h-11 items-center justify-between gap-6 rounded-xl px-4 text-sm font-medium hover:bg-lime-50 aria-[current]:font-semibold aria-[current]:text-olive"
        }
      >
        {inline ? l : t(l)}
        {!inline && <span className="text-xs text-ink-soft uppercase">{l}</span>}
      </NextLink>
    </li>
  ));

  if (inline) return <ul className="flex gap-2">{items}</ul>;

  return (
    <>
      <button
        type="button"
        popoverTarget="limba"
        aria-label={t("label", { current: t(locale) })}
        className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink uppercase transition hover:bg-lime-100"
      >
        <GlobeSimple size={18} className="text-olive" aria-hidden />
        {locale}
        <CaretDown size={12} weight="bold" aria-hidden />
      </button>
      {/* Header is sticky, so a fixed top-layer popover lines up under it without anchor positioning. */}
      <ul
        id="limba"
        popover="auto"
        className="inset-auto top-[76px] right-[max(1rem,calc((100vw-80rem)/2+2rem))] m-0 w-48 rounded-2xl bg-white p-2 text-ink shadow-soft"
      >
        {items}
      </ul>
    </>
  );
}
