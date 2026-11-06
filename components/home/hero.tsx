import Image, { getImageProps } from "next/image";
import {
	CalendarBlank,
	CaretDown,
	ShieldCheck,
	SquaresFour,
	Translate,
	UsersThree,
} from "@phosphor-icons/react/ssr";
import { site } from "@/lib/content";
import { ButtonLink } from "../ui";

const trust = [
	{ Icon: UsersThree, label: "Copii și adulți" },
	{ Icon: Translate, label: "Română și maghiară" },
	{ Icon: ShieldCheck, label: "Cadru discret și confidențial" },
];

// Art-directed background (sources/new_hero_background/original): landscape from lg up, portrait below.
// Decorative render, not a photo of the clinic → empty alt.
const common = { alt: "", sizes: "100vw", quality: 75 };
const desktop = getImageProps({
	...common,
	src: "/images/hero/hero-nook-desktop.webp",
	width: 1536,
	height: 1024,
}).props.srcSet;
const { srcSet: mobile, ...img } = getImageProps({
	...common,
	src: "/images/hero/hero-nook-mobile.webp",
	width: 1024,
	height: 1536,
	loading: "eager",
	fetchPriority: "high",
}).props;

// Full-bleed hero: centered copy over a calm, sunlit green reading nook.
export function Hero() {
	return (
		<section className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden bg-olive-900 text-white lg:min-h-[calc(100svh-72px)]">
			<picture>
				<source media="(min-width: 1024px)" srcSet={desktop} sizes="100vw" />
				{/* LCP: never hidden; globals.css only settles its scale once the loader lifts. */}
				<img
					{...img}
					alt=""
					srcSet={mobile}
					data-hero-bg
					className="absolute inset-0 -z-20 size-full object-cover object-[50%_70%] sm:object-center"
				/>
			</picture>
			{/* EU AI Act art. 50: the room is an AI render that reads as a real place, so it's labelled on every breakpoint.
          Bottom-left, clear of the floating buttons on the right. */}
			<p className="absolute bottom-3 left-4 px-3 py-1 text-[0.6875rem] font-medium text-white/20 backdrop-blur-sm sm:bottom-4 sm:left-6">
				Imagine generată cu AI
			</p>
			{/* Dims the room so the copy reads; darkest behind the text column, the room stays visible at the edges. */}
			<div
				aria-hidden
				className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_60%_at_50%_45%,rgb(30_35_14/0.78),rgb(30_35_14/0.58)_60%,rgb(30_35_14/0.4))] max-sm:bg-[linear-gradient(to_bottom,rgb(30_35_14/0.7),rgb(30_35_14/0.78)_65%,rgb(30_35_14/0.55))]"
			/>

			<div className="mx-auto w-full max-w-4xl px-4 pt-8 pb-16 text-center sm:px-6 sm:pt-16 sm:pb-20 lg:pt-10">
				<Image
					data-hero-in
					src="/brand/mark-lime.svg"
					alt=""
					width={501}
					height={250}
					unoptimized
					className="mx-auto h-auto w-20 sm:w-24"
				/>

				<h1 className="mt-5">
					{/* The old H1 keywords stay in the H1 as its eyebrow line (SEO). */}
					<span className="flex items-center justify-center gap-3 font-sans text-[0.6875rem] leading-relaxed font-semibold tracking-[0.28em] uppercase sm:gap-6 sm:text-xs">
						<span
							aria-hidden
							className="h-px w-6 shrink-0 bg-white/50 sm:w-12"
						/>
						<span>
							Centrul de sănătate mintală <br />
							din Cluj-Napoca
						</span>
						<span
							aria-hidden
							className="h-px w-6 shrink-0 bg-white/50 sm:w-12"
						/>
					</span>
					<span className="mt-5 block sm:mt-7 text-[clamp(2.375rem,1.4rem+3.9vw,4.5rem)] leading-[1.08] font-medium tracking-tight text-balance">
						Sprijin pentru{" "}
						<span className="font-bold text-lime">echilibrul tău mental</span>
					</span>
				</h1>

				<p
					data-hero-in
					style={{ "--d": "0.1s" } as React.CSSProperties}
					className="mx-auto mt-6 max-w-[36rem] sm:mt-9 text-base leading-relaxed text-white/90 sm:text-xl">
					Psihiatrie, psihologie, psihoterapie și logopedie pentru copii și
					adulți. Consultații în română și maghiară.
				</p>

				<div
					data-hero-in
					style={{ "--d": "0.2s" } as React.CSSProperties}
					className="mt-7 flex flex-col sm:mt-9 items-stretch justify-center gap-3 sm:flex-row sm:items-center sm:gap-5">
					<ButtonLink
						href={site.bookingHref}
						variant="lime"
						size="lg"
						icon={<CalendarBlank size={20} aria-hidden />}>
						Programează-te
					</ButtonLink>
					<ButtonLink
						href="#servicii"
						variant="outline"
						size="lg"
						arrow={false}
						icon={<SquaresFour size={20} aria-hidden />}>
						Vezi serviciile
					</ButtonLink>
				</div>

				<ul
					data-hero-in
					style={{ "--d": "0.3s" } as React.CSSProperties}
					className="mx-auto mt-8 grid max-w-md grid-cols-3 divide-x divide-white/25 sm:mt-14 lg:mt-10">
					{trust.map(({ Icon, label }) => (
						<li
							key={label}
							className="flex flex-col items-center gap-2.5 px-3 text-xs leading-snug font-semibold sm:text-sm">
							<Icon size={28} weight="light" aria-hidden />
							{label}
						</li>
					))}
				</ul>
			</div>

			{/* Scroll cue: the arrow bobs (globals.css .hero-scroll-caret). Centred with mx-auto, not translate,
			    because data-hero-in animates `translate`. */}
			<a
				href="#servicii"
				data-hero-in
				style={{ "--d": "0.5s" } as React.CSSProperties}
				aria-label="Derulează la servicii"
				className="absolute inset-x-0 bottom-2 mx-auto grid size-12 place-items-center rounded-full text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-white sm:bottom-4">
				<CaretDown size={30} aria-hidden className="hero-scroll-caret" />
			</a>
		</section>
	);
}
