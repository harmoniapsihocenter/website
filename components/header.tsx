import Image from "next/image";
import { Phone } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import { currentLocale, getLocations, navHrefs } from "@/lib/content";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { ButtonLink } from "./ui";

export async function Header() {
  const [tr, tn, locations] = await Promise.all([getTranslations("Common"), getTranslations("Nav"), currentLocale().then(getLocations)]);
  const nav = navHrefs.map((h) => ({ href: h as StaticPathname, label: tn(h.slice(1)) }));
  const main = locations[0];

  return (
    <header className="sticky top-0 z-40 border-b border-olive/10 bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-[72px] lg:px-8">
        <Link href="/" aria-label={tr("homeAria")} className="shrink-0">
          <Image src="/brand/logo.svg" alt="" width={881} height={171} className="h-8 w-auto lg:h-9" unoptimized />
        </Link>

        <nav aria-label={tn("main")} className="hidden lg:block">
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
          <div className="hidden lg:block">
            <LanguageSwitcher />
          </div>
          <div className="hidden sm:block">
            <ButtonLink href="/programare">{tr("book")}</ButtonLink>
          </div>
          <a
            href={`tel:${main.phone}`}
            aria-label={tr("call", { phone: main.phoneDisplay })}
            className="grid size-11 place-items-center text-olive-900 transition hover:text-olive lg:hidden"
          >
            <Phone size={24} aria-hidden />
          </a>
          <MobileMenu
            nav={nav}
            labels={{ home: tr("home"), homeAria: tr("homeAria"), book: tr("book") }}
            phones={locations.map((l) => ({ href: `tel:${l.phone}`, label: l.phoneDisplay, place: l.name }))}
          />
        </div>
      </div>
    </header>
  );
}
