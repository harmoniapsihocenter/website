import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Phone } from "@phosphor-icons/react/ssr";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { currentLocale, getLocations, getServices, getTeam, type Locale, type Location, type Service, type Specialist } from "@/lib/content";
import { pick } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { PageHero } from "@/components/page-hero";
import { BookingFlow, BookingFromParams } from "@/components/programare/booking-flow";
import { PageMotion } from "@/components/motion";

export async function generateMetadata({ params }: PageProps<"/[locale]/programare">): Promise<Metadata> {
  const tr = await getTranslations("BookingPage");
  return pageMetadata({ locale: (await params).locale as Locale, href: "/programare", title: tr("metaTitle"), description: tr("metaDescription") });
}

// Service options + who offers each (the service's `team` relation). CES/CAS reuse the matching service teams.
// Plain serializable props for the client booking flow.
const flowData = (services: Service[], team: Specialist[], locations: Location[], ces: string, cas: string) => {
  const teamOf = (...slugs: string[]) => services.filter((s) => slugs.includes(s.slug)).flatMap((s) => s.team.map((p) => p.slug));
  return {
  services: [
    ...services.map((s) => ({ value: s.slug, label: s.title, team: s.team.map((p) => p.slug), online: !!s.online })),
    { value: "ces", label: ces, team: teamOf("psihologie-clinica", "psihiatrie-pediatrica", "logopedie"), online: false },
    { value: "cas", label: cas, team: teamOf("psihiatrie-adulti", "psihiatrie-pediatrica"), online: false },
  ].map((o) => ({ ...o, team: [...new Set(o.team)] })),
  people: team.map((p) => ({ slug: p.slug, name: p.name, role: p.role, photo: p.photo?.url ?? null, locations: p.locations.map((l) => l.key) })),
  places: locations.map((l) => ({ id: l.key, name: l.name, street: l.street ?? "" })),
  };
};

export default async function BookingPage() {
  const locale = await currentLocale();
  const [tr, tc, services, team, locations] = await Promise.all([
    getTranslations("BookingPage"),
    getTranslations("Common"),
    getServices(locale),
    getTeam(locale),
    getLocations(locale),
  ]);
  const flow = flowData(services, team, locations, tr("optionCes"), tr("optionCas"));
  const next = tr.raw("next") as string[];
  return (
    <>
      <PageHero
        title={tr("title")}
        lede={tr("lede")}
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pb-28">
        <div className="min-w-0 lg:col-span-8">
          {/* ?serviciu= / ?specialist= are read on the client; the fallback is the plain flow, prerendered. */}
          {/* Only the namespaces the booking flow (client) reads. */}
          <NextIntlClientProvider messages={pick(await getMessages(), ["Booking", "Forms"])}>
            <Suspense fallback={<BookingFlow {...flow} />}>
              <BookingFromParams {...flow} />
            </Suspense>
          </NextIntlClientProvider>
        </div>

        <aside className="lg:col-span-4">
          <div className="space-y-8 rounded-3xl bg-olive p-6 text-white sm:p-8 lg:sticky lg:top-28">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">{tr("nextTitle")}</h2>
              <ol className="mt-5 space-y-4">
                {next.map((n, i) => (
                  <li key={n} className="flex gap-4 text-sm leading-relaxed">
                    <span className="grid size-7 shrink-0 place-items-center rounded-full bg-lime text-xs font-semibold text-olive-900">{i + 1}</span>
                    <span className="pt-1">{n}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="border-t border-white/20 pt-6">
              <h2 className="text-sm font-semibold">{tr("phoneTitle")}</h2>
              <ul className="mt-3 space-y-1">
                {locations.map((l) => (
                  <li key={l.key}>
                    <a href={`tel:${l.phone}`} className="flex min-h-11 items-center gap-3 font-semibold hover:text-lime">
                      <Phone size={18} aria-hidden /> {l.phoneDisplay}
                      <span className="text-xs font-normal text-white/70">{l.name}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-center gap-3 text-sm text-white/80">
                <Clock size={18} aria-hidden /> {tc("hours")}
              </p>
            </div>
            <p className="border-t border-white/20 pt-6 text-sm leading-relaxed text-white/80">
              {tr("casNote")}
            </p>
          </div>
        </aside>
      </section>
      <PageMotion />
    </>
  );
}
