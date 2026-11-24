import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { currentLocale, getTeam } from "@/lib/content";
import { PersonCard } from "../person-card";
import { ButtonLink, Eyebrow } from "../ui";
import { Rail } from "./rail";

export async function Team() {
  const [t, team] = await Promise.all([getTranslations("Home.Team"), currentLocale().then(getTeam)]);
  return (
    <section className="relative isolate overflow-hidden pt-20 pb-15 lg:pt-28 lg:pb-21">
      <Image
        src="/images/decor/leaf-lineart.webp"
        alt=""
        aria-hidden
        width={472}
        height={688}
        sizes="176px"
        className="pointer-events-none absolute top-10 -right-10 -z-10 hidden w-44 rotate-12 opacity-30 select-none lg:block"
      />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow center>{t("eyebrow")}</Eyebrow>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{t("title")}</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
            {t("lede")}
          </p>
        </div>
      </div>

      <Rail
        label={t("railLabel")}
        prev={t("prev")}
        next={t("next")}
        footer={
          <ButtonLink href="/echipa" variant="secondary">
            {t("all")}
          </ButtonLink>
        }
      >
        {team.map((p) => (
          <li key={p.slug} className="w-60 shrink-0 snap-start sm:w-64">
            <PersonCard p={p} />
          </li>
        ))}
      </Rail>
    </section>
  );
}
