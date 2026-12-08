import { getTranslations } from "next-intl/server";
import Image from "next/image";
import {
	FileText,
	IdentificationCard,
	Phone,
	Stethoscope,
} from "@phosphor-icons/react/ssr";
import { currentLocale, getLocations, getPrices } from "@/lib/content";
import { ButtonLink, Eyebrow } from "../ui";
import { MarkBackdrop } from "./mark-backdrop";

export async function Cas() {
	const locale = await currentLocale();
	const [tr, locations, prices] = await Promise.all([getTranslations("Home.Cas"), getLocations(locale), getPrices(locale)]);
	const documents = [
		{ Icon: FileText, text: tr("docReferral") },
		{ Icon: IdentificationCard, text: tr("docId") },
		{ Icon: IdentificationCard, text: tr("docCard") },
	];

	const steps = [
	{
		Icon: FileText,
		title: tr("step1Title"),
		text: tr("step1Text"),
	},
	{
		Icon: Phone,
		title: tr("step2Title"),
		text: tr("step2Text"),
		extra: (
			<div className="mt-4 flex flex-wrap gap-2">
				{locations.map((l) => (
					<a
						key={l.key}
						href={`tel:${l.phone}`}
						className="inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-white px-4 text-sm font-semibold whitespace-nowrap text-olive-900 shadow-soft transition-colors hover:bg-lime-100">
						<Phone size={16} aria-hidden />
						<span className="tabular-nums">{l.phoneDisplay}</span>
						<span className="font-normal text-ink-soft max-sm:sr-only">
							{l.name}
						</span>
					</a>
				))}
			</div>
		),
	},
	{
		Icon: Stethoscope,
		title: tr("step3Title"),
		text: tr("step3Text"),
		extra: (
			<ul className="mt-4 flex flex-wrap gap-2">
				{documents.map(({ Icon, text }) => (
					<li
						key={text}
						className="inline-flex min-h-9 items-center gap-2 rounded-full bg-lime-100 px-3.5 text-sm text-olive-900">
						<Icon size={16} aria-hidden />
						{text}
					</li>
				))}
			</ul>
		),
	},
	];

	// Full-bleed band opened by the giant brandmark (MarkBackdrop: logo at the top, lime-50 from its middle down). CNAS card with
	// what's covered on the left, vertical step timeline on the right.
	return (
		<section
			id="cas"
			aria-labelledby="cas-title"
			className="@container relative isolate scroll-mt-24 overflow-hidden">
			<MarkBackdrop />
			<div className="mx-auto grid max-w-7xl gap-14 px-4 pt-20 pb-15 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pt-28 lg:pb-21">
				<div data-reveal className="lg:col-span-5">
					<Eyebrow>{tr("eyebrow")}</Eyebrow>
					<h2
						id="cas-title"
						className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
						{tr("title")}
					</h2>
					<p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
						{tr("lede")}
					</p>

					<div className="mt-10 rounded-2xl bg-white p-6 shadow-soft">
						<div className="flex items-center gap-5">
							<Image
								src="/images/partners/cnas.webp"
								alt={tr("cnasAlt")}
								width={400}
								height={249}
								sizes="96px"
								className="h-auto w-24 shrink-0"
							/>
							<p className="text-sm leading-snug text-ink-soft">
								{tr("contract")}
							</p>
						</div>
						<dl className="mt-6 divide-y divide-ink/10 border-t border-ink/10">
							{prices
								.filter((p) => p.cas)
								.map((p) => (
									<div
										key={p.id}
										className="flex items-center justify-between gap-4 py-3.5">
										<dt className="text-sm leading-snug">{p.name}</dt>
										<dd className="shrink-0 text-right">
											<span className="block text-sm font-semibold text-olive">
												{tr("free")}
											</span>
											<span className="block text-xs text-ink-soft">
												{tr("withoutReferral", { price: p.price })}
											</span>
										</dd>
									</div>
								))}
						</dl>
							<p className="mt-4 text-xs leading-relaxed text-ink-soft">{tr("footnote")}</p>
					</div>
				</div>

				<div className="lg:col-span-7 lg:pt-1">
					<ol>
						{steps.map(({ Icon, title, text, extra }, i) => (
							<li
								key={title}
								data-reveal
								className="relative flex gap-5 pb-10 last:pb-0 sm:gap-6">
								{i < steps.length - 1 && (
									<span
										data-cas-line="y"
										aria-hidden
										className="absolute top-14 bottom-2 left-6 w-px origin-top bg-olive/35"
									/>
								)}
								<span className="grid size-12 shrink-0 place-items-center rounded-full bg-olive text-white">
									<Icon size={22} aria-hidden />
								</span>
								<div className="min-w-0 pt-2.5">
									<h3 className="text-lg font-semibold tracking-tight">
										{title}
									</h3>
									<p className="mt-1.5 leading-relaxed text-ink-soft">{text}</p>
									{extra}
								</div>
							</li>
						))}
					</ol>
					<div data-reveal className="mt-10 pl-[4.25rem] sm:pl-[4.5rem]">
						<ButtonLink href="/cas">
							{tr("more")}<span className="sr-only"> {tr("moreSr")}</span>
						</ButtonLink>
					</div>
				</div>
			</div>
		</section>
	);
}
