import type { Metadata } from "next";
import Image from "next/image";
import { Clock, Phone } from "@phosphor-icons/react/ssr";
import { locations, services, site, t, team } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { Consent, Field, Select, SubmitButton, TextArea } from "@/components/form";
import { PageMotion } from "@/components/motion";

export const metadata: Metadata = {
  title: "Programare online",
  description: "Cereți o programare la psihiatru, psiholog, psihoterapeut sau logoped la Harmonia Psihocenter, Cluj-Napoca.",
  alternates: { canonical: "/programare" },
};

const next = [
  "Recepția verifică disponibilitatea specialistului ales.",
  "Vă sunăm sau vă scriem pentru a confirma ziua și ora.",
  "Primiți confirmarea programării. Vă așteptăm!",
];

// Shared look for radio tiles: the native radio stays in the DOM (keyboard + a11y), the tile reflects :checked.
const tile =
  "relative flex cursor-pointer rounded-2xl border border-ink/15 bg-white transition hover:border-olive has-[:checked]:border-olive has-[:checked]:bg-lime-50 has-[:checked]:outline-2 has-[:checked]:outline-olive has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-olive";

function Legend({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <legend className="flex items-center gap-4 text-xl font-semibold tracking-tight">
      <span className="grid size-10 place-items-center rounded-full bg-olive text-sm text-white tabular-nums">{n}</span>
      {children}
    </legend>
  );
}

const teamOf = (...slugs: string[]) => services.filter((s) => slugs.includes(s.slug)).flatMap((s) => s.team);

// Service options + who offers each (from services.json `team`). CES/CAS reuse the matching service teams.
const options = [
  ...services.map((s) => ({ value: s.slug, label: t(s.title), team: s.team })),
  { value: "ces", label: "Evaluări pentru dosarul CES", team: teamOf("psihologie-clinica", "psihiatrie-pediatrica", "logopedie") },
  { value: "cas", label: "Consultație prin CAS (cu bilet de trimitere)", team: teamOf("psihiatrie-adulti", "psihiatrie-pediatrica") },
];

// ponytail: CSS :has() filter, no JS. A specialist picked before switching service stays checked while hidden;
// the Server Action should re-check the pair when the form gets wired.
const filterCss = options
  .map((o) => `#programare:has(option[value="${o.value}"]:checked) [data-for]:not([data-for~="${o.value}"]){display:none}`)
  .join("\n");

export default function BookingPage() {
  return (
    <>
      <PageHero
        title="Programare"
        lede="Alegeți specialistul și intervalul potrivit. Cererea nu este încă o programare: recepția o verifică și revine cu o confirmare."
      />

      <section className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pb-28">
        {/* ponytail: no action yet — design only; booking flow (form vs. external tool) is still an open decision. */}
        <form id="programare" className="space-y-14 lg:col-span-8">
          <style dangerouslySetInnerHTML={{ __html: filterCss }} />
          <fieldset className="space-y-6">
            <Legend n={1}>Serviciul</Legend>
            <Select label="Ce serviciu vă interesează?" name="service" required>
              <option value="">Alegeți un serviciu</option>
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </fieldset>

          <fieldset className="space-y-6">
            <Legend n={2}>Specialistul</Legend>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <li className="col-span-2 sm:col-span-3">
                <label className={`${tile} min-h-14 items-center gap-3 px-4`}>
                  <input type="radio" name="specialist" value="" defaultChecked className="size-4 accent-olive" />
                  <span className="text-sm font-semibold">Primul specialist disponibil</span>
                </label>
              </li>
              {team.map((p) => (
                <li key={p.slug} data-for={options.filter((o) => o.team.includes(p.slug)).map((o) => o.value).join(" ")}>
                  <label className={`${tile} h-full items-center gap-3 p-2 pr-3`}>
                    <input type="radio" name="specialist" value={p.slug} className="sr-only" />
                    <Image src={p.photo} alt="" width={800} height={1000} sizes="56px" className="aspect-[4/5] w-14 shrink-0 rounded-xl object-cover" />
                    <span className="min-w-0">
                      <span className="block text-sm leading-snug font-semibold">{p.name}</span>
                      <span className="mt-0.5 block text-xs leading-snug text-ink-soft">{t(p.role)}</span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>

          <fieldset className="space-y-6">
            <Legend n={3}>Când și unde</Legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Data preferată" name="date" type="date" />
              <Select label="Interval" name="slot">
                <option>Dimineața (8:00–12:00)</option>
                <option>La prânz (12:00–16:00)</option>
                <option>Seara (16:00–20:00)</option>
              </Select>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {[...locations.map((l) => ({ v: l.id, label: t(l.name) })), { v: "online", label: "Online" }].map((o, i) => (
                <label key={o.v} className={`${tile} min-h-14 items-center gap-3 px-4`}>
                  <input type="radio" name="location" value={o.v} defaultChecked={i === 0} className="size-4 accent-olive" />
                  <span className="text-sm font-semibold">{o.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-6">
            <Legend n={4}>Datele dumneavoastră</Legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nume și prenume" name="name" autoComplete="name" required />
              <Field label="Telefon" name="phone" type="tel" autoComplete="tel" required />
              <Field label="Email" name="email" type="email" autoComplete="email" className="sm:col-span-2" />
              <TextArea label="Mențiuni (opțional)" name="message" className="sm:col-span-2" placeholder="De exemplu: programare pentru copil, limba preferată" />
            </div>
          </fieldset>

          <div className="flex flex-col gap-6 border-t border-ink/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <Consent />
            <SubmitButton>Trimite cererea</SubmitButton>
          </div>
        </form>

        <aside className="lg:col-span-4">
          <div className="space-y-8 rounded-3xl bg-olive p-6 text-white sm:p-8 lg:sticky lg:top-28">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Ce urmează</h2>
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
              <h2 className="text-sm font-semibold">Preferați telefonul?</h2>
              <ul className="mt-3 space-y-1">
                {locations.map((l) => (
                  <li key={l.id}>
                    <a href={`tel:${l.phone}`} className="flex min-h-11 items-center gap-3 font-semibold hover:text-lime">
                      <Phone size={18} aria-hidden /> {l.phoneDisplay}
                      <span className="text-xs font-normal text-white/70">{t(l.name)}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-center gap-3 text-sm text-white/80">
                <Clock size={18} aria-hidden /> {t(site.hours)}
              </p>
            </div>
            <p className="border-t border-white/20 pt-6 text-sm leading-relaxed text-white/80">
              Pentru consultații prin CAS aveți nevoie de bilet de trimitere de la medicul de familie.
            </p>
          </div>
        </aside>
      </section>
      <PageMotion />
    </>
  );
}
