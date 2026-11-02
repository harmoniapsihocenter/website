import Image from "next/image";
import { locations, team } from "@/lib/content";
import { TextLink } from "../ui";

// Statement beside a photo, then a ruled facts row.
const statement =
  "Credem că oricine merită o sănătate mintală bună și că nu trebuie să existe niciun tabu în a cere ajutor. Din 2021, psihiatri, psihologi, psihoterapeuți și logopezi lucrează împreună, pentru copii și adulți.";

export function About() {
  const facts = [
    { value: 2021, label: "anul înființării" },
    { value: team.length, label: "specialiști pentru copii și adulți" },
    { value: locations.length, label: "cabinete în Cluj-Napoca" },
  ];

  return (
    <section className="bg-lime-50">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-32">
        <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-16">
          <div data-reveal className="lg:col-span-5 lg:pb-4">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Despre noi</h2>
            <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">{statement}</p>
            <div className="mt-6">
              <TextLink href="/despre-noi">Povestea Harmonia</TextLink>
            </div>
          </div>
          <div data-reveal className="overflow-hidden lg:col-span-7">
            <Image
              data-parallax
              src="/images/clinic/decembrie-hol.webp"
              alt="Holul cabinetului de pe Bulevardul 21 Decembrie"
              width={763}
              height={509}
              sizes="(min-width: 1024px) 700px, 100vw"
              className="aspect-[3/2] w-full scale-110 object-cover"
            />
          </div>
        </div>

        <dl className="mt-16 grid gap-8 sm:grid-cols-3 lg:mt-20">
          {facts.map((f) => (
            <div key={f.label} data-reveal className="flex flex-col-reverse border-t border-ink/80 pt-5">
              <dt className="mt-2 max-w-[14rem] text-sm text-ink-soft">{f.label}</dt>
              <dd data-count={f.value < 1000 ? f.value : undefined} className="text-5xl font-semibold tracking-tight text-olive tabular-nums lg:text-6xl">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
