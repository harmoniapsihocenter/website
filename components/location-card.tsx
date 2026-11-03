import Image from "next/image";
import { ArrowUpRight, Clock, MapPin, Phone } from "@phosphor-icons/react/ssr";
import { site, t, type Location } from "@/lib/content";

const chip = "grid size-10 shrink-0 place-items-center rounded-full bg-lime-100 text-olive";

/** Clinic card (home "Cabinete" + contact page): photo, address, phone, hours, map link. */
export function LocationCard({ l, preload = false }: { l: Location; preload?: boolean }) {
  return (
    <article data-reveal className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft">
      <Image
        src={l.photo}
        alt={t(l.photoAlt)}
        width={1272}
        height={848}
        preload={preload}
        sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
        className="aspect-[16/10] w-full object-cover"
      />
      <div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
        <h3 className="text-xl font-semibold tracking-tight">{t(l.name)}</h3>
        <address className="flex items-center gap-3 text-ink-soft not-italic">
          <span className={chip}>
            <MapPin size={20} aria-hidden />
          </span>
          <span>
            {t(l.street)}, {l.city}
            {l.postalCode && `, ${l.postalCode}`}
          </span>
        </address>
        <a href={`tel:${l.phone}`} className="flex min-h-11 items-center gap-3 font-semibold hover:text-olive">
          <span className={chip}>
            <Phone size={20} aria-hidden />
          </span>
          {l.phoneDisplay}
        </a>
        <p className="flex items-center gap-3 text-ink-soft">
          <span className={chip}>
            <Clock size={20} aria-hidden />
          </span>
          {t(site.hours)}
        </p>
        <a
          href={l.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-2 text-sm font-semibold text-olive underline-offset-4 hover:underline"
        >
          Deschide în Google Maps
          <ArrowUpRight size={14} weight="bold" aria-hidden />
        </a>
      </div>
    </article>
  );
}
