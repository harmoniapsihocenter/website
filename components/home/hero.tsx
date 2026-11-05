import { getImageProps } from "next/image";
import {
  Brain,
  CalendarBlank,
  FlowerLotus,
  ShieldCheck,
  SquaresFour,
  Translate,
  UsersThree,
} from "@phosphor-icons/react/ssr";
import { site } from "@/lib/content";
import { ButtonLink } from "../ui";

const trust = [
  { Icon: UsersThree, label: "Copii și adulți" },
  { Icon: Translate, label: "Română și maghiară" },
  { Icon: ShieldCheck, label: "Cadru discret și confidențial" },
];

// Art-directed background (sources/new_hero_background): one crop per breakpoint so the text always sits on the wall.
// Decorative render, not a photo of the clinic → empty alt.
const common = { alt: "", sizes: "100vw", quality: 75 };
const desktop = getImageProps({ ...common, src: "/images/hero/hero-desktop.webp", width: 1752, height: 898 }).props.srcSet;
const tablet = getImageProps({ ...common, src: "/images/hero/hero-tablet.webp", width: 1448, height: 1086 }).props.srcSet;
const { srcSet: mobile, ...img } = getImageProps({
  ...common,
  src: "/images/hero/hero-mobile.webp",
  width: 941,
  height: 1672,
  loading: "eager",
  fetchPriority: "high",
}).props;

// Full-bleed hero (sources/new_hero_background/template.png): centered copy on the green wall of a calm waiting room.
export function Hero() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-olive-900 text-white lg:min-h-[calc(100svh-72px)]">
      <picture>
        <source media="(min-width: 1024px)" srcSet={desktop} sizes="100vw" />
        <source media="(min-width: 640px)" srcSet={tablet} sizes="100vw" />
        {/* LCP: never hidden; globals.css only settles its scale once the loader lifts. */}
        <img
          {...img}
          alt=""
          srcSet={mobile}
          data-hero-bg
          className="absolute inset-0 -z-20 size-full object-cover object-[50%_70%] sm:object-center"
        />
      </picture>
      {/* Dims the room so the copy reads; darkest behind the text column, the room stays visible at the edges. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgb(30_35_14/0.62),rgb(30_35_14/0.38)_60%,rgb(30_35_14/0.2))] max-sm:bg-[linear-gradient(to_bottom,rgb(30_35_14/0.55),rgb(30_35_14/0.62)_65%,rgb(30_35_14/0.35))]"
      />

      <BrainHeart className="absolute top-[22%] right-[5%] hidden w-48 text-white/85 lg:block xl:right-[10%] xl:w-56" />

      <div className="mx-auto w-full max-w-4xl px-4 py-14 text-center sm:px-6 sm:py-16 lg:py-10">
        <FlowerLotus data-hero-in size={44} weight="light" aria-hidden className="mx-auto text-lime" />

        <h1 className="mt-5">
          {/* The old H1 keywords stay in the H1 as its eyebrow line (SEO). */}
          <span className="flex items-center justify-center gap-3 font-sans text-[0.6875rem] leading-relaxed font-semibold tracking-[0.28em] uppercase sm:gap-6 sm:text-xs">
            <span aria-hidden className="h-px w-6 shrink-0 bg-white/50 sm:w-12" />
            <span>
              Centrul de sănătate mintală <br />
              din Cluj-Napoca
            </span>
            <span aria-hidden className="h-px w-6 shrink-0 bg-white/50 sm:w-12" />
          </span>
          <span className="mt-7 block text-[clamp(2.375rem,1.4rem+3.9vw,4.5rem)] leading-[1.08] font-medium tracking-tight text-balance">
            Sprijin pentru{" "}
            <span className="relative inline-block font-bold text-lime">
              echilibrul tău mental
              <svg
                aria-hidden
                viewBox="0 0 300 12"
                preserveAspectRatio="none"
                className="absolute -bottom-3 right-0 h-2.5 w-[62%] sm:-bottom-4"
              >
                <path d="M2 9 C 80 2, 200 1, 298 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </span>
          </span>
        </h1>

        <p data-hero-in style={{ "--d": "0.1s" } as React.CSSProperties} className="mx-auto mt-9 max-w-[36rem] text-base leading-relaxed text-white/90 sm:text-xl">
          Psihiatrie, psihologie, psihoterapie și logopedie pentru copii și adulți. Consultații în română și maghiară.
        </p>

        <div data-hero-in style={{ "--d": "0.2s" } as React.CSSProperties} className="mt-9 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-5">
          <ButtonLink href={site.bookingHref} variant="lime" size="lg" icon={<CalendarBlank size={20} aria-hidden />}>
            Programează-te
          </ButtonLink>
          <ButtonLink href="#servicii" variant="outline" size="lg" arrow={false} icon={<SquaresFour size={20} aria-hidden />}>
            Vezi serviciile
          </ButtonLink>
        </div>

        <ul
          data-hero-in
          style={{ "--d": "0.3s" } as React.CSSProperties}
          className="mx-auto mt-12 grid max-w-md grid-cols-3 divide-x divide-white/25 sm:mt-14"
        >
          {trust.map(({ Icon, label }) => (
            <li key={label} className="flex flex-col items-center gap-2.5 px-3 text-xs leading-snug font-semibold sm:text-sm">
              <Icon size={28} weight="light" aria-hidden />
              {label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Line-art accent from the template: a brain whose line runs out into a heart. */
function BrainHeart({ className }: { className: string }) {
  return (
    <div data-hero-in style={{ "--d": "0.4s" } as React.CSSProperties} aria-hidden className={className}>
      <div className="relative aspect-[220/140]">
        <Brain weight="thin" size="52%" className="absolute top-0 left-0" />
        <svg viewBox="0 0 220 140" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" className="absolute inset-0 size-full">
          <path d="M57 100 C 60 122, 85 132, 115 126 C 145 120, 165 110, 180 100 C 165 88, 155 78, 155 66 C 155 56, 162 50, 169 50 C 175 50, 178 54, 180 58 C 182 54, 185 50, 191 50 C 198 50, 205 56, 205 66 C 205 78, 195 88, 180 100 C 190 108, 200 113, 214 112" />
        </svg>
      </div>
    </div>
  );
}
