"use client"

import { ArrowUpRight03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { Work } from "@/lib/content/queries"
import Image from "next/image"
import { SectionContent, SectionGrid, SectionLink, SectionTitle } from "@/components/ui/section-grid"

function getStatus(raw: string): { label: string; dot: string } {
	const s = (raw || "live").toLowerCase()
	if (s.includes("archived")) return { label: "Archived", dot: "bg-muted-foreground" }
	if (s.includes("wip") || s.includes("progress")) return { label: "In progress", dot: "bg-iris" }
	if (s === "live") return { label: "Live", dot: "bg-sea" }
	return { label: raw.charAt(0).toUpperCase() + raw.slice(1), dot: "bg-sea" }
}

interface SelectedWorkProps {
	projects: Work[]
}

export function SelectedWork({ projects }: SelectedWorkProps) {
	const featuredProjects = [...projects].sort((a, b) => a.sort - b.sort).filter((project) => project.featured)

	return (
		<SectionGrid>
			<SectionTitle
				wide
				intro="Products I've designed, built and shipped, from hackathon projects to live platforms."
				action={<SectionLink href="/work">All projects</SectionLink>}
			>
				Things I&rsquo;ve built.
			</SectionTitle>
			<SectionContent wide>
				<ul className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2">
					{featuredProjects.map((project) => {
						const status = getStatus(project.status)
						return (
							<li key={project.slug}>
								<a
									href={project.href}
									target="_blank"
									rel="noopener noreferrer"
									className="group block rounded-[1.5rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
								>
									<div className="relative aspect-[16/10] w-full overflow-hidden rounded-[1.5rem] border border-border bg-raised">
										{project.image && (
											<Image
												src={project.image}
												alt=""
												fill
												sizes="(max-width: 768px) 100vw, 36rem"
												className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
											/>
										)}
										<span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-background/85 px-3 py-1 text-xs text-foreground backdrop-blur-md">
											<span className={`size-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
											{status.label}
										</span>
									</div>
									<div className="mt-5 flex items-start justify-between gap-4">
										<div>
											<h3 className="font-display text-2xl font-normal tracking-[-0.02em] text-foreground">
												{project.title}
											</h3>
											<p className="mt-2 max-w-md text-muted-foreground line-clamp-2">{project.description}</p>
										</div>
										<span className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full border border-input text-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
											<HugeiconsIcon icon={ArrowUpRight03Icon} size={18} strokeWidth={1.8} aria-hidden="true" />
										</span>
									</div>
									{(project.date || (project.stack?.length ?? 0) > 0) && (
										<p className="mt-3 text-sm text-muted-foreground">
											{[project.date, ...(project.stack?.slice(0, 3) ?? [])].filter(Boolean).join("  ·  ")}
										</p>
									)}
								</a>
							</li>
						)
					})}
				</ul>
			</SectionContent>
		</SectionGrid>
	)
}
