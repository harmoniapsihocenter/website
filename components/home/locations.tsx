import Image from "next/image";
import { MapPin, Phone } from "@phosphor-icons/react/ssr";
import { locations, t } from "@/lib/content";
import { CtaBand } from "../cta-band";

export function Locations() {
  return (
    <section id="cabinete" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div data-reveal className="max-w-2xl">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Vă așteptăm în două locații din Cluj-Napoca
        </h2>
      </div>

      <div className="mt-12 grid gap-x-6 gap-y-12 md:grid-cols-2">
        {locations.map((l) => (
          <article key={l.id} data-reveal>
            <div className="overflow-hidden">
              <Image
                src={l.photo}
                alt={t(l.photoAlt)}
                width={1272}
                height={848}
                sizes="(min-width: 768px) 50vw, 100vw"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            <div className="mt-6 space-y-4 border-t border-ink/80 pt-5">
              <h3 className="text-xl font-semibold tracking-tight">{t(l.name)}</h3>
              <address className="flex items-start gap-3 text-ink-soft not-italic">
                <MapPin size={20} weight="duotone" className="mt-0.5 shrink-0 text-olive" aria-hidden />
                <span>
                  {t(l.street)}, {l.city}
                </span>
              </address>
              <a href={`tel:${l.phone}`} className="flex min-h-11 items-center gap-3 font-semibold hover:text-olive">
                <Phone size={20} weight="duotone" className="text-olive" aria-hidden />
                {l.phoneDisplay}
              </a>
              <a
                href={l.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm font-semibold text-olive underline-offset-4 hover:underline"
              >
                Deschide în Google Maps
              </a>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-20">
        <CtaBand />
      </div>
    </section>
  );
}
