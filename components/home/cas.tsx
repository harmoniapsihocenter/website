import Image from "next/image";
import { FileText, Phone, Stethoscope } from "@phosphor-icons/react/ssr";
import { locations } from "@/lib/content";
import { ButtonLink } from "../ui";

const steps = [
  { Icon: FileText, text: "Cereți bilet de trimitere de la medicul de familie." },
  { Icon: Phone, text: "Sunați-ne pentru a afla locurile disponibile luna aceasta." },
  { Icon: Stethoscope, text: "Veniți la consultație. Costul este decontat prin CNAS." },
];

// Rounded olive panel; the photo fills the right column on desktop.
export function Cas() {
  return (
    <section id="cas" className="mx-auto max-w-7xl scroll-mt-24 px-4 sm:px-6 lg:px-8">
      <div className="relative isolate grid overflow-hidden rounded-3xl bg-olive text-white lg:grid-cols-[minmax(0,1fr)_minmax(0,36%)]">
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] lg:order-last lg:aspect-auto">
        <Image
          data-parallax
          src="/images/clinic/zambilei-exterior.webp"
          alt="Clădirea cabinetului Harmonia Psihocenter de pe strada Zambilei, cu sigla pe fațadă"
          fill
          sizes="(min-width: 1280px) 440px, (min-width: 1024px) 36vw, 100vw"
          className="scale-110 object-cover object-[30%_center]"
        />
      </div>

      <div className="px-6 py-14 sm:px-10 lg:px-14 lg:py-20">
        <div data-reveal className="max-w-2xl">
          <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.18em] text-lime uppercase">
            <span aria-hidden className="h-px w-6 bg-lime/60" />
            Decontat prin CAS
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Consultații gratuite cu bilet de trimitere
          </h2>
          <p className="mt-4 text-base leading-relaxed text-white/85 sm:text-lg">
            Pentru unele consultații, costul este acoperit de Casa de Asigurări de Sănătate, în limita fondurilor
            lunare.
          </p>
        </div>

        <ol className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          <span
            data-cas-line
            aria-hidden
            className="absolute top-7 left-7 hidden h-px w-[calc(100%-3.5rem)] origin-left bg-lime/60 md:block"
          />
          {steps.map(({ Icon, text }) => (
            <li key={text} data-reveal className="relative flex gap-5 md:block">
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-lime text-olive-900">
                <Icon size={26} aria-hidden />
              </span>
              <p className="pt-3 text-base leading-relaxed md:mt-5 md:max-w-xs md:pt-0">{text}</p>
            </li>
          ))}
        </ol>

        <div data-reveal className="mt-12 flex flex-col gap-4 border-t border-white/20 pt-8 sm:flex-row sm:items-center sm:gap-8">
          <ButtonLink href="/cas" variant="light">
            Detalii despre CAS
          </ButtonLink>
          <p className="text-sm text-white/85">
            Programări CNAS:{" "}
            {locations.map((l, i) => (
              <span key={l.id}>
                {i > 0 && " sau "}
                <a href={`tel:${l.phone}`} className="font-semibold text-white underline-offset-4 hover:underline">
                  {l.phoneDisplay}
                </a>
              </span>
            ))}
          </p>
        </div>
      </div>
      </div>
    </section>
  );
}
