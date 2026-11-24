import { getLocations } from "@/lib/content";
import { CtaBand } from "../../cta-band";
import { LocationCard } from "../../location-card";
import { Eyebrow } from "../../ui";

export async function Locations() {
  const locations = await getLocations("ro");
  return (
    <section id="cabinete" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      <div data-reveal className="max-w-2xl">
        <Eyebrow>Cabinete și contact</Eyebrow>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Vă așteptăm în două locații din Cluj-Napoca
        </h2>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {locations.map((l) => (
          <LocationCard key={l.key} l={l} />
        ))}
      </div>

      <div className="mt-16">
        <CtaBand />
      </div>
    </section>
  );
}
