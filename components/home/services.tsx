import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { ArrowRight, Baby, Brain, ChatsCircle, ClipboardText, VideoCamera, Waveform } from "@phosphor-icons/react/ssr";
import { currentLocale, getServices, type Service } from "@/lib/content";
import { Eyebrow } from "../ui";

const icons: Record<string, typeof Brain> = {
  "psihiatrie-adulti": Brain,
  "psihiatrie-pediatrica": Baby,
  "psihologie-clinica": ClipboardText,
  psihoterapie: ChatsCircle,
  logopedie: Waveform,
  "consultatii-domiciliu-online": VideoCamera,
};

export async function Services() {
  const [t, services] = await Promise.all([getTranslations("Home.Services"), currentLocale().then(getServices)]);
  return (
    <section id="servicii" className="relative isolate overflow-hidden">
      <Image
        src="/images/decor/branch-lineart-b.webp"
        alt=""
        aria-hidden
        width={520}
        height={636}
        sizes="208px"
        className="pointer-events-none absolute -right-12 bottom-0 -z-10 hidden w-52 opacity-30 select-none lg:block"
      />
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div data-reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow center>{t("eyebrow")}</Eyebrow>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{t("title")}</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
            {t("lede")}
          </p>
        </div>

        <ul className="mt-14 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.slug} data-reveal>
              <ServiceCard s={s} more={t("more")} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServiceCard({ s, more }: { s: Service; more: string }) {
  const Icon = icons[s.slug] ?? Brain;
  return (
    <Link
      href={{ pathname: "/servicii/[slug]", params: { slug: s.slug } }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-soft transition duration-500 ease-soft hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
    >
      <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]">
        {s.image?.url && (
          <Image
            src={s.image.url}
            alt={s.image.alt}
            fill
            sizes="(min-width: 1024px) 400px, 50vw"
            className="object-cover transition duration-700 ease-soft group-hover:scale-[1.04]"
          />
        )}
      </div>
      <div className="relative flex flex-1 flex-col px-4 pt-8 pb-5 sm:px-6 sm:pt-10 sm:pb-6">
        <span className="absolute -top-6 left-4 grid size-12 place-items-center rounded-full bg-white text-olive shadow-soft sm:-top-7 sm:left-6 sm:size-14">
          <Icon size={24} aria-hidden />
        </span>
        <h3 className="text-base leading-snug font-semibold tracking-tight text-balance sm:text-lg">{s.title}</h3>
        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-soft sm:line-clamp-none">{s.summary}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-olive sm:mt-5">
          {more}
          <ArrowRight size={14} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
