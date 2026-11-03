import type { Metadata } from "next";
import Image from "next/image";
import { Certificate, ChatsCircle, Eye, Handshake } from "@phosphor-icons/react/ssr";
import { locations, site, team } from "@/lib/content";
import { PageHero } from "@/components/page-hero";
import { Locations } from "@/components/home/locations";
import { ButtonLink } from "@/components/ui";
import { PageMotion } from "@/components/motion";

// Ported from the old despre-noi.html
export const metadata: Metadata = {
  title: { absolute: "Despre noi - Harmonia Psihocenter - Echipa de profesioniști" },
  description: "Harmonia Psihocenter - Echipa de profesioniști - psihiatri, psihologi, logopezi. Centru de igienă mentală Cluj.",
  alternates: { canonical: "/despre-noi" },
};

const story = [
  "Istoria centrului Harmonia Psihocenter datează din 2021, când am deschis porțile unui cabinet psihiatric pentru pacienții noștri. Fondatorii sunt Dr. Ildikó Vajda, psihiatru, și soțul ei István Gellért Vajda, preot reformat. Amândoi cred că este important să păstrăm și să protejăm sănătatea spirituală ca să trăim viața de zi cu zi în armonie interioară și pentru a menține relații sănătoase cu oamenii din jurul nostru.",
  "Ulterior, centrul nostru de igienă mentală s-a extins pentru a include psihologie, psihiatrie pediatrică, logopedie și alte domenii de specializare.",
  "În ultimii ani, am reușit să creăm un centru de igienă mentală prietenos, în care pacienții adulți și copii sunt bineveniți. Experții noștri sunt medici de încredere, cu experiență, care au cunoștințele și tehnicile necesare pentru a ajuta pacienții noștri să se recupereze eficient.",
];

const values = [
  { Icon: Eye, title: "Transparență", text: "Vă explicăm clar diagnosticul, opțiunile de tratament și costurile, înainte de orice decizie." },
  { Icon: ChatsCircle, title: "Onestitate", text: "Vă spunem deschis ce putem face pentru dumneavoastră și când este nevoie de un alt specialist." },
  { Icon: Handshake, title: "Încredere", text: "Tot ce discutăm rămâne între noi, în condiții de strictă confidențialitate." },
  { Icon: Certificate, title: "Expertiză", text: "Specialiști calificați și autorizați, cu experiență în psihiatrie, psihologie și logopedie." },
];

// Ported from the old informatii-harmonia-psihocenter.html
const approach = [
  {
    title: "Expertiză de încredere",
    text: "Toți specialiștii noștri sunt profesioniști calificați, autorizați și cu experiență, pregătiți să ofere un suport eficient în gestionarea diverselor probleme din sfera sănătății mintale.",
  },
  {
    title: "Un mediu plăcut și prietenos",
    text: "Uitați de coridoarele reci ale spitalelor și de cabinetele impersonale. Vă oferim serviciile noastre într-un mediu confortabil și în condiții de strictă confidențialitate.",
  },
  {
    title: "Psihologia copilului",
    text: "Psihiatrie, psihologie și logopedie pentru copii. Evaluăm și tratăm probleme emoționale, comportamentale și de dezvoltare, precum și tulburări de vorbire și limbaj, cu o abordare personalizată.",
  },
  {
    title: "Consultații online și la domiciliu",
    text: "Pe lângă psihoterapia online, ședințele sunt disponibile în Cluj-Napoca și în județul Cluj prin deplasarea terapeutului la domiciliu.",
  },
  {
    title: "Consultații gratuite",
    text: "Cu un bilet de trimitere de la medicul de familie, puteți obține o consultație gratuită. Informați-vă în prealabil despre locurile disponibile.",
  },
];

// Gallery: real clinic photos. `span` shapes the mosaic on desktop.
const gallery = [
  { src: "/images/clinic/zambilei-exterior.webp", alt: "Clădirea cabinetului de pe strada Zambilei", w: 1272, h: 848, span: "lg:col-span-7 lg:row-span-2" },
  { src: "/images/clinic/biblioteca.webp", alt: "Rafturi cu cărți de specialitate", w: 1272, h: 848, span: "lg:col-span-5" },
  { src: "/images/clinic/sala-sedinta-1.webp", alt: "Cabinet cu canapea și birou de lucru", w: 1272, h: 848, span: "lg:col-span-5" },
  { src: "/images/clinic/copii-2.webp", alt: "Camera pentru copii cu covor colorat și bibliotecă în formă de căsuță", w: 763, h: 509, span: "lg:col-span-4" },
  { src: "/images/clinic/sala-sedinta-2.webp", alt: "Cabinet de consultații luminos, cu birou alb", w: 1272, h: 848, span: "lg:col-span-4" },
  { src: "/images/clinic/decembrie-interior.webp", alt: "Holul cabinetului de pe Bulevardul 21 Decembrie, cu tavan pictat", w: 763, h: 509, span: "lg:col-span-4" },
  { src: "/images/clinic/copii-4.webp", alt: "Spațiu de joacă pentru copii, cu scară de lemn", w: 763, h: 509, span: "lg:col-span-6" },
  { src: "/images/clinic/sala-sedinta-4.webp", alt: "Cabinet cu canapea și masă de lucru", w: 1272, h: 848, span: "lg:col-span-6" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="Despre noi"
        lede="Credem că oricine merită o sănătate mintală bună și că nu trebuie să existe niciun tabu în a cere ajutor."
        image="/images/clinic/receptie-zambilei.webp"
        imageAlt="Recepția Harmonia Psihocenter, cu logo pe peretele verde"
      />

      <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pb-28">
        <h2 data-reveal className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:col-span-4">
          Povestea noastră
        </h2>
        <div data-reveal className="max-w-[65ch] space-y-5 text-base leading-relaxed text-ink-soft sm:text-lg lg:col-span-8">
          {story.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
          <dl className="!mt-12 grid grid-cols-3 gap-4 text-ink sm:gap-8">
            {[
              { v: 2021, l: "anul înființării" },
              { v: team.length, l: "specialiști" },
              { v: locations.length, l: "cabinete" },
            ].map((f) => (
              <div key={f.l} className="flex flex-col-reverse border-t border-ink/80 pt-4">
                <dt className="mt-1 text-sm text-ink-soft">{f.l}</dt>
                <dd data-count={f.v < 1000 ? f.v : undefined} className="text-4xl font-semibold tracking-tight text-olive tabular-nums sm:text-5xl">
                  {f.v}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Values: icon cards on the dark band. */}
      <section className="bg-olive-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <h2 data-reveal className="max-w-xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Valorile cu care vă așteptăm la Harmonia Psihocenter
          </h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-6">
            {values.map(({ Icon, title, text }) => (
              <li key={title} data-reveal className="flex flex-col rounded-2xl bg-white/[0.06] p-6 ring-1 ring-white/10 lg:p-8">
                <span className="grid size-12 place-items-center rounded-full bg-lime text-olive-900">
                  <Icon size={24} aria-hidden />
                </span>
                <h3 className="mt-8 text-2xl font-semibold tracking-tight text-lime">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/75">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:py-28">
        <div data-reveal className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Cum lucrăm</h2>
            <p className="mt-4 text-base leading-relaxed text-ink-soft">
              Fiecare persoană este unică. Veți beneficia de un plan de tratament personalizat, adaptat nevoilor dumneavoastră.
            </p>
            <div className="mt-6">
              <ButtonLink href={site.bookingHref}>Programează-te</ButtonLink>
            </div>
          </div>
        </div>
        <ul className="border-t border-ink/80 lg:col-span-8">
          {approach.map((a) => (
            <li key={a.title} data-reveal className="grid gap-2 border-b border-ink/15 py-6 sm:grid-cols-[14rem_1fr] sm:gap-8">
              <h3 className="text-lg font-semibold tracking-tight">{a.title}</h3>
              <p className="leading-relaxed text-ink-soft">{a.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-lime-50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div data-reveal className="grid gap-4 lg:grid-cols-12 lg:gap-16">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl lg:col-span-5">
              Descoperiți lumea din spatele ușilor noastre
            </h2>
            <p className="text-base leading-relaxed text-ink-soft sm:text-lg lg:col-span-7">
              Un mediu liniștit și sigur contribuie la bunăstarea emoțională a pacienților, indiferent de vârstă. Cabinetul
              pentru copii este dotat cu jucării și activități creative, ca vizita să fie o experiență plăcută.
            </p>
          </div>
          <ul className="mt-12 grid grid-cols-2 gap-1 lg:auto-rows-[15rem] lg:grid-cols-12">
            {gallery.map((g, i) => (
              <li key={g.src} data-reveal className={`overflow-hidden ${g.span} ${i === 0 ? "col-span-2" : ""}`}>
                <Image
                  src={g.src}
                  alt={g.alt}
                  width={g.w}
                  height={g.h}
                  sizes={i === 0 ? "(min-width: 1024px) 700px, 100vw" : "(min-width: 1024px) 500px, 50vw"}
                  className="aspect-[3/2] h-full w-full object-cover transition duration-700 ease-soft hover:scale-[1.03] lg:aspect-auto"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Locations />
      <PageMotion />
    </>
  );
}
