import Image from "next/image";
import Link from "next/link";
import { t, type Specialist } from "@/lib/content";

export function PersonCard({ p, sizes = "256px" }: { p: Specialist; sizes?: string }) {
  return (
    <Link href={`/echipa/${p.slug}`} className="group block">
      <div className="overflow-hidden bg-lime-100">
        <Image
          src={p.photo}
          alt={`${p.name}, ${t(p.role)}`}
          width={800}
          height={1000}
          sizes={sizes}
          className="aspect-[4/5] w-full object-cover transition duration-700 ease-soft group-hover:scale-[1.04]"
        />
      </div>
      <h3 className="mt-4 font-semibold tracking-tight group-hover:text-olive">{p.name}</h3>
      <p className="mt-1 text-sm text-ink-soft">{t(p.role)}</p>
    </Link>
  );
}
