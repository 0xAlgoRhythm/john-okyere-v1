"use client"
import { Calendar03Icon, Mail01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type React from "react"
import { CalBookingModal } from "@/components/sections/cal-booking-modal"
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
					<div className="text-[15px] text-muted-foreground text-pretty space-y-4 max-w-2xl leading-relaxed">
						<p>{renderBio(bio)}</p>

						<div className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-2">
							{/* Cal.com booking modal — opens inline calendar picker on click */}
							<CalBookingModal
								calUrl={calUrl}
								name={name}
								trigger={
									<button
										type="button"
										id="book-call-trigger"
										className="group flex items-center gap-2 text-[11px] font-mono font-bold text-foreground hover:text-cyan-500 transition-all duration-300 cursor-pointer"
									>
										<div className="size-5 bezel flex items-center justify-center bg-accent/5 group-hover:bg-cyan-500/10 group-hover:border-cyan-500/50 transition-all">
											<HugeiconsIcon
												icon={Calendar03Icon}
												size={12}
												strokeWidth={2}
												className="text-muted-foreground group-hover:text-cyan-500"
												aria-hidden="true"
											/>
										</div>
										<span className="border-b border-border group-hover:border-cyan-500/50 uppercase tracking-widest">
											Book_Call
										</span>
									</button>
								}
							/>

							<a
								href={email}
								className="group flex items-center gap-2 text-[11px] font-mono font-bold text-foreground hover:text-emerald-500 transition-all duration-300"
							>
								<div className="size-5 bezel flex items-center justify-center bg-accent/5 group-hover:bg-emerald-500/10 group-hover:border-emerald-500/50 transition-all">
									<HugeiconsIcon
										icon={Mail01Icon}
										size={12}
										strokeWidth={2}
										className="text-muted-foreground group-hover:text-emerald-500"
										aria-hidden="true"
									/>
								</div>
								<span className="border-b border-border group-hover:border-emerald-500/50 uppercase tracking-widest">
									Send_Email
								</span>
							</a>
						</div>
					</div>

					{highlightLabel && (
						<div className="bezel bg-accent/5 p-3 max-w-xl">
							<div className="flex items-center gap-2 mb-1.5 font-mono text-[9px] text-cyan-500">
								<span className="animate-pulse">●</span>
								<span>{highlightLabel}</span>
							</div>
							{highlightQuote && (
								<p className="text-[12px] leading-relaxed italic text-muted-foreground">
									&ldquo;{highlightQuote}&rdquo;
								</p>
							)}
						</div>
					)}
				</div>
			</SectionContent>
		</SectionGrid>
	)
}
