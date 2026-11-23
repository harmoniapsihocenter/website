import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// Soft (rounded), native form controls. Design only for now: forms have no action until the Server Action is wired.
const control =
  "mt-2 block w-full rounded-xl border border-ink/20 bg-white px-4 py-3 text-base text-ink placeholder:text-ink-soft/70 transition focus:border-olive focus:outline-2 focus:outline-offset-0 focus:outline-olive/30";

type Common = { label: string; name: string; required?: boolean; className?: string };

function Label({ label, required }: { label: string; required?: boolean }) {
  return (
    <span className="text-sm font-semibold">
      {label}
      {required && <span className="text-olive"> *</span>}
    </span>
  );
}

export function Field({ label, name, required, className = "", ...rest }: Common & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <Label label={label} required={required} />
      <input name={name} required={required} className={control} {...rest} />
    </label>
  );
}

export function Select({ label, name, required, className = "", children }: Common & { children: React.ReactNode }) {
  return (
    <label className={`block ${className}`}>
      <Label label={label} required={required} />
      <select name={name} required={required} className={`${control} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 256 256%22><path fill=%22%23221f1f%22 d=%22M213.66 101.66l-80 80a8 8 0 0 1-11.32 0l-80-80a8 8 0 0 1 11.32-11.32L128 164.69l74.34-74.35a8 8 0 0 1 11.32 11.32Z%22/></svg>')] bg-[position:right_1rem_center] bg-no-repeat pr-10`}>
        {children}
      </select>
    </label>
  );
}

export function TextArea({ label, name, required, className = "", ...rest }: Common & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className={`block ${className}`}>
      <Label label={label} required={required} />
      <textarea name={name} required={required} rows={5} className={`${control} resize-y`} {...rest} />
    </label>
  );
}

export function Consent() {
  const t = useTranslations("Forms");
  return (
    <label className="flex items-start gap-3 text-sm text-ink-soft">
      <input type="checkbox" name="consent" required className="mt-0.5 size-5 shrink-0 accent-olive" />
      <span>
        {t.rich("consent", {
          link: (c) => (
            <Link href="/politica-de-confidentialitate" className="font-semibold text-olive underline underline-offset-4">
              {c}
            </Link>
          ),
        })}
      </span>
    </label>
  );
}

export function SubmitButton({ children }: { children: React.ReactNode }) {
  return (
    <button
      type="submit"
      className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-full whitespace-nowrap bg-olive-700 px-8 text-sm font-semibold text-white transition hover:bg-olive-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-olive active:scale-[0.98]"
    >
      {children}
    </button>
  );
}
