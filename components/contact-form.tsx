"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Consent, Field, SubmitButton, TextArea } from "@/components/form";
import { ThankYou } from "@/components/thank-you";

// ponytail: no action yet — design only; wire a Server Action + email provider when the contact flow is built.
export function ContactForm() {
  const t = useTranslations("Contact.form");
  const [sent, setSent] = useState(false);
  return (
    <>
      <form
        data-reveal
        onSubmit={(e) => {
          e.preventDefault();
          e.currentTarget.reset();
          setSent(true);
        }}
        className="grid gap-5 rounded-3xl bg-white p-6 shadow-soft sm:grid-cols-2 sm:p-10 lg:col-span-8"
      >
        <Field label={t("name")} name="name" autoComplete="name" required />
        <Field label={t("phone")} name="phone" type="tel" autoComplete="tel" required />
        <Field label={t("email")} name="email" type="email" autoComplete="email" className="sm:col-span-2" required />
        <Field label={t("subject")} name="subject" className="sm:col-span-2" />
        <TextArea label={t("message")} name="message" className="sm:col-span-2" required />
        <div className="flex flex-col gap-6 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
          <Consent />
          <SubmitButton>{t("submit")}</SubmitButton>
        </div>
      </form>
      {sent && (
        <ThankYou
          title={t("sentTitle")}
          text={t("sentText")}
          closeLabel={t("close")}
          onClose={() => setSent(false)}
        />
      )}
    </>
  );
}
