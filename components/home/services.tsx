import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Baby, Brain, ChatsCircle, ClipboardText, VideoCamera, Waveform } from "@phosphor-icons/react/ssr";
import { services, t, type Service } from "@/lib/content";
import { Eyebrow } from "../ui";

const icons: Record<string, typeof Brain> = {
  "psihiatrie-adulti": Brain,
  "psihiatrie-pediatrica": Baby,
  "psihologie-clinica": ClipboardText,
  psihoterapie: ChatsCircle,
  logopedie: Waveform,
  "consultatii-domiciliu-online": VideoCamera,
};

export function Services() {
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
          <Eyebrow center>Serviciile noastre</Eyebrow>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Cu ce vă putem ajuta</h2>
          <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
            Specialiști care lucrează împreună, pentru adulți și pentru copii.
          </p>
        </div>

        <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.slug} data-reveal>
              <ServiceCard s={s} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ServiceCard({ s }: { s: Service }) {
  const Icon = icons[s.slug] ?? Brain;
  return (
    <Link
      href={`/servicii/${s.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-soft transition duration-500 ease-soft hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={s.image}
          alt={t(s.imageAlt)}
          fill
          sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-700 ease-soft group-hover:scale-[1.04]"
        />
      </div>
      <div className="relative flex flex-1 flex-col px-6 pt-10 pb-6">
        <span className="absolute -top-7 left-6 grid size-14 place-items-center rounded-full bg-white text-olive shadow-soft">
          <Icon size={26} aria-hidden />
        </span>
        <h3 className="text-lg font-semibold tracking-tight">{t(s.title)}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{t(s.summary)}</p>
        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-olive">
          Află mai multe
          <ArrowRight size={14} weight="bold" aria-hidden className="transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );
}
