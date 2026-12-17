"use client"
import { Calendar03Icon, Mail01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type React from "react"
import { CalBookingModal } from "@/components/sections/cal-booking-modal"
import { Button } from "@/components/ui/button"
import { SectionContent, SectionGrid } from "@/components/ui/section-grid"

interface AboutProps {
	email: string
	calUrl: string
	name: string
	bio: string
	highlightLabel: string
	highlightQuote: string
}

/** Renders **highlighted** words from the admin-edited bio (text only, never HTML). */
function renderBio(bio: string): React.ReactNode[] {
	return bio.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
		part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
			// biome-ignore lint/suspicious/noArrayIndexKey: static split of one string
			<span key={i} className="text-foreground font-medium">
				{part.slice(2, -2)}
			</span>
		) : (
			part
		),
	)
}

export function About({ email, calUrl, name, bio, highlightLabel, highlightQuote }: AboutProps) {
	return (
		<SectionGrid className="pt-0 pb-2">
			<SectionContent className="space-y-6">
				<div className="flex flex-col gap-6">
					<div className="text-body text-muted-foreground text-pretty space-y-4 max-w-[62ch]">
						<p>{renderBio(bio)}</p>

						<div className="flex flex-wrap items-center gap-3 pt-2">
							{/* Cal.com booking modal: opens an inline calendar picker */}
							<CalBookingModal
								calUrl={calUrl}
								name={name}
								trigger={
									<Button type="button" size="lg" id="book-call-trigger">
										<HugeiconsIcon icon={Calendar03Icon} size={18} strokeWidth={2} aria-hidden="true" />
										Book a call
									</Button>
								}
							/>
							<Button asChild variant="outline" size="lg">
								<a href={email}>
									<HugeiconsIcon icon={Mail01Icon} size={18} strokeWidth={2} aria-hidden="true" />
									Email me
								</a>
							</Button>
						</div>
					</div>

					{highlightLabel && (
						<figure className="relative max-w-xl rounded-lg border border-border bg-card/80 py-3.5 pl-5 pr-4 before:absolute before:inset-y-3 before:left-0 before:w-[3px] before:rounded-full before:bg-gold">
							<figcaption className="flex items-center gap-2 mb-1 text-caption text-sea">
								<span className="size-1.5 rounded-full bg-sea" aria-hidden="true" />
								<span>{highlightLabel}</span>
							</figcaption>
							{highlightQuote && (
								<blockquote className="text-body text-foreground/85 text-pretty">
									&ldquo;{highlightQuote}&rdquo;
								</blockquote>
							)}
						</figure>
					)}
				</div>
			</SectionContent>
		</SectionGrid>
	)
}
