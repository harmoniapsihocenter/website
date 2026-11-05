import Image from "next/image";
import { CalendarCheck, MapPin, UsersThree } from "@phosphor-icons/react/ssr";
import { locations, team } from "@/lib/content";
import { ButtonLink, Eyebrow } from "../ui";

const statement =
  "Credem că oricine merită o sănătate mintală bună și că nu trebuie să existe niciun tabu în a cere ajutor. Din 2021, psihiatri, psihologi, psihoterapeuți și logopezi lucrează împreună, pentru copii și adulți.";

// Dark olive band (same as the values band on /despre-noi): statement + facts beside a rounded photo with a
// floating caption card.
export function About() {
  const facts = [
    { Icon: CalendarCheck, value: 2021, label: "anul înființării" },
    { Icon: UsersThree, value: team.length, label: "specialiști" },
    { Icon: MapPin, value: locations.length, label: "cabinete în Cluj" },
  ];

  return (
    <section className="bg-olive-900 text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-28">
        <div data-reveal className="lg:col-span-5">
          <Eyebrow light>Despre noi</Eyebrow>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            O echipă, pentru copii și adulți
          </h2>
          <p className="mt-5 text-base leading-relaxed text-white/75 sm:text-lg">{statement}</p>
          <div className="mt-8">
            <ButtonLink href="/despre-noi" variant="lime">
              Povestea Harmonia
            </ButtonLink>
          </div>

          <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-white/15 pt-6">
            {facts.map(({ Icon, value, label }) => (
              <div key={label} className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Icon size={26} className="shrink-0 text-lime" aria-hidden />
                <div className="flex flex-col-reverse">
                  <dt className="text-xs leading-snug text-white/65 sm:text-sm">{label}</dt>
                  <dd
                    data-count={value < 1000 ? value : undefined}
                    className="text-xl font-semibold tracking-tight text-white tabular-nums"
                  >
                    {value}
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        <div data-reveal className="relative pb-10 lg:col-span-7 lg:pb-0">
          <div className="overflow-hidden rounded-3xl">
            <Image
              data-parallax
              src="/images/clinic/decembrie-hol.webp"
              alt="Holul cabinetului de pe Bulevardul 21 Decembrie"
              width={763}
              height={509}
              sizes="(min-width: 1280px) 700px, (min-width: 1024px) 58vw, 100vw"
              className="aspect-[3/2] w-full scale-110 object-cover"
            />
          </div>
          <div className="absolute right-4 bottom-0 flex max-w-xs items-center gap-4 rounded-2xl bg-white p-4 text-ink shadow-soft sm:right-8 lg:-bottom-8 lg:-left-8 lg:right-auto">
            <Image
              src="/images/clinic/receptie-zambilei.webp"
              alt=""
              width={1272}
              height={848}
              sizes="80px"
              className="size-16 shrink-0 rounded-xl object-cover sm:size-20"
            />
            <p className="text-sm leading-snug">
              <span className="block font-semibold">Două cabinete primitoare</span>
              <span className="text-ink-soft">În Gheorgheni și pe Bd. 21 Decembrie 1989.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
