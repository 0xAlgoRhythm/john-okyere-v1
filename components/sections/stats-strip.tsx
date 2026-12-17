import type React from "react"
import { getI18n } from "@/lib/i18n/server"

export interface Stat {
	value: string
	label: string
}

interface StatsStripProps {
	stats: Stat[]
	skills: string[]
}

export async function StatsStrip({ stats, skills }: StatsStripProps): Promise<React.JSX.Element> {
	const { t } = await getI18n()
	return (
		<section aria-label={t.stats.label} className="reveal">
			<dl className="grid grid-cols-2 gap-y-8 border-t border-border pt-10 md:grid-cols-4">
				{stats.map((s) => (
					<div key={s.label}>
						<dd className="font-display text-[clamp(2.5rem,5vw,3.75rem)] font-light leading-none tracking-[-0.04em] text-foreground tabular-nums">
							{s.value}
						</dd>
						<dt className="mt-3 text-sm text-muted-foreground">{s.label}</dt>
					</div>
				))}
			</dl>

			{skills.length > 0 && (
				<div className="marquee relative mt-14 overflow-hidden border-y border-border py-5 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
					<p className="sr-only">
						{t.stats.tools}: {skills.join(", ")}
					</p>
					<div className="marquee-track flex w-max gap-10" aria-hidden="true">
						{[...skills, ...skills].map((skill, i) => (
							<span
								// biome-ignore lint/suspicious/noArrayIndexKey: the list is rendered twice for a seamless loop
								key={`${skill}-${i}`}
								className="flex items-center gap-10 whitespace-nowrap font-display text-xl font-light tracking-tight text-foreground/80 sm:text-2xl"
							>
								{skill}
								<span className="size-1.5 rounded-full bg-sea/70" />
							</span>
						))}
					</div>
				</div>
			)}
		</section>
	)
}
