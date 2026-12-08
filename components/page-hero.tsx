import type { Href } from "./ui";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ViewTransition } from "react";
import { CaretRight } from "@phosphor-icons/react/ssr";

/** Hero photo size props: also used to warm the same file before a morph into this hero (see servicii/page.tsx). */
export const HERO_IMAGE = { width: 1272, height: 848, sizes: "(min-width: 1280px) 1216px, 100vw" };

type Crumb ={ href: Exclude<Href, `#${string}`>; label: string };

/** Inner-page opener: breadcrumbs, ruled title block, optional full-width photo (the page's LCP, so preloaded). */
export async function PageHero({
  title,
  lede,
  crumbs = [],
  image,
  imageAlt = "",
  imageTransition,
  children,
}: {
  title: string;
  lede?: string;
  crumbs?: Crumb[];
  image?: string;
  imageAlt?: string;
  /** View-transition name shared with a thumbnail on the previous page (e.g. `service-<slug>`), so it morphs in. */
  imageTransition?: string;
  children?: React.ReactNode;
}) {
  const t = await getTranslations("Common");
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8 pb-14 sm:px-6 lg:px-8 lg:pt-12 lg:pb-20">
      <nav aria-label={t("breadcrumb")}>
        <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-soft">
          {[{ href: "/" as Crumb["href"], label: t("home") }, ...crumbs].map((c) => (
            <li key={c.label} className="flex items-center gap-1.5">
              <Link href={c.href} className="hover:text-olive">
                {c.label}
              </Link>
              <CaretRight size={10} weight="bold" aria-hidden />
            </li>
          ))}
          <li aria-current="page" className="text-ink">
            {title}
          </li>
        </ol>
      </nav>

      <div className="mt-6 grid gap-6 border-t border-ink/15 pt-8 lg:grid-cols-12 lg:gap-16 lg:pt-10">
        <h1 className="text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:col-span-7 lg:text-6xl">
          {title}
        </h1>
        {(lede || children) && (
          <div className="lg:col-span-5 lg:pt-2">
            {lede && <p className="text-base leading-relaxed text-ink-soft sm:text-lg">{lede}</p>}
            {children && <div className="mt-6 flex flex-col gap-3 sm:flex-row">{children}</div>}
          </div>
        )}
      </div>

      {image && (
        <ViewTransition name={imageTransition} share={imageTransition ? "morph" : undefined} default="none">
          <div className="mt-10 overflow-hidden rounded-3xl lg:mt-14">
            <Image
              src={image}
              alt={imageAlt}
              {...HERO_IMAGE}
              preload
              className="aspect-[4/3] w-full object-cover sm:aspect-[16/9] lg:aspect-[21/9]"
            />
          </div>
        </ViewTransition>
      )}
    </section>
  );
}
