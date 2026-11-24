"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { CaretLeft, CaretRight, Check, Users } from "@phosphor-icons/react";
import { Consent, Field, SubmitButton, TextArea } from "@/components/form";
import { ThankYou } from "@/components/thank-you";

export type ServiceOption = { value: string; label: string; team: string[]; online: boolean };
export type Person = { slug: string; name: string; role: string; photo: string | null; locations: string[] };
export type Place = { id: string; name: string; street: string };
type Data = { services: ServiceOption[]; people: Person[]; places: Place[] };

type Step = "service" | "specialist" | "time" | "location" | "details";
type State = {
  service: string | null;
  specialist: string | null; // "any" = first free specialist
  date: string | null; // yyyy-mm-dd
  time: string | null; // "09:00"
  assigned: string | null; // specialist the slot belongs to
  location: string | null;
};

const ANY = "any";
const HOURS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"];
const WINDOW_DAYS = 45;

// ponytail: mock availability — deterministic hash, same answer on every render. Replace with the real
// calendar (reception / booking tool) when the request turns into a real booking.
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}
const dayOff = (slug: string, date: string) => hash(`${slug}|${date}`) % 5 === 0;
const isFree = (slug: string, date: string, time: string) => !dayOff(slug, date) && hash(`${slug}|${date}|${time}`) % 5 < 2;

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const longDateIn = (locale: string) => new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" });

function done(step: Step, st: State) {
  if (step === "service") return !!st.service;
  if (step === "specialist") return !!st.specialist;
  if (step === "time") return !!(st.date && st.time && st.assigned);
  if (step === "location") return !!st.location;
  return false;
}
const firstOpen = (order: Step[], st: State): Step => order.find((step) => !done(step, st)) ?? "details";

// Native View Transition: the step cards morph into their new places (open step on top).
// Unsupported browser or reduced motion → plain instant update.
function animate(update: () => void) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update();
  document.startViewTransition(() => flushSync(update));
}
const vt = (step: Step) => ({ viewTransitionName: `step-${step}` });

const tile =
  "flex w-full cursor-pointer items-center rounded-2xl border border-ink/15 bg-white text-left transition hover:border-olive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive aria-pressed:border-olive aria-pressed:bg-lime-50 aria-pressed:outline-2 aria-pressed:outline-olive";

/** Reads ?serviciu= / ?specialist= and starts the flow there. */
export function BookingFromParams(data: Data) {
  const params = useSearchParams();
  const service = params.get("serviciu");
  const specialist = params.get("specialist");
  return (
    <BookingFlow
      {...data}
      initialService={data.services.some((s) => s.value === service) ? service : null}
      initialSpecialist={data.people.some((p) => p.slug === specialist) ? specialist : null}
    />
  );
}

export function BookingFlow({
  services,
  people,
  places,
  initialService = null,
  initialSpecialist = null,
}: Data & { initialService?: string | null; initialSpecialist?: string | null }) {
  const order: Step[] = initialSpecialist && !initialService
    ? ["specialist", "service", "time", "location", "details"]
    : ["service", "specialist", "time", "location", "details"];

  const t = useTranslations("Booking");
  const longDate = longDateIn(useLocale());
  const title = (step: Step) => t(`steps.${step}`);
  const start: State = { service: initialService, specialist: initialSpecialist, date: null, time: null, assigned: null, location: null };
  const [s, setS] = useState<State>(start);
  const [open, setOpen] = useState<Step>(() => firstOpen(order, start));
  const [sent, setSent] = useState(false);

  const svc = services.find((o) => o.value === s.service);
  const person = (slug: string | null) => people.find((p) => p.slug === slug);
  const offers = (slug: string, service: string) => services.find((o) => o.value === service)?.team.includes(slug) ?? false;

  const locationOptions = (st: State) => {
    const who = person(st.assigned);
    if (!who) return [];
    const opts = places.filter((p) => who.locations.includes(p.id)).map((p) => ({ v: p.id, label: p.name, sub: p.street }));
    if (services.find((o) => o.value === st.service)?.online) opts.push({ v: "online", label: t("online"), sub: t("onlineSub") });
    return opts;
  };

  function choose(patch: Partial<State>) {
    const n = { ...s, ...patch };
    if ("service" in patch || "specialist" in patch) {
      // A specialist who doesn't offer the service can't stay: the side that wasn't just picked gives way.
      if (n.service && n.specialist && n.specialist !== ANY && !offers(n.specialist, n.service)) {
        if ("service" in patch) n.specialist = ANY;
        else n.service = null;
      }
      if (n.specialist === ANY && !n.service) n.specialist = null;
      Object.assign(n, { time: null, assigned: null, location: null });
    }
    if ("time" in patch) {
      const opts = locationOptions(n);
      n.location = opts.length === 1 ? opts[0].v : null;
    }
    animate(() => {
      setS(n);
      setOpen(firstOpen(order, n));
    });
  }

  // Move focus to the step that just opened, so keyboard and screen-reader users follow along.
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [open]);

  const summary: Record<Step, string | null> = {
    service: svc?.label ?? null,
    specialist:
      s.specialist === ANY
        ? s.assigned
          ? t("anyAssigned", { name: person(s.assigned)?.name ?? "" })
          : t("any")
        : (person(s.specialist)?.name ?? null),
    time: s.date && s.time ? `${longDate.format(fromIso(s.date))} · ${s.time}` : null,
    location: locationOptions(s).find((o) => o.v === s.location)?.label ?? null,
    details: null,
  };

  return (
    <>
      {sent && (
        <ThankYou
          title={t("sentTitle")}
          text={t("sentText")}
          closeLabel={t("again")}
          onClose={() => {
            setSent(false);
            choose({ service: null, specialist: null });
          }}
        >
          <dl className="grid gap-4 rounded-2xl bg-white p-5 text-left shadow-soft sm:grid-cols-2 sm:p-6">
            {order.slice(0, 4).map((step) => (
              <div key={step}>
                <dt className="text-xs font-semibold tracking-wide text-ink-soft uppercase">{title(step)}</dt>
                <dd className="mt-1 font-semibold first-letter:uppercase">{summary[step]}</dd>
              </div>
            ))}
          </dl>
        </ThankYou>
      )}
      <ol
        role="progressbar"
        aria-label={t("progress")}
        aria-valuemin={1}
        aria-valuemax={order.length}
        aria-valuenow={order.indexOf(open) + 1}
        className="mb-4 flex items-center justify-center gap-2"
      >
        {order.map((step) => (
          <li
            key={step}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              step === open ? "w-8 bg-olive" : done(step, s) ? "w-2.5 bg-olive" : "w-2.5 border-2 border-olive/40"
            }`}
          />
        ))}
      </ol>
      <ul className="space-y-3">
        {[open, ...order.filter((x) => x !== open)].map((step) => {
          const n = order.indexOf(step) + 1;
          if (step !== open) {
            const value = summary[step];
            return value ? (
              <li key={step} style={vt(step)} className="flex items-center gap-4 rounded-2xl bg-white px-4 py-3 shadow-soft [view-transition-class:step] sm:px-6">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-lime-100 text-olive">
                  <Check size={16} weight="bold" aria-label={t("stepDone", { n })} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold tracking-wide text-ink-soft uppercase">{title(step)}</span>
                  <span className="block font-semibold text-pretty first-letter:uppercase">{value}</span>
                </span>
                <button
                  type="button"
                  onClick={() => animate(() => setOpen(step))}
                  className="min-h-11 shrink-0 px-2 text-sm font-semibold text-olive underline-offset-4 hover:underline"
                >
                  {t("edit")}<span className="sr-only"> {title(step).toLowerCase()}</span>
                </button>
              </li>
            ) : (
              <li key={step} style={vt(step)} className="flex min-h-16 items-center gap-4 rounded-2xl border border-dashed border-ink/20 px-4 text-ink-soft [view-transition-class:step] sm:px-6">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/20 text-sm tabular-nums">{n}</span>
                <span className="font-semibold">{title(step)}</span>
              </li>
            );
          }

          return (
            <li key={step} style={vt(step)} className="rounded-3xl border-2 border-olive bg-white p-5 [view-transition-class:step] sm:p-8">
              <h2 ref={heading} tabIndex={-1} className="flex items-center gap-4 text-xl font-semibold tracking-tight outline-none">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-olive text-sm text-white tabular-nums">{n}</span>
                {title(step)}
              </h2>
              <div className="mt-6">
                {step === "service" && (
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {services
                      .filter((o) => order[0] === "service" || !s.specialist || s.specialist === ANY || o.team.includes(s.specialist))
                      .map((o) => (
                        <li key={o.value}>
                          <button type="button" aria-pressed={s.service === o.value} onClick={() => choose({ service: o.value })} className={`${tile} min-h-14 px-4 py-3 text-sm font-semibold`}>
                            {o.label}
                          </button>
                        </li>
                      ))}
                  </ul>
                )}

                {step === "specialist" && (
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {svc && (
                      <li className="sm:col-span-2 lg:col-span-3">
                        <button type="button" aria-pressed={s.specialist === ANY} onClick={() => choose({ specialist: ANY })} className={`${tile} min-h-16 gap-4 px-4 py-3`}>
                          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-lime-100 text-olive">
                            <Users size={20} aria-hidden />
                          </span>
                          <span>
                            <span className="block text-sm font-semibold">{t("any")}</span>
                            <span className="mt-0.5 block text-xs text-ink-soft">{t("anySub")}</span>
                          </span>
                        </button>
                      </li>
                    )}
                    {people
                      .filter((p) => order[0] === "specialist" || !svc || svc.team.includes(p.slug))
                      .map((p) => (
                        <li key={p.slug}>
                          <button type="button" aria-pressed={s.specialist === p.slug} onClick={() => choose({ specialist: p.slug })} className={`${tile} h-full gap-3 p-2 pr-3`}>
                            {p.photo ? (
                              <Image src={p.photo} alt="" width={800} height={1000} sizes="56px" className="aspect-[4/5] w-14 shrink-0 rounded-xl object-cover" />
                            ) : (
                              <span className="aspect-[4/5] w-14 shrink-0 rounded-xl bg-lime-100" />
                            )}
                            <span className="min-w-0">
                              <span className="block text-sm leading-snug font-semibold">{p.name}</span>
                              <span className="mt-0.5 block text-xs leading-snug text-ink-soft">{p.role}</span>
                            </span>
                          </button>
                        </li>
                      ))}
                  </ul>
                )}

                {step === "time" && svc && s.specialist && (
                  <TimePicker
                    candidates={s.specialist === ANY ? svc.team : [s.specialist]}
                    showNames={s.specialist === ANY}
                    people={people}
                    date={s.date}
                    time={s.time}
                    onDate={(date) => setS({ ...s, date, time: null, assigned: null, location: null })}
                    onTime={(time, assigned) => choose({ time, assigned })}
                  />
                )}

                {step === "location" && (
                  <ul className="grid gap-2 sm:grid-cols-3">
                    {locationOptions(s).map((o) => (
                      <li key={o.v}>
                        <button type="button" aria-pressed={s.location === o.v} onClick={() => choose({ location: o.v })} className={`${tile} min-h-16 flex-col items-start justify-center px-4 py-3`}>
                          <span className="text-sm font-semibold">{o.label}</span>
                          <span className="mt-0.5 text-xs text-ink-soft">{o.sub}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {step === "details" && (
                  // ponytail: no action yet — the request isn't sent or stored; the Server Action comes with the real booking.
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setSent(true);
                    }}
                    className="space-y-8"
                  >
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label={t("name")} name="name" autoComplete="name" required />
                      <Field label={t("phone")} name="phone" type="tel" autoComplete="tel" required />
                      <Field label={t("email")} name="email" type="email" autoComplete="email" className="sm:col-span-2" />
                      <TextArea label={t("notes")} name="message" className="sm:col-span-2" placeholder={t("notesPlaceholder")} />
                    </div>
                    <div className="flex flex-col gap-6 border-t border-ink/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <Consent />
                      <SubmitButton>{t("submit")}</SubmitButton>
                    </div>
                  </form>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function TimePicker({
  candidates,
  showNames,
  people,
  date,
  time,
  onDate,
  onTime,
}: {
  candidates: string[];
  showNames: boolean;
  people: Person[];
  date: string | null;
  time: string | null;
  onDate: (date: string) => void;
  onTime: (time: string, assigned: string) => void;
}) {
  const tr = useTranslations("Booking");
  const locale = useLocale();
  const longDate = longDateIn(locale);
  const monthName = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  // Only mounted after the visitor picks a specialist, so "today" is always the visitor's today.
  const [today] = useState(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  });
  const last = new Date(today);
  last.setDate(last.getDate() + WINDOW_DAYS);
  const [month, setMonth] = useState(() => (date ? fromIso(date) : new Date(today.getFullYear(), today.getMonth(), 1)));
  const y = month.getFullYear();
  const m = month.getMonth();

  // First free specialist for a slot (list order), or undefined when everyone is busy.
  const who = (d: string, t: string) => candidates.find((c) => isFree(c, d, t));
  const openDay = (d: Date) => {
    const wd = d.getDay();
    return d > today && d <= last && wd !== 0 && wd !== 6 && HOURS.some((t) => who(iso(d), t));
  };

  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // Monday-first grid
  const days = new Date(y, m + 1, 0).getDate();
  const canPrev = y > today.getFullYear() || m > today.getMonth();
  const canNext = new Date(y, m + 1, 1) <= last;
  const name = (slug: string) => people.find((p) => p.slug === slug)?.name;

  return (
    <div className="grid gap-8 md:grid-cols-[1.15fr_1fr] md:gap-10">
      <div>
        <div className="flex items-center justify-between">
          <button type="button" disabled={!canPrev} onClick={() => setMonth(new Date(y, m - 1, 1))} aria-label={tr("prevMonth")} className="grid size-11 place-items-center rounded-full text-olive transition hover:bg-lime-100 disabled:opacity-30 disabled:hover:bg-transparent">
            <CaretLeft size={18} weight="bold" aria-hidden />
          </button>
          <p className="font-semibold first-letter:uppercase" aria-live="polite">
            {monthName.format(month)}
          </p>
          <button type="button" disabled={!canNext} onClick={() => setMonth(new Date(y, m + 1, 1))} aria-label={tr("nextMonth")} className="grid size-11 place-items-center rounded-full text-olive transition hover:bg-lime-100 disabled:opacity-30 disabled:hover:bg-transparent">
            <CaretRight size={18} weight="bold" aria-hidden />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center">
          {(tr.raw("weekdays") as string[]).map((d) => (
            <span key={d} className="py-1 text-xs font-semibold text-ink-soft" aria-hidden>
              {d}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={`b${i}`} />
          ))}
          {Array.from({ length: days }, (_, i) => {
            const d = new Date(y, m, i + 1);
            const key = iso(d);
            const ok = openDay(d);
            const on = key === date;
            return (
              <button
                key={key}
                type="button"
                disabled={!ok}
                aria-pressed={on}
                aria-label={ok ? longDate.format(d) : tr("dayUnavailable", { day: longDate.format(d) })}
                onClick={() => onDate(key)}
                className={`mx-auto grid size-10 place-items-center rounded-full text-sm tabular-nums transition sm:size-11 ${
                  on
                    ? "bg-olive font-semibold text-white"
                    : ok
                      ? "font-semibold hover:bg-lime-100"
                      : "text-ink/30 line-through"
                }`}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        {date ? (
          <>
            <p className="font-semibold first-letter:uppercase">{longDate.format(fromIso(date))}</p>
            <ul className={`mt-4 grid gap-2 ${showNames ? "grid-cols-2" : "grid-cols-3 md:grid-cols-2"}`}>
              {HOURS.map((t) => {
                const free = who(date, t);
                const on = t === time;
                return (
                  <li key={t}>
                    <button
                      type="button"
                      disabled={!free}
                      aria-pressed={on}
                      aria-label={free ? `${t}${showNames ? `, ${name(free)}` : ""}` : tr("slotBusy", { time: t })}
                      onClick={() => free && onTime(t, free)}
                      className={`flex min-h-11 w-full flex-col items-center justify-center px-2 py-2 text-sm font-semibold tabular-nums transition ${
                        showNames ? "rounded-2xl" : "rounded-full"
                      } ${
                        on
                          ? "bg-olive text-white"
                          : free
                            ? "border border-olive/30 hover:border-olive hover:bg-lime-50"
                            : "bg-ink/5 text-ink/30 line-through"
                      }`}
                    >
                      {t}
                      {showNames && (
                        <span className={`mt-0.5 block max-w-full truncate text-xs font-medium ${on ? "text-lime-100" : "text-ink-soft"}`}>
                          {free ? name(free) : tr("busy")}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <p className="grid h-full min-h-32 place-items-center rounded-2xl bg-lime-50 p-6 text-center text-sm text-ink-soft">
            {tr("pickDay")}
          </p>
        )}
        <p className="mt-4 flex gap-5 text-xs text-ink-soft">
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-full border border-olive/40" aria-hidden /> {tr("free")}
          </span>
          <span className="flex items-center gap-2">
            <span className="size-3 rounded-full bg-ink/10" aria-hidden /> {tr("busyLegend")}
          </span>
        </p>
      </div>
    </div>
  );
}
