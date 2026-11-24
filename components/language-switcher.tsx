"use client";

import NextLink from "next/link";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { CaretDown } from "@phosphor-icons/react";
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
  const { slug } = useParams<{ slug?: string }>();
  // ponytail: cast — every route's params are a subset of { slug }; typed per-route hrefs add nothing here.
  const href = { pathname, params: slug ? { slug } : {} } as Parameters<typeof getPathname>[0]["href"];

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
            ? "flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold uppercase aria-[current]:bg-olive aria-[current]:text-white not-aria-[current]:text-ink-soft not-aria-[current]:hover:bg-lime-100"
            : "flex min-h-11 items-center justify-between gap-6 rounded-xl px-4 text-sm font-medium hover:bg-lime-50 aria-[current]:font-semibold aria-[current]:text-olive"
        }
      >
        <span className="flex items-center gap-2.5">
          <Flag locale={l} />
          {inline ? l : t(l)}
        </span>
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
        className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink uppercase transition [anchor-name:--limba] hover:bg-lime-100"
      >
        <Flag locale={locale} />
        {locale}
        <CaretDown size={12} weight="bold" aria-hidden />
      </button>
      {/* Anchored under the button; browsers without anchor positioning fall back to the header's right edge. */}
      <ul
        id="limba"
        popover="auto"
        className="inset-auto top-[76px] right-[max(1rem,calc((100vw-80rem)/2+2rem))] m-0 w-48 supports-[position-area:bottom]:top-auto supports-[position-area:bottom]:right-auto supports-[position-area:bottom]:mt-2 supports-[position-area:bottom]:[position-anchor:--limba] supports-[position-area:bottom]:[position-area:bottom_span-left] rounded-2xl bg-white p-2 text-ink shadow-soft"
      >
        {items}
      </ul>
    </>
  );
}

// Inline SVG, not emoji: Windows has no flag emoji. Decorative — the language name/code is the label.
function Flag({ locale }: { locale: string }) {
  const cls = "h-3.5 w-5 shrink-0 rounded-[3px] ring-1 ring-ink/10";
  if (locale === "en")
    return (
      <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className={cls} aria-hidden>
        <rect width="60" height="30" fill="#012169" />
        <path d="M0 0l60 30M60 0L0 30" stroke="#fff" strokeWidth="6" />
        {/* ponytail: red saltire not counter-changed; invisible at 20px. */}
        <path d="M0 0l60 30M60 0L0 30" stroke="#C8102E" strokeWidth="2" />
        <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
        <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
      </svg>
    );
  const [a, b, c] = locale === "hu" ? ["#CE2939", "#fff", "#477050"] : ["#002B7F", "#FCD116", "#CE1126"];
  const v = locale === "hu"; // HU stripes are horizontal, RO vertical
  return (
    <svg viewBox="0 0 3 2" preserveAspectRatio="none" className={cls} aria-hidden>
      {[a, b, c].map((fill, i) =>
        v ? <rect key={i} y={(i * 2) / 3} width="3" height={2 / 3} fill={fill} /> : <rect key={i} x={i} width="1" height="2" fill={fill} />,
      )}
    </svg>
  );
}
