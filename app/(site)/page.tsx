import { About } from "@/components/sections/about"
import { Awards } from "@/components/sections/awards"
import { Experience } from "@/components/sections/experience"
import { Header } from "@/components/sections/header"
import { Highlights } from "@/components/sections/highlights"
import { Research } from "@/components/sections/research"
import { SelectedWork } from "@/components/sections/selected-work"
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

	return (
		<div className="px-4 sm:px-6 md:px-10 space-y-8 md:space-y-12">
			<Header name={siteConfig.name} title={siteConfig.title} isActive={true} links={siteConfig.links} />
			<About
				email={siteConfig.links.email}
				calUrl={siteConfig.links.cal}
				name={siteConfig.name}
				bio={siteConfig.about.bio}
				highlightLabel={siteConfig.about.highlightLabel}
				highlightQuote={siteConfig.about.highlightQuote}
			/>
			<SelectedWork projects={works} />
			<Experience experiences={experiences} />
			<Writing posts={writings} />
			<Research research={research} />
			<Awards awards={awards} />
			<Highlights highlights={highlights} />
		</div>
	)
}
