import Image from "next/image";
import { FileText, IdentificationCard, Phone, Stethoscope } from "@phosphor-icons/react/ssr";
import { locations, prices, t } from "@/lib/content";
import { ButtonLink, Eyebrow } from "../ui";
import { MarkBackdrop } from "./mark-backdrop";

const documents = [
  { Icon: FileText, text: "Bilet de trimitere" },
  { Icon: IdentificationCard, text: "Act de identitate" },
  { Icon: IdentificationCard, text: "Card de sănătate" },
];

const steps = [
  {
    Icon: FileText,
    title: "Bilet de trimitere",
    text: "Îl cereți de la medicul de familie, pentru specialitatea psihiatrie.",
  },
  {
    Icon: Phone,
    title: "Programare telefonică",
    text: "Sunați-ne să aflați locurile disponibile luna aceasta. Fondurile CAS sunt limitate lunar.",
    extra: (
      <div className="mt-4 flex flex-wrap gap-2">
        {locations.map((l) => (
          <a
            key={l.id}
            href={`tel:${l.phone}`}
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-white px-4 text-sm font-semibold whitespace-nowrap text-olive-900 shadow-soft transition-colors hover:bg-lime-100"
          >
            <Phone size={16} aria-hidden />
            <span className="tabular-nums">{l.phoneDisplay}</span>
            <span className="font-normal text-ink-soft max-sm:sr-only">{t(l.name)}</span>
          </a>
        ))}
      </div>
    ),
  },
  {
    Icon: Stethoscope,
    title: "Consultația",
    text: "Veniți la cabinet cu documentele de mai jos. Nu plătiți nimic.",
    extra: (
      <ul className="mt-4 flex flex-wrap gap-2">
        {documents.map(({ Icon, text }) => (
          <li key={text} className="inline-flex min-h-9 items-center gap-2 rounded-full bg-lime-100 px-3.5 text-sm text-olive-900">
            <Icon size={16} aria-hidden />
            {text}
          </li>
        ))}
      </ul>
    ),
  },
];

// Full-bleed band opened by the giant brandmark (MarkBackdrop: logo at the top, lime-50 from its middle down). CNAS card with
// what's covered on the left, vertical step timeline on the right.
export function Cas() {
  return (
    <section id="cas" aria-labelledby="cas-title" className="@container relative isolate scroll-mt-24 overflow-hidden">
      <MarkBackdrop />
      <div className="mx-auto grid max-w-7xl gap-14 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-28">
        <div data-reveal className="lg:col-span-5">
          <Eyebrow>Decontat prin CAS</Eyebrow>
          <h2 id="cas-title" className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Consultații gratuite cu bilet de trimitere
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
            Costul este acoperit de Casa de Asigurări de Sănătate, în limita fondurilor lunare.
          </p>

          <div className="mt-10 rounded-2xl bg-white p-6 shadow-soft">
            <div className="flex items-center gap-5">
              <Image
                src="/images/partners/cnas.webp"
                alt="Sigla Casei Naționale de Asigurări de Sănătate (CNAS)"
                width={400}
                height={249}
                sizes="96px"
                className="h-auto w-24 shrink-0"
              />
              <p className="text-sm leading-snug text-ink-soft">Cabinet în contract cu Casa de Asigurări de Sănătate</p>
            </div>
            <dl className="mt-6 divide-y divide-ink/10 border-t border-ink/10">
              {prices
                .filter((p) => p.cas)
                .map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-4 py-3.5">
                    <dt className="text-sm leading-snug">{t(p.name)}</dt>
                    <dd className="shrink-0 text-right">
                      <span className="block text-sm font-semibold text-olive">Gratuit</span>
                      <span className="block text-xs text-ink-soft">{p.price} lei fără bilet</span>
                    </dd>
                  </div>
                ))}
            </dl>
          </div>
        </div>

        <div className="lg:col-span-7 lg:pt-1">
          <ol>
            {steps.map(({ Icon, title, text, extra }, i) => (
              <li key={title} data-reveal className="relative flex gap-5 pb-10 last:pb-0 sm:gap-6">
                {i < steps.length - 1 && (
                  <span data-cas-line="y" aria-hidden className="absolute top-14 bottom-2 left-6 w-px origin-top bg-olive/35" />
                )}
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-olive text-white">
                  <Icon size={22} aria-hidden />
                </span>
                <div className="min-w-0 pt-2.5">
                  <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink-soft">{text}</p>
                  {extra}
                </div>
              </li>
            ))}
          </ol>
          <div data-reveal className="mt-10 pl-[4.25rem] sm:pl-[4.5rem]">
            <ButtonLink href="/cas">
              Află mai multe<span className="sr-only"> despre CAS</span>
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
