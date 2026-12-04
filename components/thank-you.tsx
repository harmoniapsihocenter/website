"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui";

/**
 * Full-screen thank-you after a form submit (contact, programare). Native modal <dialog>: top layer over the
 * header, focus trapped, Esc closes. Motion is CSS-only (`.ty-*` in globals.css), off under reduced motion.
 */
export function ThankYou({
  title,
  text,
  closeLabel,
  onClose,
  children,
}: {
  title: string;
  text: string;
  closeLabel: string;
  onClose: () => void;
  children?: React.ReactNode;
}) {
  const t = useTranslations("Forms");
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      aria-labelledby="ty-title"
      className="ty fixed inset-0 m-0 size-full max-h-none max-w-none overflow-x-hidden overflow-y-auto bg-paper p-0 text-ink backdrop:bg-transparent"
    >
      <div aria-hidden className="ty-glow pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_42%,var(--color-lime-100),transparent)]" />
      <Image
        src="/images/decor/branch-lineart-b.webp"
        alt=""
        width={520}
        height={636}
        className="ty-sway pointer-events-none absolute -top-10 -left-16 w-48 -rotate-12 opacity-40 sm:w-72"
      />
      <Image
        src="/images/decor/branch-lineart-b.webp"
        alt=""
        width={520}
        height={636}
        style={{ "--d": "0.15s" } as React.CSSProperties}
        className="ty-sway pointer-events-none absolute -right-16 -bottom-12 w-56 rotate-[160deg] opacity-40 sm:w-80"
      />

      <div className="relative mx-auto flex min-h-full max-w-xl flex-col items-center justify-center px-4 py-10 text-center sm:py-16">
        <div className="relative grid size-20 shrink-0 place-items-center sm:size-28">
          <span aria-hidden className="ty-ripple absolute inset-0 rounded-full bg-lime" />
          <span aria-hidden className="ty-ripple absolute inset-0 rounded-full bg-lime" style={{ "--d": "0.5s" } as React.CSSProperties} />
          <svg viewBox="0 0 112 112" className="ty-pop relative size-20 sm:size-28" aria-hidden>
            <circle cx="56" cy="56" r="54" className="fill-olive" />
            <circle cx="56" cy="56" r="46" pathLength={1} className="ty-draw fill-none stroke-lime/60 [stroke-width:2]" />
            <path
              d="M36 57.5 50 71l27-29"
              pathLength={1}
              className="ty-draw fill-none stroke-white [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:7]"
              style={{ "--d": "0.45s" } as React.CSSProperties}
            />
          </svg>
        </div>

        <p className="ty-up mt-6 text-xs sm:mt-10 font-semibold tracking-[0.18em] text-olive uppercase" style={{ "--d": "0.55s" } as React.CSSProperties}>
          {t("thanks")}
        </p>
        <h2 id="ty-title" className="ty-up mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-5xl" style={{ "--d": "0.65s" } as React.CSSProperties}>
          {title}
        </h2>
        <p className="ty-up mt-4 max-w-md text-base leading-relaxed text-pretty text-ink-soft sm:text-lg" style={{ "--d": "0.75s" } as React.CSSProperties}>
          {text}
        </p>
        {children && (
          <div className="ty-up mt-6 w-full sm:mt-8" style={{ "--d": "0.85s" } as React.CSSProperties}>
            {children}
          </div>
        )}
        <div className="ty-up mt-8 flex flex-col items-center gap-3 sm:mt-10 sm:flex-row" style={{ "--d": "0.95s" } as React.CSSProperties}>
          <ButtonLink href="/">{t("backHome")}</ButtonLink>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="inline-flex min-h-11 items-center rounded-full border border-olive/30 bg-white/70 px-6 py-3 text-sm font-semibold text-olive-900 transition hover:border-olive hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive"
          >
            {closeLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
