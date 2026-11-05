"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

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
 *  - data-bloom: the giant brandmark rises out of a section's top edge as it scrolls in (components/home/mark-backdrop.tsx)
 */
export function PageMotion() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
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

      // Everything below the logo's middle is covered by the section's band,
      // so starting it half its height lower hides it completely; scrolling raises it out of the edge, petals last.
      gsap.utils.toArray<SVGSVGElement>("[data-bloom]").forEach((svg) => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: svg, start: "top bottom", end: "top 35%", scrub: 0.8 },
        });
        svg.querySelectorAll<SVGPathElement>("[data-bloom-from]").forEach((part, i) => {
          const [y, scale] = part.dataset.bloomFrom!.split(",").map(Number);
          // scale pivots on the stem (bottom centre of the viewBox)
          tl.from(part, { y, scale, svgOrigin: "250.75 249.81", ease: "power2.out", duration: 1 }, i * 0.25);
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
  });

  return null;
}
