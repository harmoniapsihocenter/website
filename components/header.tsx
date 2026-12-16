import Image from "next/image";
import { Phone } from "@phosphor-icons/react/ssr";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import { currentLocale, getLocations, getSite, navHrefs } from "@/lib/content";
import { LanguageSwitcher } from "./language-switcher";
import { MobileMenu } from "./mobile-menu";
import { ButtonLink } from "./ui";

export async function Header() {
  const locale = await currentLocale();
  const [tr, tn, locations, site] = await Promise.all([getTranslations("Common"), getTranslations("Nav"), getLocations(locale), getSite(locale)]);
  const notice = site.notice?.enabled && site.notice.text?.trim() ? site.notice : null;
  const nav = navHrefs.map((h) => ({ href: h as StaticPathname, label: tn(h.slice(1)) }));
  const main = locations[0];

  return (
    <>
    {/* Both clinic numbers, tappable, above the sticky header on every screen size (scrolls away; the header keeps a call button). */}
    <div className="bg-olive-900 text-white">
      <ul className="mx-auto flex max-w-7xl items-center justify-center gap-x-6 px-4 text-sm sm:justify-end sm:px-6 lg:px-8">
        {locations.map((l) => (
          <li key={l.key}>
            <a
              href={`tel:${l.phone}`}
              aria-label={tr("call", { phone: `${l.phoneDisplay}, ${l.name}` })}
              className="flex min-h-9 items-center gap-2 font-semibold tabular-nums transition-colors hover:text-lime"
            >
              <Phone size={15} weight="fill" className="text-lime" aria-hidden />
              {l.phoneDisplay}
              <span className="font-normal text-white/70 max-md:hidden">{l.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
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
    {/* Info bar from the admin (site global, notice group): on/off switch + localized message + optional link. Scrolls away. */}
    {notice && (
      <div className="bg-olive-900 text-white">
        <p className="mx-auto flex min-h-11 max-w-7xl items-center justify-center px-4 py-2 text-center text-sm text-balance sm:px-6 lg:px-8">
          {notice.href ? (
            <a href={notice.href} className="font-semibold underline decoration-lime underline-offset-4 transition-colors hover:text-lime">
              {notice.text}
            </a>
          ) : (
            notice.text
          )}
        </p>
      </div>
    )}
    </>
  );
}
