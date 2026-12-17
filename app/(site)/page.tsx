import { Awards } from "@/components/sections/awards"
import { ContactSection } from "@/components/sections/contact-section"
import { Experience } from "@/components/sections/experience"
import { Hero } from "@/components/sections/hero"
import { Highlights } from "@/components/sections/highlights"
import { Research } from "@/components/sections/research"
import { Services } from "@/components/sections/services"
import { SelectedWork } from "@/components/sections/selected-work"
import { StatsStrip } from "@/components/sections/stats-strip"
import { Writing } from "@/components/sections/writing"
import {
	getAwards,
	getExperiences,
	getHighlights,
	getResearch,
	getSiteSettings,
	getWorks,
	getWritings,
} from "@/lib/content/queries"
import { parseServices } from "@/lib/content/services"

/** Unique technologies across all projects, in first-seen order. */
function collectSkills(stacks: (string[] | null | undefined)[], limit = 18): string[] {
	const seen = new Map<string, string>()
	for (const stack of stacks) {
		for (const tag of stack ?? []) {
			const key = tag.trim().toLowerCase()
			if (key && !seen.has(key)) seen.set(key, tag.trim())
		}
	}
	return [...seen.values()].slice(0, limit)
}

export default async function Home() {
	const [siteConfig, works, experiences, writings, research, awards, highlights] = await Promise.all([
		getSiteSettings(),
		getWorks(),
		getExperiences(),
		getWritings(),
		getResearch(),
		getAwards(),
		getHighlights(),
	])

	const stats = [
		{ value: String(works.length), label: "Projects built" },
		{ value: String(experiences.length), label: "Roles and fellowships" },
		{ value: String(awards.length), label: "Awards and placements" },
		{ value: String(highlights.length), label: "Talks and events" },
	].filter((s) => s.value !== "0")

	return (
		<div className="mx-auto max-w-6xl px-5 sm:px-8">
			<Hero
				name={siteConfig.name}
				title={siteConfig.title}
				headline={siteConfig.about.headline}
				bio={siteConfig.about.bio}
				calUrl={siteConfig.links.cal}
				links={siteConfig.links}
				availability={siteConfig.about.availability}
				portrait={siteConfig.about.portrait}
				portraitCaption={siteConfig.about.portraitCaption}
			/>
			<StatsStrip stats={stats} skills={collectSkills(works.map((w) => w.stack))} />
			<div className="mt-16 sm:mt-24">
				<Services services={parseServices(siteConfig.about.services)} />
				<SelectedWork projects={works} />
				<Experience experiences={experiences} />
				<Highlights highlights={highlights} />
				<Writing posts={writings} />
				<Research research={research} />
				<Awards awards={awards} />
				<div className="reveal border-t border-border py-16 sm:py-24">
					<ContactSection name={siteConfig.name} links={siteConfig.links} />
				</div>
			</div>
		</div>
	)
}
