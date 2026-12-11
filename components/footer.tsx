import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";
import { EnvelopeSimple, FacebookLogo, InstagramLogo, Phone, TiktokLogo } from "@phosphor-icons/react/ssr";
import { currentLocale, getLocations, getSite, legalHrefs, navHrefs } from "@/lib/content";

export async function Footer() {
  const [tf, tc, tn, site, locations] = await Promise.all([
    getTranslations("Footer"),
    getTranslations("Common"),
    getTranslations("Nav"),
    getSite(),
    currentLocale().then(getLocations),
  ]);
  const socials = [
    { href: site.socials?.facebook, label: "Facebook", Icon: FacebookLogo },
    { href: site.socials?.instagram, label: "Instagram", Icon: InstagramLogo },
    { href: site.socials?.tiktok, label: "TikTok", Icon: TiktokLogo },
  ].filter((s): s is typeof s & { href: string } => !!s.href);
  return (
    <footer className="relative isolate mt-16 overflow-hidden bg-olive-900 text-white/80 lg:mt-24">
      <Image
        src="/images/decor/leaf-white-b.webp"
        alt=""
        aria-hidden
        width={700}
        height={837}
        sizes="320px"
        className="pointer-events-none absolute -bottom-24 -left-24 -z-10 w-80 opacity-[0.07] select-none"
      />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
        <div className="space-y-5">
          <Image src="/brand/logo-white.svg" alt="Harmonia Psihocenter" width={881} height={171} className="h-9 w-auto" unoptimized />
          <p className="max-w-xs text-sm leading-relaxed">{tf("tagline")}</p>
          <ul className="flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid size-11 place-items-center rounded-full border border-white/15 transition hover:border-lime hover:text-lime"
                >
                  <Icon size={20} aria-hidden />
                </a>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-3">
            {[
              { href: "https://anpc.ro/", src: "/images/legal/anpc-sal.webp", alt: tf("anpcSal") },
              { href: "https://ec.europa.eu/consumers/odr", src: "/images/legal/anpc-sol.webp", alt: tf("anpcSol") },
            ].map((b) => (
              <li key={b.src}>
                <a href={b.href} target="_blank" rel="noopener noreferrer" className="block transition hover:opacity-80">
                  <Image src={b.src} alt={b.alt} width={500} height={124} sizes="161px" className="h-10 w-auto" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label={tf("label")}>
          <h2 className="text-sm font-semibold text-white">{tf("pages")}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {navHrefs.map((n) => (
              <li key={n}>
                <Link href={n as StaticPathname} className="transition hover:text-lime">
                  {tn(n.slice(1))}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {locations.map((l) => (
          <address key={l.key} className="not-italic">
            <h2 className="text-sm font-semibold text-white">{l.name}</h2>
            <p className="mt-4 text-sm leading-relaxed">
              {tc("city")},
              <br />
              {l.street}
            </p>
            <a href={`tel:${l.phone}`} className="mt-3 flex items-center gap-2 text-sm transition hover:text-lime">
              <Phone size={16} aria-hidden /> {l.phoneDisplay}
            </a>
          </address>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-xs sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <a href={`mailto:${site.email}`} className="flex items-center gap-2 transition hover:text-lime">
            <EnvelopeSimple size={16} aria-hidden /> {site.email}
          </a>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            {legalHrefs.map((l) => (
              <li key={l}>
                <Link href={l as StaticPathname} className="transition hover:text-lime">
                  {tn(l.slice(1))}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
