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
			<SectionTitle action={<SectionLink href="/work">All projects</SectionLink>}>Selected work</SectionTitle>
			<SectionContent>
				<ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
					{featuredProjects.map((project) => {
						const status = getStatus(project.status)
						return (
							<li key={project.slug}>
								<a
									href={project.href}
									target="_blank"
									rel="noopener noreferrer"
									className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-gold/50 hover:shadow-[0_12px_32px_-16px_var(--gold)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
								>
									{project.image && (
										<div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-raised">
											<Image
												src={project.image}
												alt=""
												fill
												sizes="(max-width: 768px) 100vw, 26rem"
												className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
											/>
										</div>
									)}
									<div className="flex flex-1 flex-col gap-2 p-4">
										<div className="flex items-center justify-between gap-3">
											<h3 className="text-item-title font-title font-semibold text-foreground">{project.title}</h3>
											<HugeiconsIcon
												icon={ArrowUpRight03Icon}
												size={18}
												strokeWidth={2}
												aria-hidden="true"
												className="shrink-0 text-muted-foreground transition-[color,transform] group-hover:text-gold group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
											/>
										</div>
										<p className="text-caption font-sans text-muted-foreground line-clamp-2">{project.description}</p>
										<div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
											<span className="inline-flex items-center gap-1.5 rounded-full bg-sea/10 px-2 py-0.5 text-small text-sea">
												<span className={`size-1.5 rounded-full ${status.dot}`} aria-hidden="true" />
												{status.label}
											</span>
											{project.date && <span className="text-small text-muted-foreground">{project.date}</span>}
											{project.stack?.slice(0, 3).map((tag: string) => (
												<span
													key={tag}
													className="rounded-full border border-border bg-raised px-2 py-0.5 text-small text-muted-foreground"
												>
													{tag}
												</span>
											))}
										</div>
									</div>
								</a>
							</li>
						)
					})}
				</ul>
			</SectionContent>
		</SectionGrid>
	)
}
