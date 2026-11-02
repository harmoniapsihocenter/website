import { team } from "@/lib/content";
import { PersonCard } from "../person-card";
import { TextLink } from "../ui";
import { Rail } from "./rail";

export function Team() {
  return (
    <section className="py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Specialiștii noștri</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
            Medici, psihologi și logopezi cu experiență, alături de dumneavoastră la fiecare pas.
          </p>
        </div>
      </div>

      <Rail label="Specialiștii Harmonia Psihocenter" footer={<TextLink href="/echipa">Toată echipa</TextLink>}>
        {team.map((p) => (
          <li key={p.slug} className="w-60 shrink-0 snap-start sm:w-64">
            <PersonCard p={p} />
          </li>
        ))}
      </Rail>
    </section>
  );
}
