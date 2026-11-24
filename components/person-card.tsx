import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import { type Specialist } from "@/lib/content";

export function PersonCard({ p, sizes = "256px" }: { p: Specialist; sizes?: string }) {
  return (
    <Link
      href={{ pathname: "/echipa/[slug]", params: { slug: p.slug } }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-soft focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive"
    >
      <div className="overflow-hidden bg-lime-100">
        {p.photo?.url ? (
          <Image
            src={p.photo.url}
            alt={`${p.name}, ${p.role}`}
            width={p.photo.width ?? 800}
            height={p.photo.height ?? 1000}
            sizes={sizes}
            className="aspect-[4/5] w-full object-cover transition duration-700 ease-soft group-hover:scale-[1.04]"
          />
        ) : (
          <div className="aspect-[4/5] w-full" />
        )}
      </div>
      <div className="flex flex-1 items-end justify-between gap-3 p-4">
        <div>
          <h3 className="font-semibold tracking-tight group-hover:text-olive">{p.name}</h3>
          <p className="mt-1 text-sm text-ink-soft">{p.role}</p>
        </div>
        <ArrowRight
          size={16}
          weight="bold"
          aria-hidden
          className="mb-0.5 shrink-0 text-olive transition-transform group-hover:translate-x-0.5"
        />
      </div>
    </Link>
  );
}
