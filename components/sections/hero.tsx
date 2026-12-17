import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Image from "next/image"
import Link from "next/link"
import type React from "react"
import { CalBookingModal } from "@/components/sections/cal-booking-modal"
import { Button } from "@/components/ui/button"

interface HeroProps {
	name: string
	title: string
	headline: string
	bio: string
	calUrl: string
	portrait: string
	portraitCaption: string
}

/** Renders **highlighted** words from the admin-edited bio (text only, never HTML). */
function renderBio(bio: string): React.ReactNode[] {
	return bio.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
		part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
			// biome-ignore lint/suspicious/noArrayIndexKey: static split of one string
			<span key={i} className="text-foreground">
				{part.slice(2, -2)}
			</span>
		) : (
			part
		),
	)
}

export function Hero({ name, title, headline, bio, calUrl, portrait, portraitCaption }: HeroProps): React.JSX.Element {
	return (
		<section className="grid items-center gap-10 pt-10 pb-16 sm:pt-16 lg:grid-cols-12 lg:gap-12 lg:pt-20 lg:pb-24">
			<div className={portrait ? "lg:col-span-7" : "lg:col-span-10"}>
				<p className="rise flex items-center gap-2 text-sm text-muted-foreground" style={{ "--i": 0 } as React.CSSProperties}>
					<span className="relative flex size-2" aria-hidden="true">
						<span className="absolute inline-flex size-full rounded-full bg-sea opacity-50 motion-safe:animate-ping" />
						<span className="relative inline-flex size-2 rounded-full bg-sea" />
					</span>
					{title} · Ghana
				</p>
				<h1
					className="rise mt-6 font-display text-display text-foreground text-balance"
					style={{ "--i": 1 } as React.CSSProperties}
				>
					{headline}
				</h1>
				<p
					className="rise mt-7 max-w-[36rem] text-lead text-muted-foreground text-pretty"
					style={{ "--i": 2 } as React.CSSProperties}
				>
					<span className="text-foreground">I&rsquo;m {name}.</span> {renderBio(bio)}
				</p>
				<div className="rise mt-9 flex flex-wrap gap-3" style={{ "--i": 3 } as React.CSSProperties}>
					<CalBookingModal
						calUrl={calUrl}
						name={name}
						trigger={
							<Button type="button" size="lg">
								Book a call
								<HugeiconsIcon
									icon={ArrowRight01Icon}
									size={18}
									strokeWidth={1.8}
									aria-hidden="true"
									className="transition-transform group-hover/btn:translate-x-0.5"
								/>
							</Button>
						}
					/>
					<Button asChild variant="outline" size="lg">
						<Link href="/work">See my work</Link>
					</Button>
				</div>
			</div>

			{portrait && (
				<figure className="rise relative lg:col-span-5" style={{ "--i": 2 } as React.CSSProperties}>
					<div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-raised">
						<Image
							src={portrait}
							alt={`${name}${portraitCaption ? `, ${portraitCaption.charAt(0).toLowerCase()}${portraitCaption.slice(1)}` : ""}`}
							fill
							priority
							sizes="(max-width: 1024px) 100vw, 36vw"
							className="object-cover"
						/>
					</div>
					{portraitCaption && (
						<figcaption className="absolute bottom-4 left-4 rounded-full bg-background/85 px-3.5 py-1.5 text-xs text-foreground backdrop-blur-md">
							{portraitCaption}
						</figcaption>
					)}
				</figure>
			)}
		</section>
	)
}
