import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { ArrowUpRight, Clock, MapPin, Phone } from "@phosphor-icons/react/ssr";
import type { Location } from "@/lib/content";

const chip =
	"grid size-10 shrink-0 place-items-center rounded-full bg-lime-100 text-olive";

/** Clinic card (home "Cabinete" + contact page): photo, address, phone, hours, map link. */
export async function LocationCard({
	l,
	preload = false,
}: {
	l: Location;
	preload?: boolean;
}) {
	const tr = await getTranslations("Common");
	return (
		<article
			data-reveal
			className="flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft">
			{l.photo?.url ? (
				<Image
					src={l.photo.url}
					alt={l.photo.alt}
					width={l.photo.width ?? 1272}
					height={l.photo.height ?? 848}
					preload={preload}
					sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
					className="aspect-[16/10] w-full object-cover"
				/>
			) : (
				<div className="aspect-[16/10] w-full bg-lime-100" />
			)}
			<div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
				<h3 className="text-xl font-semibold tracking-tight">{l.name}</h3>
				<address className="flex items-center gap-3 text-ink-soft not-italic">
					<span className={chip}>
						<MapPin size={20} aria-hidden />
					</span>
					<p>
						{l.street}, {tr("city")}
						{l.postalCode && `, ${l.postalCode}`}
					</p>
				</address>
				<a
					href={`tel:${l.phone}`}
					className="flex min-h-11 items-center gap-3 font-semibold hover:text-olive">
					<span className={chip}>
						<Phone size={20} aria-hidden />
					</span>
					{l.phoneDisplay}
				</a>
				<p className="flex items-center gap-3 text-ink-soft">
					<span className={chip}>
						<Clock size={20} aria-hidden />
					</span>
					{tr("hours")}
				</p>
				<a
					href={l.mapUrl ?? undefined}
					target="_blank"
					rel="noopener noreferrer"
					className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start pt-2 text-sm font-semibold text-olive underline-offset-4 hover:underline">
					{tr("openMaps")}
					<ArrowUpRight size={14} weight="bold" aria-hidden />
				</a>
			</div>
		</article>
	);
}
