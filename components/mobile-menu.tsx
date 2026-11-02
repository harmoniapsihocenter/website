"use client";

import Link from "next/link";
import { useRef } from "react";
import { List, Phone, X } from "@phosphor-icons/react";
import { ButtonLink } from "./ui";

type Item = { href: string; label: string };

// Native popover handles open/close, Esc and focus; JS only closes it after a link click.
export function MobileMenu({ nav, phones, bookingHref }: { nav: Item[]; phones: Item[]; bookingHref: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) ref.current?.hidePopover();
  };

  return (
    <>
      <button
        type="button"
        popoverTarget="meniu"
        aria-label="Deschide meniul"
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
        <div className="flex h-16 items-center justify-end px-4 sm:px-6">
          <button
            type="button"
            popoverTarget="meniu"
            popoverTargetAction="hide"
            aria-label="Închide meniul"
            className="grid size-11 place-items-center rounded-full hover:bg-lime-100"
          >
            <X size={24} aria-hidden />
          </button>
        </div>
        <nav aria-label="Mobil" className="px-6 pt-4">
          <ul className="space-y-1">
            <li>
              <Link href="/" className="block py-3 text-3xl font-medium tracking-tight">
                Acasă
              </Link>
            </li>
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="block py-3 text-3xl font-medium tracking-tight">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-10 space-y-3 border-t border-olive/15 pt-8">
            {phones.map((p) => (
              <a key={p.href} href={p.href} className="flex items-center gap-3 text-lg font-semibold">
                <Phone size={20} weight="duotone" className="text-olive" aria-hidden />
                {p.label}
              </a>
            ))}
            <div className="pt-5">
              <ButtonLink href={bookingHref}>Programează-te</ButtonLink>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
