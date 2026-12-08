"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useEffect } from "react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * One client island per page drives all motion via data attributes, so sections stay Server Components.
 * Rendered by each page (not the layout) so it re-runs on client navigation.
 * Text is never hidden before JS runs (SEO + LCP); reduced-motion users get no movement at all.
 *  (home hero motion is pure CSS in globals.css: data-hero-bg)
 *  - data-reveal: fade-up as content enters the viewport (reading order)
 *  - data-cas-line: CAS step connector draws with scroll (sequence of the 3 steps)
 *  - data-count: small numbers count up once
 *  - data-parallax: images drift inside their frame (depth)
 */
export function PageMotion() {
  // data-preload-srcset/-sizes on a link: on first intent (hover, focus, touch) fetch + decode that image, so the next page's
  // hero is ready when its view-transition morph takes the snapshot. Not motion-gated: it only warms the cache.
  useEffect(() => {
    const done = new Set<string>();
    const warm = (e: Event) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-preload-srcset]");
      const srcset = el?.dataset.preloadSrcset;
      if (!srcset || done.has(srcset)) return;
      done.add(srcset);
      const img = new Image();
      img.sizes = el.dataset.preloadSizes ?? "";
      img.srcset = srcset;
      img.decode().catch(() => {});
    };
    const opts = { passive: true, capture: true };
    for (const t of ["pointerover", "focusin", "touchstart"]) document.addEventListener(t, warm, opts);
    return () => {
      for (const t of ["pointerover", "focusin", "touchstart"]) document.removeEventListener(t, warm, opts);
    };
  }, []);

  useGSAP(() => {
    // Accessibility widget "Oprește animațiile" (components/a11y-widget.tsx): skip, or revert live when switched on.
    if (document.documentElement.classList.contains("a11y-no-motion")) return;
    const mm = gsap.matchMedia();
    const stop = () => mm.revert();
    window.addEventListener("a11y-no-motion", stop);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ease = "power3.out";

      const reveal = gsap.utils.toArray<HTMLElement>("[data-reveal]");
      gsap.set(reveal, { autoAlpha: 0, y: 32 });
      ScrollTrigger.batch(reveal, {
        start: "top 88%",
        once: true,
        batchMax: 4, // fast scrolls / anchor jumps don't queue a long stagger
        onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, ease, stagger: 0.08, overwrite: true }),
      });

      gsap.utils.toArray<HTMLElement>("[data-cas-line]").forEach((line) => {
        gsap.from(line, {
          [line.dataset.casLine === "y" ? "scaleY" : "scaleX"]: 0,
          ease: "none",
          scrollTrigger: { trigger: line.parentElement, start: "top 80%", end: "bottom 55%", scrub: 0.6 },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const n = { v: 0 };
        gsap.to(n, {
          v: Number(el.dataset.count),
          duration: 1.4,
          ease: "power2.out",
          snap: { v: 1 },
          onUpdate: () => void (el.textContent = String(n.v)),
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((img) => {
        gsap.fromTo(
          img,
          { yPercent: -6 },
          { yPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, scrub: true } },
        );
      });
    });
    return () => window.removeEventListener("a11y-no-motion", stop);
  });

  return null;
}
