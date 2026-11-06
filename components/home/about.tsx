import Image from "next/image";
import { CalendarCheck, MapPin, UsersThree } from "@phosphor-icons/react/ssr";
import { locations, team } from "@/lib/content";
import { ButtonLink, Eyebrow } from "../ui";

const statement =
  "Harmonia a pornit în 2021, din inițiativa Dr. Vaida Ildikó, medic psihiatru, și a soțului ei, Vaida István Gellért, preot reformat. Amândoi cred că grija pentru sănătatea sufletească ne ajută să trăim în armonie cu noi înșine și cu cei din jur. Astăzi, psihiatri, psihologi, psihoterapeuți și logopezi lucrează împreună, pentru copii și adulți, fără niciun tabu în a cere ajutor.";

// Dark olive band (same as the values band on /despre-noi): statement + facts beside the founders' portrait with a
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
        <div data-reveal className="lg:col-span-6">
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

        <div data-reveal className="relative mx-auto w-full max-w-md pb-10 lg:col-span-5 lg:col-start-8 lg:max-w-none lg:pb-0">
          <div className="overflow-hidden rounded-3xl">
            <Image
              data-parallax
              src="/images/team/vaida-ildiko-si-gellert.webp"
              alt="Dr. Vaida Ildikó și Vaida István Gellért, fondatorii Harmonia Psihocenter"
              width={773}
              height={1000}
              sizes="(min-width: 1280px) 510px, (min-width: 1024px) 40vw, (min-width: 448px) 448px, 100vw"
              className="aspect-[4/5] w-full scale-110 object-cover object-top"
            />
          </div>
          <p className="absolute right-4 bottom-0 max-w-xs rounded-2xl bg-white p-4 text-sm leading-snug text-ink shadow-soft sm:right-8 lg:-bottom-8 lg:-left-8 lg:right-auto">
            <span className="block font-semibold">Dr. Vaida Ildikó și Vaida István Gellért</span>
            <span className="text-ink-soft">Fondatorii Harmonia Psihocenter</span>
          </p>
        </div>
      </div>
    </section>
  );
}
