"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Check, Users } from "@phosphor-icons/react";
import { Consent, Field, SubmitButton, TextArea } from "@/components/form";
import { ThankYou } from "@/components/thank-you";
import { submitBooking } from "@/app/[locale]/programare/actions";
import {
  ANY,
  candidates,
  autoLanguage,
  exclude,
  LANGS,
  languagesFor,
  locationOptions,
  PAYMENTS,
  type BookingField,
  type BookingState,
  type FlowData,
  type Lang,
  type Payment,
  type Urgency,
} from "@/lib/booking";

type Step = "service" | "payment" | "language" | "specialist" | "location" | "urgency" | "details";
type Choice = Exclude<Step, "details">;
type State = { service: string | null; payment: Payment | null; language: Lang | null; specialist: string | null; location: string | null; urgency: Urgency | null };
const EMPTY: State = { service: null, payment: null, language: null, specialist: null, location: null, urgency: null };
const URGENCIES: Urgency[] = ["urgent", "flexible"];
const CHOICES: Choice[] = ["service", "payment", "language", "specialist", "location", "urgency"];

// Native View Transition: the step cards morph into their new places (open step on top).
// Unsupported browser or reduced motion → plain instant update.
function animate(update: () => void) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return update();
  document.startViewTransition(() => flushSync(update));
}
const vt = (step: Step) => ({ viewTransitionName: `step-${step}` });

const tile =
  "flex w-full cursor-pointer items-center rounded-2xl border border-ink/15 bg-white text-left transition hover:border-olive focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink/15 aria-pressed:border-olive aria-pressed:bg-lime-50 aria-pressed:outline-2 aria-pressed:outline-olive";

/** Reads ?serviciu= / ?specialist= and starts the flow there. */
export function BookingFromParams(data: FlowData) {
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
  initialService = null,
  initialSpecialist = null,
  ...data
}: FlowData & { initialService?: string | null; initialSpecialist?: string | null }) {
  const specialistFirst = !!initialSpecialist && !initialService;
  const order: Step[] = specialistFirst
    ? ["specialist", "service", "payment", "language", "location", "urgency", "details"]
    : ["service", "payment", "language", "specialist", "location", "urgency", "details"];

  const t = useTranslations("Booking");
  const tf = useTranslations("Forms");
  const pageLocale = useLocale() as Lang;
  const title = (step: Step) => t(`steps.${step}`);
  // Options the server rejected (changed in the admin after the page loaded) are hidden from then on.
  const [blocked, setBlocked] = useState<string[]>([]);
  const flow = exclude(data, blocked);
  const person = (slug: string | null) => flow.people.find((p) => p.slug === slug);

  const locOpts = (st: State, f = flow) =>
    st.service && st.language && st.specialist ? locationOptions(f, st.service, st.language, st.specialist, st.payment) : null;
  // The CAS / private step exists only for services marked CAS in the admin.
  const casService = (st: State, f = flow) => !!f.services.find((o) => o.value === st.service)?.cas;

  // Keeps the choices consistent after any change: drops what no longer fits, preselects the obvious.
  function settle(n: State, picked: Partial<State>, f = flow): State {
    const svc = f.services.find((o) => o.value === n.service);
    if (svc && n.specialist && n.specialist !== ANY && !svc.team.includes(n.specialist)) {
      // The side that wasn't just picked gives way.
      if ("specialist" in picked) n.service = null;
      else n.specialist = null;
    }
    if (!casService(n, f)) n.payment = null;
    if (n.service) {
      const langs = languagesFor(f, n.service, n.specialist);
      if (!n.language || !langs.includes(n.language)) n.language = autoLanguage(langs);
    }
    if (n.service && n.language && n.specialist) {
      const pool = candidates(f, n.service, n.language);
      if (n.specialist === ANY ? !pool.length : !pool.some((p) => p.slug === n.specialist)) n.specialist = null;
    }
    if (n.specialist === ANY && !n.service) n.specialist = null;
    const opts = locOpts(n, f);
    if (!opts || !opts.some((o) => o.value === n.location)) n.location = opts?.length === 1 ? opts[0].value : null;
    return n;
  }

  const done = (step: Step, st: State) => {
    if (step === "details") return false;
    if (step === "payment") return !!st.payment || !casService(st);
    if (step === "location") return !!st.location || locOpts(st)?.length === 0;
    return !!st[step];
  };
  const firstOpen = (st: State): Step => order.find((step) => !done(step, st)) ?? "details";

  const [s, setS] = useState<State>(() => settle({ ...EMPTY, service: initialService, specialist: initialSpecialist }, {}));
  const [open, setOpen] = useState<Step>(() => firstOpen(s));
  const [stale, setStale] = useState<Step | null>(null);
  const [dismissed, setDismissed] = useState<BookingState | null>(null);
  // Contact details survive a rejected submit (the details step unmounts while another step is reopened).
  const [draft, setDraft] = useState({ name: "", phone: "", email: "", notes: "" });

  function choose(patch: Partial<State>) {
    const n = settle({ ...s, ...patch }, patch);
    animate(() => {
      setS(n);
      setStale(null);
      setOpen(firstOpen(n));
    });
  }

  // Set synchronously on submit: `pending` only flips on the next render, too late for a fast double tap.
  const sending = useRef(false);
  const [state, formAction, pending] = useActionState(async (prev: BookingState, form: FormData) => {
    const r = await submitBooking(prev, form)
      .catch((): BookingState => ({ status: "failed" })) // offline / server unreachable
      .finally(() => {
        sending.current = false;
      });
    // A choice the server no longer accepts (changed in the admin meanwhile): reopen that step.
    if (r.status === "error") {
      const text = (k: string) => String(form.get(k) ?? "");
      setDraft({ name: text("name"), phone: text("phone"), email: text("email"), notes: text("notes") });
      const bad = CHOICES.find((c) => (r.errors as Partial<Record<BookingField, string>>)[c]);
      if (bad) {
        const next = [...blocked, text(bad)];
        setBlocked(next);
        const n = settle({ ...s, [bad]: null }, {}, exclude(data, next));
        setS(n);
        setStale(bad);
        setOpen(bad);
      }
    }
    return r;
  }, { status: "idle" });
  const sent = state.status === "ok" && dismissed !== state;
  const fieldError = (f: BookingField) => (state.status === "error" && state.errors[f] ? tf(`errors.${state.errors[f]}`) : undefined);

  // Move focus to the step that just opened, so keyboard and screen-reader users follow along.
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus();
    moved.current = true;
  }, [open]);

  const opts = locOpts(s);
  const steps = order.filter((step) => (step !== "location" || opts?.length !== 0) && (step !== "payment" || casService(s)));
  const summary: Record<Step, string | null> = {
    service: flow.services.find((o) => o.value === s.service)?.label ?? null,
    payment: s.payment ? t(`payment.${s.payment}`) : null,
    language: s.language ? t(`languages.${s.language}`) : null,
    specialist: s.specialist === ANY ? t("any") : (person(s.specialist)?.name ?? null),
    location: s.location === "online" ? t("online") : (opts?.find((o) => o.value === s.location)?.label ?? null),
    urgency: s.urgency ? t(`urgency.${s.urgency}`) : null,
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
            setDismissed(state);
            choose(EMPTY);
          }}
        >
          <dl className="grid gap-4 rounded-2xl bg-white p-5 text-left shadow-soft sm:grid-cols-2 sm:p-6">
            {steps
              .filter((step) => step !== "details")
              .map((step) => (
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
        aria-valuemax={steps.length}
        aria-valuenow={steps.indexOf(open) + 1}
        className="mb-4 flex items-center justify-center gap-2"
      >
        {steps.map((step) => (
          <li
            key={step}
            className={`h-2.5 rounded-full transition-all duration-300 ${
              step === open ? "w-8 bg-olive" : done(step, s) ? "w-2.5 bg-olive" : "w-2.5 border-2 border-olive/40"
            }`}
          />
        ))}
      </ol>
      <ul className="space-y-3">
        {[open, ...steps.filter((x) => x !== open)].map((step) => {
          const n = steps.indexOf(step) + 1;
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
              {stale === step && (
                <p role="alert" className="mt-4 rounded-2xl bg-lime-50 px-4 py-3 text-sm font-medium">
                  {t("errors.stale")}
                </p>
              )}
              <div className="mt-6">
                {step === "service" && (
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {flow.services
                      .filter((o) => !specialistFirst || !s.specialist || o.team.includes(s.specialist))
                      .map((o) => (
                        <li key={o.value}>
                          <button type="button" aria-pressed={s.service === o.value} onClick={() => choose({ service: o.value })} className={`${tile} min-h-14 px-4 py-3 text-sm font-semibold`}>
                            {o.label}
                          </button>
                        </li>
                      ))}
                  </ul>
                )}

                {step === "payment" && (
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {PAYMENTS.map((p) => (
                      <li key={p}>
                        <button type="button" aria-pressed={s.payment === p} onClick={() => choose({ payment: p })} className={`${tile} min-h-20 flex-col items-start justify-center px-5 py-4`}>
                          <span className="font-semibold">{t(`payment.${p}`)}</span>
                          <span className="mt-1 text-sm text-ink-soft">{t(`payment.${p}Sub`)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {step === "language" && (
                  // Only languages the service's specialists offer; the site's language goes first, marked, never preselected.
                  <ul className="grid gap-2 sm:grid-cols-3">
                    {(s.service ? languagesFor(flow, s.service, s.specialist) : LANGS)
                      .toSorted((a, b) => Number(b === pageLocale) - Number(a === pageLocale))
                      .map((l) => (
                        <li key={l}>
                          <button
                            type="button"
                            aria-pressed={s.language === l}
                            onClick={() => choose({ language: l })}
                            className={`${tile} min-h-14 flex-col items-start justify-center px-4 py-3 ${l === pageLocale ? "border-olive/60" : ""}`}
                          >
                            <span lang={l} className="text-sm font-semibold">
                              {t(`languages.${l}`)}
                            </span>
                            {l === pageLocale && <span className="mt-0.5 text-xs text-olive-700">{t("pageLanguage")}</span>}
                          </button>
                        </li>
                      ))}
                  </ul>
                )}

                {step === "specialist" && (
                  <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {s.service && (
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
                    {(s.service ? candidates(flow, s.service, s.language) : flow.people).map((p) => (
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

                {step === "location" && (
                  <ul className="grid gap-2 sm:grid-cols-3">
                    {(opts ?? []).map((o) => (
                      <li key={o.value}>
                        <button type="button" aria-pressed={s.location === o.value} onClick={() => choose({ location: o.value })} className={`${tile} min-h-16 flex-col items-start justify-center px-4 py-3`}>
                          <span className="text-sm font-semibold">{o.value === "online" ? t("online") : o.label}</span>
                          <span className="mt-0.5 text-xs text-ink-soft">{o.value === "online" ? t("onlineSub") : o.sub}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {step === "urgency" && (
                  <ul className="grid gap-2 sm:grid-cols-2">
                    {URGENCIES.map((u) => (
                      <li key={u}>
                        <button type="button" aria-pressed={s.urgency === u} onClick={() => choose({ urgency: u })} className={`${tile} min-h-20 flex-col items-start justify-center px-5 py-4`}>
                          <span className="font-semibold">{t(`urgency.${u}`)}</span>
                          <span className="mt-1 text-sm text-ink-soft">{t(`urgency.${u}Sub`)}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {step === "details" && (
                  // onSubmit instead of `action`: React resets an action form afterwards, which would wipe the fields on a validation error.
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (sending.current) return;
                      sending.current = true;
                      const data = new FormData(e.currentTarget);
                      startTransition(() => formAction(data));
                    }}
                    className="space-y-8"
                  >
                    {CHOICES.map((c) => (
                      <input key={c} type="hidden" name={c} value={s[c] ?? ""} />
                    ))}
                    <input type="hidden" name="locale" value={pageLocale} />
                    {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
                    <div aria-hidden className="sr-only">
                      <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field label={t("name")} name="name" autoComplete="name" required defaultValue={draft.name} error={fieldError("name")} />
                      <Field label={t("phone")} name="phone" type="tel" autoComplete="tel" required defaultValue={draft.phone} error={fieldError("phone")} />
                      <Field label={t("email")} name="email" type="email" autoComplete="email" required className="sm:col-span-2" defaultValue={draft.email} error={fieldError("email")} />
                      <TextArea label={t("notes")} name="notes" className="sm:col-span-2" placeholder={t("notesPlaceholder")} maxLength={2000} defaultValue={draft.notes} error={fieldError("notes")} />
                    </div>
                    {state.status === "failed" && (
                      <p role="alert" className="rounded-2xl bg-lime-50 px-4 py-3 text-sm font-medium">
                        {tf("errors.server")}
                      </p>
                    )}
                    <div className="flex flex-col gap-6 border-t border-ink/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <Consent />
                      <SubmitButton pending={pending}>{t("submit")}</SubmitButton>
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
