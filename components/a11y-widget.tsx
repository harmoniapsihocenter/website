"use client";

import { useTranslations } from "next-intl";
import { useRef, useState, type ComponentType, type ReactNode } from "react";
import {
  CircleHalf,
  Eye,
  HandPointing,
  Palette,
  PersonArmsSpread,
  TextAa,
  X,
  type IconProps,
} from "@phosphor-icons/react";
import { A11Y_KEY, a11yDefaults, applyA11y, type A11ySettings } from "@/lib/a11y";

// Accessibility widget (marketing-site-dod A11Y-01..03, 05): bottom-right trigger stacked above the back-to-top button,
// right-docked native modal <dialog> (focus trap, Escape, focus return come from the platform).
// Saved settings are applied before paint by the inline script in app/layout.tsx; state here only drives the panel.

type Icon = ComponentType<IconProps>;

function read(): A11ySettings {
  try {
    return { ...a11yDefaults, ...JSON.parse(localStorage.getItem(A11Y_KEY) ?? "{}") };
  } catch {
    return a11yDefaults;
  }
}

const tabs = [
  { id: "vision", icon: Eye },
  { id: "motor", icon: HandPointing },
  { id: "reading", icon: TextAa },
] as const;

function Label({ icon: I, children }: { icon?: Icon; children: ReactNode }) {
  return (
    <span className="mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
      {I && <I size={18} aria-hidden />}
      {children}
    </span>
  );
}

function Segmented<T extends string>({
  icon,
  label,
  options,
  value,
  onChange,
}: {
  icon?: Icon;
  label: string;
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <fieldset>
      <legend className="contents">
        <Label icon={icon}>{label}</Label>
      </legend>
      <div className="flex gap-2">
        {options.map(([v, text]) => (
          <button
            key={v}
            type="button"
            aria-pressed={value === v}
            onClick={() => onChange(v)}
            className="min-h-11 flex-1 rounded-full border-2 px-3 text-sm font-medium transition-colors aria-pressed:border-olive aria-pressed:bg-lime-100 aria-pressed:text-olive-900 not-aria-pressed:border-lime-200 not-aria-pressed:text-ink-soft not-aria-pressed:hover:border-olive/50"
          >
            {text}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function Slider({
  icon,
  label,
  hints,
  value,
  onChange,
  ...range
}: {
  icon?: Icon;
  label: string;
  hints?: string[];
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
}) {
  return (
    <label className="block">
      <Label icon={icon}>{label}</Label>
      <input
        type="range"
        {...range}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer accent-olive"
      />
      {hints && (
        <span className="mt-1 flex justify-between text-xs text-ink-soft">
          {hints.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </span>
      )}
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4 rounded-2xl bg-lime-50 px-4 py-3 transition-colors hover:bg-lime-100">
      <span className="text-sm font-medium text-ink">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5 shrink-0 cursor-pointer accent-olive"
      />
    </label>
  );
}

export function A11yWidget() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [s, setS] = useState(a11yDefaults);
  const t = useTranslations("A11y");
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("vision");

  function save(next: A11ySettings) {
    setS(next);
    applyA11y(next);
    try {
      localStorage.setItem(A11Y_KEY, JSON.stringify(next));
    } catch {}
    // components/motion.tsx reverts its GSAP tweens on this; re-enabling takes effect on the next page.
    if (next.disableAnimations && !s.disableAnimations) window.dispatchEvent(new Event("a11y-no-motion"));
  }
  const set =
    <K extends keyof A11ySettings>(k: K) =>
    (v: A11ySettings[K]) =>
      save({ ...s, [k]: v });

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setS(read());
          dialog.current?.showModal();
        }}
        aria-haspopup="dialog"
        aria-label={t("open")}
        title={t("open")}
        className="fab fab-up"
      >
        <PersonArmsSpread size={24} weight="bold" aria-hidden />
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="a11y-title"
        // Click on the backdrop (the dialog box itself, outside the panel) closes it.
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="a11y-panel fixed inset-y-0 right-0 left-auto m-4 h-auto max-h-none w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-3xl bg-paper p-0 text-ink shadow-soft backdrop:bg-ink/40"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-4 bg-olive px-6 py-5 text-white">
            <div>
              <h2 id="a11y-title" className="text-2xl">
                {t("title")}
              </h2>
              <p className="mt-1 text-sm text-white/80">{t("subtitle")}</p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              aria-label={t("close")}
              className="grid size-11 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
            >
              <X size={22} weight="bold" aria-hidden />
            </button>
          </div>

          <div role="tablist" aria-label={t("categories")} className="flex border-b border-lime-200 bg-lime-50">
            {tabs.map(({ id, icon: I }) => (
              <button
                key={id}
                id={`a11y-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls="a11y-tabpanel"
                onClick={() => setTab(id)}
                className="flex min-h-12 flex-1 items-center justify-center gap-2 border-b-2 px-2 text-sm font-medium transition-colors aria-selected:border-olive aria-selected:bg-paper aria-selected:text-olive-900 not-aria-selected:border-transparent not-aria-selected:text-ink-soft not-aria-selected:hover:text-ink"
              >
                <I size={18} aria-hidden />
                {t(`tab.${id}`)}
              </button>
            ))}
          </div>

          <div
            id="a11y-tabpanel"
            role="tabpanel"
            aria-labelledby={`a11y-tab-${tab}`}
            className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-6"
          >
            {tab === "vision" && (
              <>
                <Segmented
                  icon={CircleHalf}
                  label={t("contrast")}
                  options={[
                    ["default", t("normal")],
                    ["high", t("high")],
                    ["higher", t("max")],
                  ]}
                  value={s.contrast}
                  onChange={set("contrast")}
                />
                <Slider
                  icon={Palette}
                  label={t("saturation", { v: s.saturation })}
                  min={0}
                  max={200}
                  step={10}
                  value={s.saturation}
                  onChange={set("saturation")}
                />
                <div className="space-y-3">
                  <Toggle label={t("invert")} checked={s.invertColors} onChange={set("invertColors")} />
                  <Toggle label={t("grayscale")} checked={s.grayscale} onChange={set("grayscale")} />
                  <Toggle label={t("hideImages")} checked={s.hideImages} onChange={set("hideImages")} />
                </div>
              </>
            )}

            {tab === "motor" && (
              <>
                <Segmented
                  label={t("cursor")}
                  options={[
                    ["default", t("normal")],
                    ["large", t("large")],
                    ["extra-large", t("extraLarge")],
                  ]}
                  value={s.cursorSize}
                  onChange={set("cursorSize")}
                />
                <div className="space-y-3">
                  <Toggle label={t("highlightLinks")} checked={s.highlightLinks} onChange={set("highlightLinks")} />
                  <Toggle label={t("stopAnimations")} checked={s.disableAnimations} onChange={set("disableAnimations")} />
                </div>
              </>
            )}

            {tab === "reading" && (
              <>
                <Slider
                  icon={TextAa}
                  label={t("fontSize", { v: s.fontSize })}
                  min={90}
                  max={150}
                  step={5}
                  value={s.fontSize}
                  onChange={set("fontSize")}
                  hints={["90%", "100%", "150%"]}
                />
                <Slider
                  label={t("lineHeight", { v: s.lineHeight })}
                  min={100}
                  max={180}
                  step={10}
                  value={s.lineHeight}
                  onChange={set("lineHeight")}
                  hints={[t("normal"), t("airy"), t("wide")]}
                />
                <Slider
                  label={t("letterSpacing", { v: s.letterSpacing })}
                  min={0}
                  max={5}
                  step={0.5}
                  value={s.letterSpacing}
                  onChange={set("letterSpacing")}
                  hints={[t("normal"), t("broad"), t("extraBroad")]}
                />
                <label className="block">
                  <Label>{t("font")}</Label>
                  <select
                    value={s.fontFamily}
                    onChange={(e) => set("fontFamily")(e.target.value as A11ySettings["fontFamily"])}
                    className="min-h-11 w-full rounded-full border-2 border-lime-200 bg-white px-4 text-sm text-ink focus:border-olive focus:outline-none"
                  >
                    <option value="default">{t("fontDefault")}</option>
                    <option value="dyslexia">{t("fontDyslexia")}</option>
                    <option value="arial">Arial</option>
                    <option value="verdana">Verdana</option>
                  </select>
                </label>
                <div className="space-y-3">
                  <Toggle label={t("highlightHeadings")} checked={s.highlightHeadings} onChange={set("highlightHeadings")} />
                  <Toggle label={t("textSpacing")} checked={s.textSpacing} onChange={set("textSpacing")} />
                </div>
              </>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-lime-200 bg-lime-50 px-6 py-4">
            <button
              type="button"
              onClick={() => save(a11yDefaults)}
              className="min-h-11 px-2 text-sm font-medium text-ink-soft underline-offset-4 hover:text-ink hover:underline"
            >
              {t("reset")}
            </button>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="min-h-11 rounded-full bg-olive px-6 text-sm font-semibold text-white transition-colors hover:bg-olive-700"
            >
              {t("done")}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
