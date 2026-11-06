// Accessibility widget settings (marketing-site-dod A11Y-01). Shared by the pre-paint script in app/layout.tsx
// and components/a11y-widget.tsx, so saved settings apply before first paint on every page, no flash.

export const A11Y_KEY = "a11y-settings";

export const a11yDefaults = {
  fontSize: 100,
  lineHeight: 100,
  letterSpacing: 0,
  fontFamily: "default" as "default" | "dyslexia" | "arial" | "verdana",
  cursorSize: "default" as "default" | "large" | "extra-large",
  contrast: "default" as "default" | "high" | "higher",
  saturation: 100,
  invertColors: false,
  grayscale: false,
  highlightLinks: false,
  highlightHeadings: false,
  textSpacing: false,
  hideImages: false,
  disableAnimations: false,
};

export type A11ySettings = typeof a11yDefaults;

/** Self-contained on purpose: it is also serialized with toString() into the inline <head> script. */
export function applyA11y(s: A11ySettings) {
  const r = document.documentElement;
  const fonts: Record<string, string> = {
    dyslexia: "OpenDyslexic, 'Comic Sans MS', sans-serif",
    arial: "Arial, Helvetica, sans-serif",
    verdana: "Verdana, Geneva, sans-serif",
  };
  const arrow = (n: number, w: number) =>
    `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${n}' height='${n}' viewBox='0 0 32 32'%3E%3Cpath d='M2 2 L2 28 L12 22 L16 30 L20 28 L16 20 L24 20 Z' fill='black' stroke='white' stroke-width='${w}'/%3E%3C/svg%3E") 2 2, auto`;
  const cursors: Record<string, string> = { large: arrow(32, 2), "extra-large": arrow(48, 1.5) };

  // Root font-size, so every rem (all of Tailwind) scales and layouts reflow instead of zooming.
  r.style.fontSize = s.fontSize === 100 ? "" : `${s.fontSize}%`;
  r.style.setProperty("--a11y-lh", String(s.lineHeight / 100));
  r.style.setProperty("--a11y-ls", `${s.letterSpacing}px`);
  r.style.setProperty("--a11y-font", fonts[s.fontFamily] ?? "");
  r.style.cursor = cursors[s.cursorSize] ?? "";
  // One filter string, so contrast / saturation / grayscale / invert combine instead of overriding each other.
  r.style.filter = [
    s.contrast === "high" && "contrast(1.5)",
    s.contrast === "higher" && "contrast(2)",
    s.saturation !== 100 && `saturate(${s.saturation}%)`,
    s.grayscale && "grayscale(1)",
    s.invertColors && "invert(1) hue-rotate(180deg)",
  ]
    .filter(Boolean)
    .join(" ");

  const flags: Record<string, boolean> = {
    "a11y-lh": s.lineHeight !== 100,
    "a11y-ls": s.letterSpacing !== 0,
    "a11y-font": s.fontFamily !== "default",
    "a11y-invert": s.invertColors,
    "a11y-links": s.highlightLinks,
    "a11y-headings": s.highlightHeadings,
    "a11y-spacing": s.textSpacing,
    "a11y-no-images": s.hideImages,
    "a11y-no-motion": s.disableAnimations,
  };
  for (const c in flags) r.classList.toggle(c, flags[c]);
}

export const a11yInitScript = `try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(A11Y_KEY)}));s&&(${applyA11y.toString()})(Object.assign(${JSON.stringify(a11yDefaults)},s))}catch(e){}`;
