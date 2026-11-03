import Image from "next/image";
import Link from "next/link";
import { Phone } from "@phosphor-icons/react/ssr";
import { locations, site, t } from "@/lib/content";
import { MobileMenu } from "./mobile-menu";
import { ButtonLink } from "./ui";

export function Header() {
  const nav = site.nav.map((n) => ({ href: n.href, label: t(n.label) }));
  const main = locations[0];

  return (
    <header className="sticky top-0 z-40 border-b border-olive/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link href="/" aria-label="Harmonia Psihocenter, pagina principală" className="shrink-0">
          <Image src="/brand/logo.svg" alt="" width={881} height={171} className="h-8 w-auto lg:h-9" unoptimized />
        </Link>

        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-sm font-medium text-ink-soft">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="transition-colors hover:text-olive">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={`tel:${main.phone}`}
            className="hidden min-h-11 items-center gap-2 rounded-full border border-olive/25 px-4 text-sm font-semibold text-ink transition hover:border-olive xl:flex"
          >
            <Phone size={16} weight="duotone" className="text-olive" aria-hidden />
            {main.phoneDisplay}
          </a>
          <div className="hidden sm:block">
            <ButtonLink href={site.bookingHref}>Programează-te</ButtonLink>
          </div>
          <a
            href={`tel:${main.phone}`}
            aria-label={`Sunați la ${main.phoneDisplay}`}
            className="grid size-11 place-items-center text-olive-900 transition hover:text-olive lg:hidden"
          >
            <Phone size={24} aria-hidden />
          </a>
          <MobileMenu nav={nav} bookingHref={site.bookingHref} phones={locations.map((l) => ({ href: `tel:${l.phone}`, label: l.phoneDisplay, place: t(l.name) }))} />
        </div>
      </div>
    </header>
  );
}
