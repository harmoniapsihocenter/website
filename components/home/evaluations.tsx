import Image from "next/image";
import { priceOf } from "@/lib/content";
import { PriceList } from "../price-list";
import { Eyebrow, TextLink } from "../ui";

const items = [
  "examen-psihologic",
  "certificat-a5",
  "referat-medical",
  "adeverinta-medicala",
].map(priceOf);

export function Evaluations() {
  return (
    // Same lime-50 as the CAS band above, so the colour runs on uninterrupted.
    <section className="bg-lime-50">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-15 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pt-21 lg:pb-28">
        <div
          data-reveal
          className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:max-w-none"
        >
          <Image
            src="/images/decor/branch-lineart-b.webp"
            alt=""
            width={520}
            height={636}
            className="pointer-events-none absolute -bottom-10 -left-10 z-10 w-32 opacity-80 lg:w-44"
          />
          <div className="overflow-hidden rounded-3xl">
            <Image
              data-parallax
              src="/images/clinic/evaluari.webp"
              alt="Materiale pentru evaluarea psihologică a copiilor"
              width={848}
              height={1272}
              sizes="(min-width: 1024px) 440px, 384px"
              className="aspect-[4/5] w-full scale-110 object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <div data-reveal>
            <Eyebrow>Evaluări și documente</Eyebrow>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              Evaluări psihologice, certificate și dosare CES
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
              Evaluări pentru diagnostic, școală sau comisii, în limba română și
              maghiară. Vă ajutăm să completați dosarul CES.
            </p>
          </div>

          <div className="mt-10">
            <PriceList items={items} />
          </div>

          <div data-reveal className="mt-8 flex flex-wrap gap-x-8 gap-y-3">
            <TextLink href="/ces">Despre dosarul CES</TextLink>
            <TextLink href="/preturi">Toate prețurile</TextLink>
          </div>
        </div>
      </div>
    </section>
  );
}
