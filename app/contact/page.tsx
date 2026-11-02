import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, Clock, EnvelopeSimple, FacebookLogo, InstagramLogo, MapPin, Phone, TiktokLogo } from "@phosphor-icons/react/ssr";
import { locations, site, t } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { Consent, Field, SubmitButton, TextArea } from "@/components/form";
import { PageMotion } from "@/components/motion";

// Ported from the old contact-harmonia-psihocenter.html
export const metadata: Metadata = {
  title: { absolute: "Sunați Harmonia Psihocenter" },
  description:
    "Contact Harmonia Psihocenter: Str. Zambilei nr. 3 și Bd. 21 Decembrie 1989 nr. 37, Cluj-Napoca. Telefon, email și formular de contact.",
  alternates: { canonical: "/contact" },
};

const socials = [
  { href: site.socials.facebook, label: "Facebook", Icon: FacebookLogo },
  { href: site.socials.instagram, label: "Instagram", Icon: InstagramLogo },
  { href: site.socials.tiktok, label: "TikTok", Icon: TiktokLogo },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact"
        lede="Aveți întrebări despre servicii, doriți o programare sau vreți să aflați despre consultațiile gratuite cu bilet de trimitere? Vă stăm la dispoziție."
      />

      <section aria-label="Cabinete" className="mx-auto grid max-w-7xl gap-x-6 gap-y-14 px-4 pb-20 sm:px-6 md:grid-cols-2 lg:px-8 lg:pb-28">
        {locations.map((l, i) => (
          <article key={l.id} data-reveal>
            <div className="overflow-hidden">
              <Image
                src={l.photo}
                alt={t(l.photoAlt)}
                width={1272}
                height={848}
                preload={i === 0}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <h2 className="mt-6 border-t border-ink/80 pt-5 text-2xl font-semibold tracking-tight">{t(l.name)}</h2>
            <ul className="mt-4 divide-y divide-ink/15 border-y border-ink/15">
              <li className="flex items-start gap-3 py-3 text-ink-soft">
                <MapPin size={20} weight="duotone" className="mt-0.5 shrink-0 text-olive" aria-hidden />
                <address className="not-italic">
                  {t(l.street)}, {l.city}
                  {l.postalCode && `, ${l.postalCode}`}
                </address>
              </li>
              <li>
                <a href={`tel:${l.phone}`} className="flex min-h-12 items-center gap-3 py-3 text-lg font-semibold hover:text-olive">
                  <Phone size={20} weight="duotone" className="text-olive" aria-hidden />
                  {l.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-3 py-3 text-ink-soft">
                <Clock size={20} weight="duotone" className="text-olive" aria-hidden />
                {t(site.hours)}
              </li>
            </ul>
            <a
              href={l.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group mt-5 inline-flex min-h-11 items-center gap-2 border border-olive/30 px-5 text-sm font-semibold text-olive-900 transition hover:border-olive hover:bg-white"
            >
              Deschide în Google Maps
              <ArrowUpRight size={16} aria-hidden className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>
          </article>
        ))}
      </section>

      <section className="bg-lime-50">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-28">
          <div data-reveal className="lg:col-span-4">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Scrieți-ne</h2>
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              Completați formularul, iar colegii noștri vă vor contacta în curând pentru a vă ajuta să faceți primul pas.
            </p>
            <a href={`mailto:${site.email}`} className="mt-8 flex min-h-11 items-center gap-3 font-semibold break-all hover:text-olive">
              <EnvelopeSimple size={20} className="shrink-0 text-olive" aria-hidden />
              {site.email}
            </a>
            <ul className="mt-6 flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid size-11 place-items-center rounded-full border border-olive/25 text-olive-900 transition hover:border-olive hover:bg-olive hover:text-white"
                  >
                    <Icon size={20} aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-10 border-t border-ink/15 pt-5 text-sm leading-relaxed text-ink-soft">
              Consultația gratuită este posibilă doar cu bilet de trimitere de la medicul de familie. Vă rugăm să sunați în avans.
            </p>
          </div>

          {/* ponytail: no action yet — design only; wire a Server Action + email provider when the contact flow is built. */}
          <form data-reveal className="grid gap-5 bg-white p-6 sm:grid-cols-2 sm:p-10 lg:col-span-8">
            <Field label="Nume" name="name" autoComplete="name" required />
            <Field label="Telefon" name="phone" type="tel" autoComplete="tel" required />
            <Field label="Email" name="email" type="email" autoComplete="email" className="sm:col-span-2" required />
            <Field label="Subiect" name="subject" className="sm:col-span-2" />
            <TextArea label="Mesaj" name="message" className="sm:col-span-2" required />
            <div className="flex flex-col gap-6 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
              <Consent />
              <SubmitButton>Trimite mesajul</SubmitButton>
            </div>
          </form>
        </div>
      </section>
      <PageMotion />
    </>
  );
}
