import Image from "next/image";
import { getTeam } from "@/lib/content";
import { PersonCard } from "../../person-card";
import { ButtonLink, Eyebrow } from "../../ui";
import { Rail } from "./rail";

export async function Team() {
  const team = await getTeam("ro");
  return (
    <section className="relative isolate overflow-hidden py-20 lg:py-28">
      <Image
        src="/images/decor/leaf-lineart.webp"
        alt=""
        aria-hidden
        width={472}
        height={688}
        sizes="176px"
        className="pointer-events-none absolute top-10 -right-10 -z-10 hidden w-44 rotate-12 opacity-30 select-none lg:block"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow center>Echipa noastră</Eyebrow>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Specialiștii noștri</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
            Medici, psihologi și logopezi cu experiență, alături de dumneavoastră la fiecare pas.
          </p>
        </div>
      </div>

      <Rail
        label="Specialiștii Harmonia Psihocenter"
        footer={
          <ButtonLink href="/echipa" variant="secondary">
            Vezi întreaga echipă
          </ButtonLink>
        }
      >
        {team.map((p) => (
          <li key={p.slug} className="w-60 shrink-0 snap-start sm:w-64">
            <PersonCard p={p} />
          </li>
        ))}
      </Rail>
    </section>
  );
}
