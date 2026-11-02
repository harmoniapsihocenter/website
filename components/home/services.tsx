import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { services, t, type Service } from "@/lib/content";

// Photo mosaic per service, in services.json order (6 cells). Hairline paper gaps keep the edges crisp.
const cells = [
  "md:col-span-2 lg:col-span-7 lg:row-span-2",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-3",
  "md:col-span-2 lg:col-span-4",
];

export function Services() {
  return (
    <section id="servicii" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div data-reveal className="grid gap-4 border-t border-ink/15 pt-8 lg:grid-cols-12 lg:gap-16">
        <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:col-span-5">
          Cu ce vă putem ajuta
        </h2>
        <p className="max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg lg:col-span-7 lg:pt-1.5">
          Specialiști care lucrează împreună, pentru adulți și pentru copii.
        </p>
      </div>

      <ul className="mt-12 grid gap-1 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[17rem]">
        {services.map((s, i) => (
          <li key={s.slug} data-reveal className={cells[i]}>
            <ServiceCard s={s} big={i === 0} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ServiceCard({ s, big }: { s: Service; big: boolean }) {
  return (
    <Link
      href={`/servicii/${s.slug}`}
      className="group relative flex h-full min-h-72 flex-col justify-end overflow-hidden bg-olive-900 p-6 text-white outline-offset-4 focus-visible:outline-2 focus-visible:outline-olive sm:p-8 lg:min-h-0"
    >
      <Image
        src={s.image}
        alt={t(s.imageAlt)}
        fill
        sizes={big ? "(min-width: 1024px) 700px, 100vw" : "(min-width: 1024px) 480px, (min-width: 768px) 50vw, 100vw"}
        className="object-cover transition duration-700 ease-soft group-hover:scale-[1.04]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-olive-900/90 via-olive-900/35 to-olive-900/5 transition-opacity duration-500 group-hover:opacity-90" />
      {/* Lime rule grows on hover: the one accent per card. */}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-lime transition-transform duration-500 ease-soft group-hover:scale-x-100"
      />
      <div className="relative">
        <h3 className={`font-semibold tracking-tight ${big ? "text-2xl sm:text-3xl" : "text-xl"}`}>{t(s.title)}</h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-white/85">{t(s.summary)}</p>
      </div>
      <span className="absolute top-0 right-0 grid size-12 place-items-center bg-paper text-olive-900 transition-colors duration-300 group-hover:bg-lime">
        <ArrowUpRight size={20} aria-hidden />
      </span>
    </Link>
  );
}
