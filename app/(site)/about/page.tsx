import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import type React from "react"
import { CalBookingModal } from "@/components/sections/cal-booking-modal"
import { PhotoWall } from "@/components/sections/photo-wall"
import { SocialLinks } from "@/components/sections/social-links"
import { Button } from "@/components/ui/button"
import { HighlightedText } from "@/components/ui/highlighted-text"
import { SubPageNav } from "@/components/ui/sub-page-nav"
import {
	getAboutPage,
	getAwards,
	getExperiences,
	getHighlights,
	getSiteSettings,
	getWorks,
} from "@/lib/content/queries"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
	title: "About",
	description: "The story so far: education, community work, talks and the products I've built.",
}

export default async function AboutPage(): Promise<React.JSX.Element> {
	const [about, site, works, experiences, awards, highlights] = await Promise.all([
		getAboutPage(),
		getSiteSettings(),
		getWorks(),
		getExperiences(),
		getAwards(),
		getHighlights(),
	])

	const facts = [
		{ value: "Accra", label: "Based in Ghana" },
		{ value: String(works.length), label: "Products built" },
		{ value: String(experiences.length), label: "Roles and fellowships" },
		{ value: String(highlights.length), label: "Talks and events" },
		{ value: String(awards.length), label: "Awards" },
	].filter((f) => f.value !== "0")

	return (
		<div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-16">
			<SubPageNav path={[{ label: "About" }]} />

			{/* Opening */}
			<section className="mt-10 grid items-end gap-10 lg:grid-cols-12 lg:gap-14">
				<div className="lg:col-span-7">
					<h1
						className="rise font-display text-display text-foreground text-balance"
						style={{ "--i": 0 } as React.CSSProperties}
					>
						{about.headline}
					</h1>
					<p
						className="rise mt-8 max-w-[38rem] text-lead text-muted-foreground text-pretty"
						style={{ "--i": 1 } as React.CSSProperties}
					>
						<HighlightedText text={about.intro} />
					</p>
					<div className="rise mt-8 flex flex-wrap items-center gap-4" style={{ "--i": 2 } as React.CSSProperties}>
						<SocialLinks links={site.links} />
					</div>
				</div>
				{about.portrait && (
					<div className="rise lg:col-span-5" style={{ "--i": 1 } as React.CSSProperties}>
						<div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-raised">
							<Image
								src={about.portrait}
								alt={`Portrait of ${site.name}`}
								fill
								priority
								sizes="(max-width: 1024px) 100vw, 34vw"
								className="object-cover"
							/>
						</div>
					</div>
				)}
			</section>

			<dl className="reveal mt-16 grid grid-cols-2 gap-y-8 border-y border-border py-10 sm:grid-cols-3 lg:grid-cols-5">
				{facts.map((f) => (
					<div key={f.label}>
						<dd className="font-display text-[clamp(2rem,4vw,3rem)] font-light leading-none tracking-[-0.04em] text-foreground tabular-nums">
							{f.value}
						</dd>
						<dt className="mt-2 text-sm text-muted-foreground">{f.label}</dt>
					</div>
				))}
			</dl>

			{/* Story */}
			{about.story.length > 0 && (
				<section aria-labelledby="story-title" className="story relative mt-24">
					<h2 id="story-title" className="reveal font-display text-h2 text-foreground">
						The story so far.
					</h2>
					<div className="relative mt-14">
						{/* timeline line: fills as you scroll */}
						<div aria-hidden="true" className="absolute top-0 bottom-0 left-[7px] w-px bg-border lg:left-1/2">
							<div className="story-progress absolute inset-0 bg-sea" />
						</div>
						<ol className="space-y-20 lg:space-y-28">
							{about.story.map((chapter, i) => {
								const flip = i % 2 === 1
								return (
									<li
										key={`${chapter.title}-${chapter.period}`}
										className="relative grid gap-8 pl-10 lg:grid-cols-2 lg:gap-20 lg:pl-0"
									>
										<span
											aria-hidden="true"
											className="absolute top-2 left-0 size-[15px] rounded-full border-4 border-background bg-sea lg:left-1/2 lg:-translate-x-1/2"
										/>
										<div className={cn("reveal self-center", flip ? "lg:order-2 lg:pl-4" : "lg:pr-4 lg:text-right")}>
											{chapter.period && <p className="text-sm font-medium text-sea">{chapter.period}</p>}
											<h3 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-tight tracking-[-0.03em] text-foreground">
												{chapter.title}
											</h3>
											<p
												className={cn(
													"mt-4 max-w-xl text-muted-foreground text-pretty",
													!flip && "lg:ml-auto",
												)}
											>
												{chapter.text}
											</p>
										</div>
										{chapter.image && (
											<figure className={cn(flip && "lg:order-1")}>
												<div className="unveil relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-raised">
													<Image
														src={chapter.image}
														alt={chapter.caption || chapter.title}
														fill
														sizes="(max-width: 1024px) 100vw, 34rem"
														className="object-cover"
													/>
												</div>
												{chapter.caption && (
													<figcaption className="mt-3 text-sm text-muted-foreground">{chapter.caption}</figcaption>
												)}
											</figure>
										)}
									</li>
								)
							})}
						</ol>
					</div>
				</section>
			)}

			{/* Education */}
			{about.education.length > 0 && (
				<section aria-labelledby="edu-title" className="reveal mt-28 grid gap-10 border-t border-border pt-16 lg:grid-cols-12">
					<div className="lg:col-span-4">
						<h2 id="edu-title" className="font-display text-h2 text-foreground">
							Education and programmes.
						</h2>
					</div>
					<ul className="divide-y divide-border lg:col-span-8">
						{about.education.map((item) => (
							<li
								key={`${item.school}-${item.credential}`}
								className="grid gap-1 py-6 first:pt-0 sm:grid-cols-[1fr_auto] sm:gap-6"
							>
								<div>
									<p className="text-lg text-foreground">{item.credential || item.school}</p>
									{item.credential && <p className="text-muted-foreground">{item.school}</p>}
									{item.detail && <p className="mt-2 max-w-lg text-sm text-muted-foreground">{item.detail}</p>}
								</div>
								{item.period && <p className="text-sm text-muted-foreground tabular-nums sm:text-right">{item.period}</p>}
							</li>
						))}
					</ul>
				</section>
			)}

			{/* Photo wall */}
			{about.showGallery && highlights.length > 0 && (
				<section aria-labelledby="photos-title" className="mt-28 border-t border-border pt-16">
					<div className="reveal mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
						<h2 id="photos-title" className="font-display text-h2 text-foreground">
							In the room.
						</h2>
						<p className="max-w-sm text-muted-foreground">
							Talks, workshops, hackathons and the people I&rsquo;ve learned from. Tap a photo to see it larger.
						</p>
					</div>
					<PhotoWall photos={highlights} />
				</section>
			)}

			<section className="reveal mt-24 flex flex-col items-start gap-6 rounded-[1.75rem] bg-raised p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
				<p className="font-display text-[clamp(1.75rem,3vw,2.5rem)] font-light leading-tight tracking-[-0.03em] text-foreground">
					Want the work behind the story?
				</p>
				<div className="flex flex-wrap gap-3">
					<Button asChild size="lg">
						<Link href="/work">
							See my work
							<HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.8} aria-hidden="true" />
						</Link>
					</Button>
					<CalBookingModal
						calUrl={site.links.cal}
						name={site.name}
						trigger={
							<Button type="button" variant="outline" size="lg">
								Book a call
							</Button>
						}
					/>
				</div>
			</section>
		</div>
	)
}
