import Image from "next/image";
import { ShieldCheck, Translate, UsersThree } from "@phosphor-icons/react/ssr";
import { site } from "@/lib/content";
import { ButtonLink } from "../../ui";

const trust = [
  { Icon: UsersThree, label: "Copii și adulți" },
  { Icon: Translate, label: "Română și maghiară" },
  { Icon: ShieldCheck, label: "Cadru discret și confidențial" },
];

// Light hero (page1.png): text on paper, the clinic photo bleeds in from the right and fades into the page.
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-paper lg:min-h-[calc(100svh-72px)]">
      <div className="mx-auto flex max-w-7xl px-4 pt-12 sm:px-6 sm:pt-16 lg:min-h-[calc(100svh-72px)] lg:items-center lg:px-8 lg:py-20">
        <div className="max-w-xl lg:w-[46%] lg:max-w-none">
          <a
            href="#cas"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-full bg-lime-100 px-4 py-1.5 text-xs font-semibold text-olive-900 transition hover:bg-lime-200 sm:text-sm"
          >
            <span aria-hidden className="size-1.5 rounded-full bg-olive" />
            Cu bilet de trimitere, consultațiile pot fi gratuite
          </a>
          <h1 className="mt-6 text-4xl leading-[1.08] font-semibold tracking-tight text-balance text-ink sm:text-5xl xl:text-6xl">
            Centrul de <span className="text-olive">sănătate mintală</span> din Cluj-Napoca
          </h1>
          <p className="mt-6 max-w-[34rem] text-base leading-relaxed text-ink-soft sm:text-lg">
            Psihiatrie, psihologie, psihoterapie și logopedie pentru copii și adulți. Consultații în română și
            maghiară.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={site.bookingHref}>Programează-te</ButtonLink>
            <ButtonLink href="#servicii" variant="secondary">
              Vezi serviciile
            </ButtonLink>
          </div>
          <ul className="mt-10 grid gap-4 border-t border-ink/10 pt-6 sm:grid-cols-3 sm:gap-6">
            {trust.map(({ Icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm font-medium text-ink">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lime-100 text-olive">
                  <Icon size={20} aria-hidden />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* LCP: visible from the first paint; the CSS settle in globals.css is transform-only. */}
      <div className="relative mx-4 mt-12 aspect-[4/3] overflow-hidden rounded-3xl sm:mx-6 sm:aspect-[16/10] lg:absolute lg:inset-y-0 lg:right-0 lg:mx-0 lg:mt-0 lg:aspect-auto lg:w-[54%] lg:rounded-none lg:rounded-bl-[4rem]">
        <Image
          data-hero-bg-v1
          src="/images/clinic/zambilei-asteptare.webp"
          alt="Sala de așteptare Harmonia Psihocenter, cu perete verde, plante și lumină naturală"
          fill
          preload
          sizes="(min-width: 1024px) 54vw, 100vw"
          className="object-cover object-[70%_center]"
        />
        <div
          aria-hidden
          className="absolute inset-0 hidden bg-[linear-gradient(to_right,var(--color-paper),rgb(252_253_248/0.55)_22%,transparent_50%)] lg:block"
        />
      </div>
    </section>
  );
}
