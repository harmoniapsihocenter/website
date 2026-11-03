import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/ssr";

const base =
  "group inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3 text-sm font-semibold transition duration-300 ease-soft active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2";

const variants = {
  primary: "bg-olive-700 text-white hover:bg-olive-900 focus-visible:outline-olive",
  secondary: "border border-olive/30 bg-white/70 text-olive-900 hover:border-olive hover:bg-white focus-visible:outline-olive",
  light: "bg-white text-olive-900 hover:bg-lime-100 focus-visible:outline-white",
  outline: "border border-white/40 text-white hover:border-white hover:bg-white/10 focus-visible:outline-white",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: React.ReactNode;
  variant?: keyof typeof variants;
}) {
  return (
    <Link href={href} className={`${base} ${variants[variant]}`}>
      {children}
      <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5" />
    </Link>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 text-sm font-semibold text-olive underline-offset-4 hover:underline"
    >
      {children}
      <ArrowRight size={14} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/** Small label above a section heading: short rule + tracked caps (page1.png). */
export function Eyebrow({ children, center = false }: { children: React.ReactNode; center?: boolean }) {
  return (
    <p
      className={`flex items-center gap-3 text-xs font-semibold tracking-[0.18em] text-olive uppercase ${center ? "justify-center" : ""}`}
    >
      <span aria-hidden className="h-px w-6 bg-olive/50" />
      {children}
      {center && <span aria-hidden className="h-px w-6 bg-olive/50" />}
    </p>
  );
}
