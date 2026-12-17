import React from "react"
import { Github01Icon, GlobalIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { getWork, getWorks } from "@/lib/content/queries"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { MDX } from "@/components/mdx"

import { SubPageNav } from "@/components/ui/sub-page-nav"
import { buttonVariants } from "@/components/ui/button"

interface WorkPageProps {
	params: Promise<{ slug: string }>
}

export async function generateMetadata({
	params,
}: WorkPageProps): Promise<Metadata> {
	const { slug } = await params
	const project = await getWork(slug)
	if (!project) return { title: "Work Not Found" }
	return {
		title: { absolute: project.title },
		description: project.description,
	}
}

export default async function WorkDetailPage({ params }: WorkPageProps) {
	const { slug } = await params
	const all = await getWorks()
	const index = all.findIndex((p) => p.slug === slug)
	if (index === -1) return notFound()
	const project = all[index]
	const prev = index > 0 ? all[index - 1] : null
	const next = index < all.length - 1 ? all[index + 1] : null

	return (
		<div className="px-6 md:px-10 py-6 md:py-8">
			<section className="pb-10 mb-10">
				<div className="flex items-center justify-between mb-8">
					<SubPageNav 
						path={[
							{ label: "Work", href: "/work" },
							{ label: project.title.toUpperCase().replace(/\s+/g, "_") }
						]} 
					/>
				</div>

				{project.image && (
					<div className="rounded-md border border-border bg-accent/5 overflow-hidden mb-12">
						<div className="p-2 border-b border-border/20 bg-background/50 flex items-center gap-2">
							<div className="flex gap-1">
								<div className="size-1.5 rounded-full bg-red-500/50" />
								<div className="size-1.5 rounded-full bg-amber-500/50" />
								<div className="size-1.5 rounded-full bg-emerald-500/50" />
							</div>
							<span className="font-mono text-small text-muted-foreground ml-2">
								Preview
							</span>
						</div>
						<Image
							src={project.image}
							alt={project.title}
							width={1200}
							height={675}
							className="w-full h-auto object-cover grayscale-[0.5] hover:grayscale-0 transition-all duration-700"
							priority
						/>
					</div>
				)}

				<div className="grid grid-cols-1 md:grid-cols-12 gap-10">
					<div className="md:col-span-8 space-y-8">
						<div className="space-y-4">
							<div className="flex items-center gap-3 font-mono text-small text-emerald-500">
								<span className="animate-pulse">●</span>
								<span className="tracking-[0.2em]">Status: {project.status}</span>
							</div>
							<h1 className="text-heading md:text-[48px] font-bold tracking-tight text-foreground leading-tight">
								{project.title}
							</h1>
							<p className="text-body text-muted-foreground leading-relaxed max-w-2xl">
								{project.description}
							</p>
						</div>

						{project.body && (
							<div className="prose prose-zinc dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight">
								<MDX source={project.body} />
							</div>
						)}
					</div>

					<div className="md:col-span-4 space-y-10">
						<div className="rounded-md border border-border bg-accent/5 p-6 space-y-8">
							{project.timeline && (
								<div className="space-y-2">
									<h3 className="font-mono text-small text-muted-foreground opacity-50">
										# Timeline
									</h3>
									<p className="text-body font-bold text-foreground font-mono">{project.timeline}</p>
								</div>
							)}
							
							{project.role && (
								<div className="space-y-2">
									<h3 className="font-mono text-small text-muted-foreground opacity-50">
										# Capacity
									</h3>
									<p className="text-body font-bold text-foreground font-mono">{project.role}</p>
								</div>
							)}

							{project.stack && project.stack.length > 0 && (
								<div className="space-y-3">
									<h3 className="font-mono text-small text-muted-foreground opacity-50">
										Built with
									</h3>
									<div className="flex flex-wrap gap-2">
										{project.stack.map((tech: string) => (
											<span
												key={tech}
												className="px-2 py-0.5 rounded-md border border-border bg-background text-small font-mono text-foreground "
											>
												{tech}
											</span>
										))}
									</div>
								</div>
							)}

							<div className="space-y-4 pt-4 border-t border-border/20">
								<h3 className="font-mono text-small text-muted-foreground opacity-50">
									Links
								</h3>
								<div className="flex flex-col gap-3">
									{project.href && (
										<a
											href={project.href}
											target="_blank"
											rel="noopener noreferrer"
											className={buttonVariants({ className: "w-full" })}
										>
											<HugeiconsIcon icon={GlobalIcon} size={14} />
											<span>Visit live site</span>
										</a>
									)}
									{project.source && (
										<a
											href={project.source}
											target="_blank"
											rel="noopener noreferrer"
											className={buttonVariants({ variant: "outline", className: "w-full" })}
										>
											<HugeiconsIcon icon={Github01Icon} size={14} />
											<span>View source</span>
										</a>
									)}
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{(prev || next) && (
				<div className="mt-16 pt-10 border-t border-border/40">
					<div className="grid grid-cols-2 gap-4">
						{prev ? (
							<Link
								href={`/work/${prev.slug}`}
								className="rounded-md border border-border bg-accent/5 p-4 hover:border-cyan-500/50 transition-all group"
							>
								<span className="font-mono text-small text-muted-foreground block mb-1 opacity-50">
									&larr; Previous
								</span>
								<span className="text-caption font-bold text-foreground group-hover:text-cyan-500 transition-colors">
									{prev.title}
								</span>
							</Link>
						) : <div />}
						{next && (
							<Link
								href={`/work/${next.slug}`}
								className="rounded-md border border-border bg-accent/5 p-4 hover:border-cyan-500/50 transition-all group text-right"
							>
								<span className="font-mono text-small text-muted-foreground block mb-1 opacity-50">
									Next &rarr;
								</span>
								<span className="text-caption font-bold text-foreground group-hover:text-cyan-500 transition-colors">
									{next.title}
								</span>
							</Link>
						)}
					</div>
				</div>
			)}
		</div>
	)
}
