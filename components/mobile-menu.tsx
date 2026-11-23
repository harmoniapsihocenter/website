"use client";

import Image from "next/image";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { List, MapPin, Phone, X } from "@phosphor-icons/react";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import { LanguageSwitcher } from "./language-switcher";

type Item = { href: StaticPathname; label: string };

// Native popover handles open/close, Esc and focus; JS only closes it after a link click.
export function MobileMenu({
  nav,
  phones,
  labels,
}: {
  nav: Item[];
  phones: { href: string; label: string; place: string }[];
  labels: { home: string; homeAria: string; book: string };
}) {
  const t = useTranslations("Menu");
  const ref = useRef<HTMLDivElement>(null);
  const close = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) ref.current?.hidePopover();
  };

  return (
    <>
      <button
        type="button"
        popoverTarget="meniu"
        aria-label={t("open")}
        className="grid size-11 place-items-center rounded-full text-ink transition hover:bg-lime-100 lg:hidden"
      >
        <List size={24} aria-hidden />
      </button>

      <div
        ref={ref}
        id="meniu"
        popover="auto"
        onClick={close}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0 text-ink"
      >
        {/* Same bar as the header, so the logo doesn't move when the menu opens. */}
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label={labels.homeAria} className="shrink-0">
            <Image src="/brand/logo.svg" alt="" width={881} height={171} className="h-8 w-auto" unoptimized />
          </Link>
          <button
            type="button"
            popoverTarget="meniu"
            popoverTargetAction="hide"
            aria-label={t("close")}
            className="grid size-11 place-items-center rounded-full hover:bg-lime-100"
          >
            <X size={24} aria-hidden />
          </button>
        </div>
        <nav aria-label={t("label")} className="px-6 pt-4">
          <ul className="space-y-1">
            <li data-menu-item style={{ "--i": 0 } as React.CSSProperties}>
              <Link href="/" className="block py-3 text-3xl font-medium tracking-tight">
                {labels.home}
              </Link>
            </li>
            {nav.map((n, i) => (
              <li key={n.href} data-menu-item style={{ "--i": i + 1 } as React.CSSProperties}>
                <Link href={n.href} className="block py-3 text-3xl font-medium tracking-tight">
                  {n.label}
                </Link>
              </li>
            ))}
            <li data-menu-item style={{ "--i": nav.length + 1 } as React.CSSProperties}>
              <Link href="/programare" className="block py-3 text-3xl font-semibold tracking-tight text-olive">
                {labels.book}
              </Link>
            </li>
          </ul>
          <div data-menu-item style={{ "--i": nav.length + 2 } as React.CSSProperties} className="mt-10 space-y-5 border-t border-olive/15 pt-8">
            {phones.map((p) => (
              <a key={p.href} href={p.href} className="flex items-center gap-3">
                <Phone size={20} weight="duotone" className="shrink-0 text-olive" aria-hidden />
                <span>
                  <span className="block text-lg leading-tight font-semibold">{p.label}</span>
                  <span className="mt-0.5 flex items-center gap-1 text-sm text-ink-soft">
                    <MapPin size={14} className="shrink-0 text-olive" aria-hidden />
                    {p.place}
                  </span>
                </span>
              </a>
            ))}
            <LanguageSwitcher inline />
          </div>
        </nav>
      </div>
    </>
  );
}
