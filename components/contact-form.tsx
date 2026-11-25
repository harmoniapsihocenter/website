"use client";

import { startTransition, useActionState, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Consent, Field, SubmitButton, TextArea } from "@/components/form";
import { ThankYou } from "@/components/thank-you";
import { submitContact } from "@/app/[locale]/contact/actions";
import type { ContactField, ContactState } from "@/lib/booking";

export function ContactForm() {
  const t = useTranslations("Contact.form");
  const tf = useTranslations("Forms");
  const locale = useLocale();
  const formRef = useRef<HTMLFormElement>(null);
  // Set synchronously on submit: `pending` only flips on the next render, too late for a fast double tap.
  const sending = useRef(false);
  const [dismissed, setDismissed] = useState<ContactState | null>(null);
  const [state, formAction, pending] = useActionState(async (prev: ContactState, form: FormData) => {
    const r = await submitContact(prev, form)
      .catch((): ContactState => ({ status: "failed" }))
      .finally(() => {
        sending.current = false;
      });
    if (r.status === "ok") formRef.current?.reset();
    return r;
  }, { status: "idle" });
  const sent = state.status === "ok" && dismissed !== state;
  const err = (f: ContactField) => (state.status === "error" && state.errors[f] ? tf(`errors.${state.errors[f]}`) : undefined);

  return (
    <>
      {/* onSubmit instead of `action`: React resets an action form afterwards, which would wipe the fields on a validation error. */}
      <form
        ref={formRef}
        data-reveal
        onSubmit={(e) => {
          e.preventDefault();
          if (sending.current) return;
          sending.current = true;
          const data = new FormData(e.currentTarget);
          startTransition(() => formAction(data));
        }}
        className="grid gap-5 rounded-3xl bg-white p-6 shadow-soft sm:grid-cols-2 sm:p-10 lg:col-span-8"
      >
        <input type="hidden" name="locale" value={locale} />
        {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
        <div aria-hidden className="sr-only">
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <Field label={t("name")} name="name" autoComplete="name" required error={err("name")} />
        <Field label={t("phone")} name="phone" type="tel" autoComplete="tel" required error={err("phone")} />
        <Field label={t("email")} name="email" type="email" autoComplete="email" className="sm:col-span-2" required error={err("email")} />
        <Field label={t("subject")} name="subject" className="sm:col-span-2" maxLength={200} error={err("subject")} />
        <TextArea label={t("message")} name="message" className="sm:col-span-2" required maxLength={2000} error={err("message")} />
        {state.status === "failed" && (
          <p role="alert" className="rounded-2xl bg-lime-50 px-4 py-3 text-sm font-medium sm:col-span-2">
            {tf("errors.server")}
          </p>
        )}
        <div className="flex flex-col gap-6 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
          <Consent />
          <SubmitButton pending={pending}>{t("submit")}</SubmitButton>
        </div>
      </form>
      {sent && (
        <ThankYou
          title={t("sentTitle")}
          text={t("sentText")}
          closeLabel={t("close")}
          onClose={() => setDismissed(state)}
        />
      )}
    </>
  );
}
