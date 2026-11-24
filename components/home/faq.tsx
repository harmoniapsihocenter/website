import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ChatCircleDots, Phone, Plus } from "@phosphor-icons/react/ssr";
import { currentLocale, getFaq, getLocations } from "@/lib/content";
import { ButtonLink, Eyebrow } from "../ui";

export async function Faq() {
  const locale = await currentLocale();
  const [tr, faq, locations] = await Promise.all([getTranslations("Home.Faq"), getFaq(locale), getLocations(locale)]);
  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-4 py-15 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-21">
      <div className="lg:col-span-8">
        <div data-reveal>
          <Eyebrow>{tr("eyebrow")}</Eyebrow>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {tr("title")}
          </h2>
        </div>

        <div className="mt-10 divide-y divide-ink/10 border-y border-ink/10">
          {faq.map((f) => (
            <details key={f.id} data-reveal className="group">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-5 text-base font-semibold sm:text-lg">
                {f.q}
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime-100 text-olive-900 transition duration-300 group-open:rotate-45 group-open:bg-olive group-open:text-white">
                  <Plus size={16} weight="bold" aria-hidden />
                </span>
              </summary>
              <p className="max-w-2xl pb-6 text-base leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>

      <aside data-reveal className="lg:col-span-4 lg:pt-24">
        <div className="relative isolate overflow-hidden rounded-3xl bg-lime-100 p-8 lg:sticky lg:top-28">
          <Image
            src="/images/decor/leaf-lineart.webp"
            alt=""
            aria-hidden
            width={472}
            height={688}
            sizes="160px"
            className="pointer-events-none absolute -right-8 -bottom-10 -z-10 w-40 opacity-40 select-none"
          />
          <span className="grid size-14 place-items-center rounded-full bg-white text-olive shadow-soft">
            <ChatCircleDots size={26} aria-hidden />
          </span>
          <h3 className="mt-6 text-xl font-semibold tracking-tight">{tr("asideTitle")}</h3>
          <p className="mt-2 text-base leading-relaxed text-ink-soft">{tr("asideText")}</p>
          <ul className="mt-5 space-y-1">
            {locations.map((l) => (
              <li key={l.key}>
                <a
                  href={`tel:${l.phone}`}
                  className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-olive"
                >
                  <Phone size={18} weight="duotone" className="text-olive" aria-hidden />
                  {l.phoneDisplay}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <ButtonLink href="/contact">{tr("contact")}</ButtonLink>
          </div>
        </div>
      </aside>
    </section>
  );
}
