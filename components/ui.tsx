import { Link } from "@/i18n/navigation";
import { ArrowRight } from "@phosphor-icons/react/ssr";

/** Localized route ("/servicii", { pathname: "/servicii/[slug]", params }, { pathname, query }) or an on-page "#anchor". */
export type Href = React.ComponentProps<typeof Link>["href"] | `#${string}`;

const base =
  "group inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition duration-300 ease-soft active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2";

const sizes = {
  md: "px-6 py-3 text-sm",
  lg: "min-h-14 gap-3 px-8 py-4 text-[0.9375rem]",
};

const variants = {
  primary: "bg-olive-700 text-white hover:bg-olive-900 focus-visible:outline-olive",
  secondary: "border border-olive/30 bg-white/70 text-olive-900 hover:border-olive hover:bg-white focus-visible:outline-olive",
  light: "bg-white text-olive-900 hover:bg-lime-100 focus-visible:outline-white",
  outline: "border border-white/40 text-white hover:border-white hover:bg-white/10 focus-visible:outline-white",
  lime: "bg-lime text-olive-900 hover:bg-lime-200 focus-visible:outline-lime",
};

export function ButtonLink({
  href,
  children,
  variant = "primary",
  size = "md",
  icon,
  arrow = true,
}: {
  href: Href;
  children: React.ReactNode;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  /** Leading icon (decorative). */
  icon?: React.ReactNode;
  arrow?: boolean;
}) {
  const className = `${base} ${sizes[size]} ${variants[variant]}`;
  const body = (
    <>
      {icon}
      {children}
      {arrow && (
        <ArrowRight size={16} weight="bold" aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5" />
      )}
    </>
  );
  return typeof href === "string" && href.startsWith("#") ? (
    <a href={href} className={className}>
      {body}
    </a>
  ) : (
    <Link href={href as Exclude<Href, `#${string}`>} className={className}>
      {body}
    </Link>
  );
}

export function TextLink({ href, children }: { href: Exclude<Href, `#${string}`>; children: React.ReactNode }) {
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
export function Eyebrow({
  children,
  center = false,
  light = false,
}: {
  children: React.ReactNode;
  center?: boolean;
  /** On dark (olive-900) bands. */
  light?: boolean;
}) {
  const rule = `h-px w-6 ${light ? "bg-lime/50" : "bg-olive/50"}`;
  return (
    <p
      className={`flex items-center gap-3 text-xs font-semibold tracking-[0.18em] uppercase ${light ? "text-lime" : "text-olive"} ${center ? "justify-center" : ""}`}
    >
      <span aria-hidden className={rule} />
      {children}
      {center && <span aria-hidden className={rule} />}
    </p>
  );
}
