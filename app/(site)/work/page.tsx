import React from "react"
import {
	ArrowRight02Icon,
	Github01Icon,
	Link01Icon,
} from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { getWorks } from "@/lib/content/queries"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { SubPageNav } from "@/components/ui/sub-page-nav"
import { buttonVariants } from "@/components/ui/button"

export default async function WorkPage() {
	const sortedProjects = [...(await getWorks())]
		.filter((project) => project.featured)
		.sort((a, b) => a.sort - b.sort)

	return (
		<div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-16">
			<section className="pb-10 border-b border-border/40 mb-10">
				<div className="flex items-center justify-between mb-8">
					<SubPageNav path={[{ label: "Work" }]} />
				</div>
				
				<div className="space-y-3">
					<h1 className="font-display text-h2 text-foreground text-balance">
						Work
					</h1>
					<p className="text-body text-muted-foreground max-w-xl">
						A high-density archive of engineered systems, cloud infrastructure, and blockchain protocol research.
					</p>
				</div>
			</section>

			<div className="space-y-12 pb-16">
				{sortedProjects.map((project, index: number) => (
					<div
						key={project.slug}
						className="group grid grid-cols-1 md:grid-cols-12 gap-8 items-start"
					>
						<div className="md:col-span-1 hidden md:flex flex-col items-center gap-2 pt-1 font-mono text-small text-muted-foreground opacity-30">
							<span>{index.toString().padStart(2, "0")}</span>
							<div className="w-px bg-border/40 flex-1 min-h-[100px]" />
						</div>

						<div className="md:col-span-11 grid grid-cols-1 lg:grid-cols-2 gap-8">
							{project.image && (
								<Link
									href={`/work/${project.slug}`}
									className="block rounded-md border border-border bg-accent/5 overflow-hidden hover:border-cyan-500/50 hover:shadow-glow-cyan transition-all duration-500 group/image"
								>
									<Image
										src={project.image}
										alt={project.title}
										width={600}
										height={400}
										className="w-full aspect-video object-cover grayscale group-hover/image:grayscale-0 group-hover/image:scale-105 transition-all duration-700"
									/>
									<div className="p-3 border-t border-border/20 bg-background/50 flex justify-between items-center">
										<span className="font-mono text-small text-cyan-500">
											Preview
										</span>
										<HugeiconsIcon icon={ArrowRight02Icon} size={12} className="text-muted-foreground group-hover/image:text-cyan-500 transition-colors" />
									</div>
								</Link>
							)}

							<div className="flex flex-col space-y-4">
								<div className="space-y-2">
									<div className="flex items-center gap-2 font-mono text-small text-emerald-500">
										<span>STATUS:</span>
										<span className="font-bold">{project.status}</span>
									</div>
									<h2 className="text-heading font-bold text-foreground leading-tight">
										{project.title}
									</h2>
								</div>

								<p className="text-body text-muted-foreground leading-relaxed">
									{project.description}
								</p>

								<div className="flex flex-wrap gap-2">
									{project.stack?.map((tech: string, i: number) => (
										<span
											key={`${tech}-${i}`}
											className="px-2 py-0.5 rounded-md border border-border bg-accent/5 text-small font-mono text-foreground tracking-tight"
										>
											{tech}
										</span>
									))}
								</div>

								<div className="flex items-center gap-4 pt-2">
									<a
										href={project.href}
										target="_blank"
										rel="noopener noreferrer"
										className={buttonVariants({ size: "sm" })}
									>
										Live site
									</a>
									{project.source && (
										<a
											href={project.source}
											target="_blank"
											rel="noopener noreferrer"
											className={buttonVariants({ variant: "outline", size: "sm" })}
										>
											Source code
										</a>
									)}
								</div>
							</div>
						</div>
					</div>
				))}

				{sortedProjects.length === 0 && (
					<div className="rounded-md border border-border p-12 text-center text-muted-foreground font-mono">
						<p>No projects published yet.</p>
					</div>
				)}
			</div>
		</div>
	)
}
