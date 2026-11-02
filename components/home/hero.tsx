import Image from "next/image";
import { site } from "@/lib/content";
import { ButtonLink } from "../ui";

export function Hero() {
	return (
		<section className="relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-olive-900 lg:min-h-[calc(100svh-72px)] lg:items-center">
			{/* LCP: visible from the first paint; the CSS zoom in globals.css is transform-only. */}
			<Image
				data-hero-bg
				src="/images/clinic/zambilei-asteptare.webp"
				alt="Sala de așteptare Harmonia Psihocenter, cu perete verde, plante și lumină naturală"
				fill
				preload
				sizes="100vw"
				className="-z-20 object-cover object-[70%_center]"
			/>
			{/* Brand overlay: olive-900 carries the text side, a lime glow warms the photo side. */}
			<div
				aria-hidden
				className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(44_50_21/0.96)_15%,rgb(44_50_21/0.72)_55%,rgb(44_50_21/0.4))] lg:bg-[linear-gradient(to_right,rgb(44_50_21/0.94)_20%,rgb(44_50_21/0.7)_50%,rgb(100_112_47/0.35))]"
			/>
			<div
				aria-hidden
				className="absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_90%_15%,rgb(210_219_149/0.3),transparent_70%)]"
			/>
			<Image
				data-hero-leaf
				src="/images/decor/leaf-white-a.webp"
				alt=""
				aria-hidden
				width={700}
				height={681}
				sizes="(min-width: 1024px) 560px, 288px"
				className="pointer-events-none absolute -right-20 -bottom-16 -z-10 w-72 opacity-15 select-none sm:w-96 lg:right-auto lg:-bottom-32 lg:-left-32 lg:w-[34rem] lg:opacity-[0.12]"
			/>

			<div className="mx-auto w-full max-w-7xl px-4 pt-32 pb-14 sm:px-6 sm:pb-20 lg:px-8 lg:py-24">
				<div className="max-w-2xl">
					<a
						href="#cas"
						className="inline-flex min-h-11 items-center gap-3 border-l border-lime bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:border-lime/60 hover:bg-white/15 sm:text-sm">
						Cu bilet de trimitere, consultațiile pot fi gratuite
					</a>
					<h1 className="mt-6 text-4xl leading-[1.1] font-semibold tracking-tight text-balance text-white sm:text-5xl lg:text-6xl">
						Centrul de <span className="text-lime">sănătate mintală</span> din
						Cluj-Napoca
					</h1>
					<p className="mt-6 max-w-[34rem] text-base leading-relaxed text-lime-100/90 sm:text-lg">
						Psihiatrie, psihologie, psihoterapie și logopedie pentru copii și
						adulți. Consultații în română și maghiară.
					</p>
					<div className="mt-9 flex flex-col gap-3 sm:flex-row">
						<ButtonLink href={site.bookingHref} variant="light">
							Programează-te
						</ButtonLink>
						<ButtonLink href="#servicii" variant="outline">
							Vezi serviciile
						</ButtonLink>
					</div>
				</div>
			</div>
		</section>
	);
}
