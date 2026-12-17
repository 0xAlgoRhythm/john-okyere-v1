"use client"

import { ArrowDown01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { AnimatePresence, motion } from "framer-motion"
import Image from "next/image"
import Link from "next/link"
import React, { useState } from "react"
import type { Experience as ExperienceEntry } from "@/lib/content/queries"
import { cn } from "@/lib/utils"
import { SectionGrid, SectionTitle, SectionContent } from "@/components/ui/section-grid"
import { useI18n } from "@/components/i18n/provider"

const COMPANY_ICONS: Record<string, string> = {
	Necta: "/icons/necta-icon.svg",
}

function CompanyIcon({ company, href }: { company: string; href?: string }) {
	const iconSrc = COMPANY_ICONS[company]

	const content = iconSrc ? (
		<Image
			src={iconSrc}
			alt={company}
			width={20}
			height={20}
			className="size-4 rounded-sm object-contain"
		/>
	) : (
		<span className="text-caption font-title font-bold text-foreground">
			{company.charAt(0)}
		</span>
	)

	const containerClass =
		"size-9 rounded-md border border-border bg-raised flex items-center justify-center shrink-0 transition-colors duration-200"

	if (href) {
		return (
			<Link
				href={href}
				target="_blank"
				rel="noopener noreferrer"
				className={cn(containerClass, "hover:border-gold/60")}
				onClick={(e) => e.stopPropagation()}
			>
				{content}
			</Link>
		)
	}

	return <div className={containerClass}>{content}</div>
}

interface ExperienceCardProps {
	role: string
	company: string
	companyHref?: string
	year: string
	bullets?: string[]
	isFirst: boolean
	isLast: boolean
}

const ExperienceCard = React.memo(function ExperienceCard({
	role,
	company,
	companyHref,
	year,
	bullets,
	isFirst,
	isLast,
}: ExperienceCardProps) {
	const hasBullets = Boolean(bullets && bullets.length > 0)
	const [isOpen, setIsOpen] = useState<boolean>(!!isFirst && !!hasBullets)
	const [isPending, startTransition] = React.useTransition()

	return (
		<div className={cn("flex gap-4 group/card py-1", isPending && "opacity-80")}>
			<div className="flex flex-col items-center">
				<CompanyIcon company={company} href={companyHref} />
				{!isLast && <div className="w-px bg-border flex-1 min-h-[1.5rem] mt-2" aria-hidden="true" />}
			</div>

			<div className="flex-1 flex flex-col min-w-0">
				<button
					type="button"
					disabled={!hasBullets}
					aria-expanded={hasBullets ? isOpen : undefined}
					className={cn(
						"group/btn -mx-2 -mt-1 mb-1 flex w-[calc(100%+1rem)] flex-col gap-0.5 rounded-md px-2 py-1.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
						hasBullets ? "cursor-pointer hover:bg-raised" : "cursor-default",
					)}
					onClick={(e) => {
						if (!hasBullets) return
						e.preventDefault()
						// Use startTransition to keep the UI responsive during height: "auto" calculations
						startTransition(() => {
							setIsOpen((prev) => !prev)
						})
					}}
				>
					<div className="flex items-baseline justify-between gap-4">
						<h3 className="text-item-title font-title font-semibold text-foreground">{company}</h3>
						<span className="font-mono text-small text-muted-foreground shrink-0 tabular-nums">{year}</span>
					</div>
					<div className="flex items-center justify-between gap-4">
						<span className="text-caption font-sans text-muted-foreground">{role}</span>
						{hasBullets && (
							<HugeiconsIcon
								icon={ArrowDown01Icon}
								size={16}
								strokeWidth={2}
								aria-hidden="true"
								className={cn("shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-180")}
							/>
						)}
					</div>
				</button>

				<AnimatePresence initial={false}>
					{isOpen && hasBullets && (
						<motion.div
							initial={{ height: 0, opacity: 0 }}
							animate={{ height: "auto", opacity: 1 }}
							exit={{ height: 0, opacity: 0 }}
							transition={{ duration: 0.15, ease: [0.33, 1, 0.68, 1] }}
							className="overflow-hidden"
						>
							<ul className="mt-1 mb-4 space-y-2 rounded-xl border border-border bg-card p-4">
								{[...new Set(bullets ?? [])].map((bullet: string) => (
									<li
										key={bullet}
										className="text-caption font-sans text-muted-foreground flex gap-3"
									>
										<span className="mt-[0.55em] size-1 shrink-0 rounded-full bg-gold" aria-hidden="true" />
										{bullet}
									</li>
								))}
							</ul>
						</motion.div>
					)}
				</AnimatePresence>
			</div>
		</div>
	)
})

/** Sort key from the start of a range like "06/2024 - 08/2024" or "2023 - Present". */
function startKey(range: string): number {
	const start = range.split(/\s+-\s+/)[0] ?? ""
	const match = start.match(/(?:(\d{1,2})\/)?(\d{4})/)
	if (!match) return 0
	return Number(match[2]) * 100 + Number(match[1] ?? 0)
}

interface ExperienceProps {
	experiences: ExperienceEntry[]
}

export function Experience({ experiences: entries }: ExperienceProps): React.JSX.Element {
	const { t } = useI18n()
	const experiences = React.useMemo(() => {
		return [...entries].sort((a, b) => startKey(b.year) - startKey(a.year))
	}, [entries])

	return (
		<SectionGrid id="about">
			<SectionTitle intro={t.home.experienceIntro}>{t.home.experienceTitle}</SectionTitle>
			<SectionContent>
				<div className="flex flex-col">
					{experiences.map((experience, index: number) => (
						<ExperienceCard
							key={`${experience.year}-${experience.company}`}
							role={experience.role}
							company={experience.company}
							companyHref={experience.companyHref || undefined}
							year={experience.year}
							bullets={experience.bullets}
							isFirst={index === 0}
							isLast={index === experiences.length - 1}
						/>
					))}
				</div>
			</SectionContent>
		</SectionGrid>
	)
}
