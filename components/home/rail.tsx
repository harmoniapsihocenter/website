"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";

// Native scroll-snap row; buttons only nudge the scroll position for mouse users.
export function Rail({
  label,
  prev,
  next,
  footer,
  children,
}: {
  label: string;
  prev: string;
  next: string;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const nudge = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  const btn =
    "grid size-11 place-items-center rounded-full border border-olive/25 text-olive-900 transition hover:border-olive hover:bg-olive hover:text-white";

  return (
    <div>
      <ul
        ref={ref}
        aria-label={label}
        data-reveal
        className="mt-10 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pt-2 pb-10 [scrollbar-width:none] sm:scroll-px-6 sm:px-6 lg:scroll-px-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]"
      >
        {children}
      </ul>
      <div className="mx-auto mt-2 flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {footer}
        <div className="hidden gap-2 sm:flex">
          <button type="button" onClick={() => nudge(-1)} aria-label={prev} className={btn}>
            <ArrowLeft size={18} aria-hidden />
          </button>
          <button type="button" onClick={() => nudge(1)} aria-label={next} className={btn}>
            <ArrowRight size={18} aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
