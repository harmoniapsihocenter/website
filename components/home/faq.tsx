import { Phone, Plus } from "@phosphor-icons/react/ssr";
import { faq, locations, t } from "@/lib/content";

export function Faq() {
  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-28">
      <div data-reveal className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Întrebări frecvente</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft">
            Nu ați găsit răspunsul? Sunați-ne, vă ajutăm cu drag.
          </p>
          <ul className="mt-6 space-y-2">
            {locations.map((l) => (
              <li key={l.id}>
                <a href={`tel:${l.phone}`} className="inline-flex items-center gap-2 font-semibold hover:text-olive">
                  <Phone size={18} weight="duotone" className="text-olive" aria-hidden />
                  {l.phoneDisplay}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="divide-y divide-olive/15 border-y border-olive/15 lg:col-span-8">
        {faq.map((f) => (
          <details key={t(f.q)} data-reveal className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-base font-semibold sm:text-lg">
              {t(f.q)}
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime-100 text-olive-900 transition duration-300 group-open:rotate-45 group-open:bg-olive group-open:text-white">
                <Plus size={16} weight="bold" aria-hidden />
              </span>
            </summary>
            <p className="max-w-2xl pb-6 text-base leading-relaxed text-ink-soft">{t(f.a)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
