import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { notFound } from "next/navigation";
import { CaretRight, MapPin, Translate } from "@phosphor-icons/react/ssr";
import { absUrl, getServices, getSite, getSlugs, getSpecialist, getTeam, type Locale } from "@/lib/content";
import { pageMetadata } from "@/lib/metadata";
import { PersonCard } from "@/components/person-card";
import { ButtonLink } from "@/components/ui";
import { PageMotion } from "@/components/motion";

export async function generateStaticParams() {
  return (await getSlugs("team")).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/echipa/[slug]">): Promise<Metadata> {
  const { slug, locale } = await params;
  const p = await getSpecialist(slug, locale as Locale);
  if (!p) return {};
  const [tr, site] = await Promise.all([getTranslations("Profile"), getSite()]);
  return pageMetadata({
    locale: locale as Locale,
    href: { pathname: "/echipa/[slug]", params: { slug } },
    title: `${p.name} - ${p.role}`,
    description: tr("metaDescription", { name: p.name, role: p.role.toLowerCase(), specialties: (p.specialties ?? []).map((s) => s.text).join(", ") }),
    image: p.photo?.url ? { url: absUrl(p.photo.url, site.url), width: p.photo.width ?? 800, height: p.photo.height ?? 1000 } : undefined,
  });
}

export default async function ProfilePage({ params }: PageProps<"/[locale]/echipa/[slug]">) {
  const { slug, locale } = await params;
  const [tl, tr, tc, tn, p, team, services] = await Promise.all([
    getTranslations("Languages"),
    getTranslations("Profile"),
    getTranslations("Common"),
    getTranslations("Nav"),
    getSpecialist(slug, locale as Locale),
    getTeam(locale as Locale),
    getServices(locale as Locale),
  ]);
  if (!p) notFound();

  const offers = services.filter((s) => s.team.some((x) => x.slug === p.slug));
  // Same role first, then same location, to always show four.
  const sameRole = (x: typeof p) => x.role === p.role;
  const inFirstPlace = (x: typeof p) => x.locations.some((l) => l.key === p.locations[0]?.key);
  const more = team
    .filter((x) => x.slug !== p.slug)
    .sort((a, b) => Number(sameRole(b)) - Number(sameRole(a)) || Number(inFirstPlace(b)) - Number(inFirstPlace(a)))
    .slice(0, 4);
  const phone = p.locations[0];

  return (
    <>
      <section className="mx-auto max-w-7xl px-4 pt-8 pb-20 sm:px-6 lg:px-8 lg:pt-12 lg:pb-28">
        <nav aria-label={tc("breadcrumb")}>
          <ol className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-soft">
            <li className="flex items-center gap-1.5">
              <Link href="/" className="hover:text-olive">{tc("home")}</Link>
              <CaretRight size={10} weight="bold" aria-hidden />
            </li>
            <li className="flex items-center gap-1.5">
              <Link href="/echipa" className="hover:text-olive">{tn("echipa")}</Link>
              <CaretRight size={10} weight="bold" aria-hidden />
            </li>
            <li aria-current="page" className="text-ink">{p.name}</li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-10 border-t border-ink/80 pt-8 lg:grid-cols-12 lg:gap-16 lg:pt-10">
          <div className="lg:col-span-5">
            <div className="overflow-hidden bg-lime-100 lg:sticky lg:top-28">
              {p.photo?.url ? (
                <Image
                  src={p.photo.url}
                  alt={`${p.name}, ${p.role}`}
                  width={p.photo.width ?? 800}
                  height={p.photo.height ?? 1000}
                  preload
                  sizes="(min-width: 1024px) 480px, 100vw"
                  className="aspect-[4/5] w-full object-cover"
                />
              ) : (
                <div className="aspect-[4/5] w-full" />
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="text-sm font-semibold text-olive">{p.role}</p>
            <h1 className="mt-3 text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">{p.name}</h1>

            <dl className="mt-8 grid border-t border-ink/15 sm:grid-cols-2">
              <div className="flex gap-3 border-b border-ink/15 py-4">
                <MapPin size={20} weight="duotone" className="mt-0.5 shrink-0 text-olive" aria-hidden />
                <div>
                  <dt className="text-xs font-semibold text-ink-soft">{tr("location")}</dt>
                  <dd className="mt-1 font-medium">{p.locations.map((l) => l.name).join(", ")}</dd>
                </div>
              </div>
              <div className="flex gap-3 border-b border-ink/15 py-4">
                <Translate size={20} weight="duotone" className="mt-0.5 shrink-0 text-olive" aria-hidden />
                <div>
                  <dt className="text-xs font-semibold text-ink-soft">{tr("languages")}</dt>
                  <dd className="mt-1 font-medium">{(p.languages ?? []).map((c) => tl(c)).join(", ")}</dd>
                </div>
              </div>
            </dl>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
              <ButtonLink href={{ pathname: "/programare", query: { specialist: p.slug } }}>{tc("book")}</ButtonLink>
              {phone && (
                <a href={`tel:${phone.phone}`} className="inline-flex min-h-11 items-center text-sm font-semibold hover:text-olive">
                  {tr("orCall", { phone: phone.phoneDisplay })}
                </a>
              )}
            </div>

            {(p.specialties ?? []).length > 0 && (
              <div className="mt-12">
                <h2 className="text-xl font-semibold tracking-tight">{tr("expertise")}</h2>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {(p.specialties ?? []).map((s) => (
                    <li key={s.id} className="rounded-xl border border-olive/30 bg-white px-3 py-2 text-sm font-medium text-olive-900">
                      {s.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {p.bio && (
              <div className="mt-12">
                <h2 className="text-xl font-semibold tracking-tight">{tr("aboutMe")}</h2>
                <div className="mt-4 max-w-[65ch] space-y-4 text-base leading-relaxed text-ink-soft">
                  {p.bio
                    .split("\n\n")
                    .map((para) => (
                      <p key={para.slice(0, 40)}>{para}</p>
                    ))}
                </div>
              </div>
            )}

            {offers.length > 0 && (
              <div className="mt-12">
                <h2 className="text-xl font-semibold tracking-tight">{tn("servicii")}</h2>
                <ul className="mt-4 border-t border-ink/80">
                  {offers.map((s) => (
                    <li key={s.slug} className="border-b border-ink/15">
                      <Link href={{ pathname: "/servicii/[slug]", params: { slug: s.slug } }} className="flex min-h-12 items-center justify-between gap-4 py-3 font-medium hover:text-olive">
                        {s.title}
                        <CaretRight size={14} weight="bold" className="text-olive" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-ink/10 bg-lime-50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <h2 data-reveal className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{tr("others")}</h2>
          <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 lg:gap-x-6">
            {more.map((x) => (
              <li key={x.slug} data-reveal>
                <PersonCard p={x} sizes="(min-width: 768px) 25vw, 50vw" />
              </li>
            ))}
          </ul>
        </div>
      </section>
      <PageMotion />
    </>
  );
}
