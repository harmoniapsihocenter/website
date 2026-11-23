import { getTranslations } from "next-intl/server";
import { locations } from "@/lib/content";
import { CtaBand } from "../cta-band";
import { LocationCard } from "../location-card";
import { Eyebrow } from "../ui";

export async function Locations() {
  const t = await getTranslations("Home.Locations");
  return (
    <section id="cabinete" className="mx-auto max-w-7xl px-4 pt-15 pb-2 sm:px-6 lg:px-8 lg:pt-21">
      <div data-reveal className="max-w-2xl">
        <Eyebrow>{t("eyebrow")}</Eyebrow>
        <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          {t("title")}
        </h2>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {locations.map((l) => (
          <LocationCard key={l.id} l={l} />
        ))}
      </div>

      <div className="mt-16">
        <CtaBand />
      </div>
    </section>
  );
}
