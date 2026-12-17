"use client"
import React from "react"

import { ArrowUpRight03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { Writing as WritingEntry } from "@/lib/content/queries"
import Link from "next/link"
import { SectionContent, SectionGrid, SectionLink, SectionTitle } from "@/components/ui/section-grid"

function formatDate(date: Date): string {
	return Intl.DateTimeFormat("en-US", {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
	}).format(date)
}

interface WritingProps {
	posts: WritingEntry[]
}

export function Writing({ posts }: WritingProps) {
	const sortedPosts = [...posts]
		.sort(
			(a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
		)
	const recentPosts = sortedPosts.slice(0, 5)

	if (recentPosts.length === 0) return null

	return (
		<SectionGrid>
			<SectionTitle intro="What I learn while building, written down." action={<SectionLink href="/writing">All posts</SectionLink>}>
				Notes from the build.
			</SectionTitle>
			<SectionContent>
				<ul className="overflow-hidden rounded-2xl border border-border bg-card divide-y divide-border">
					{recentPosts.map((post) => (
						<li key={post.slug}>
							<Link
								href={`/writing/${post.slug}`}
								className="group flex items-baseline justify-between gap-4 px-5 py-4 transition-colors hover:bg-raised focus-visible:outline-none focus-visible:bg-raised"
							>
								<h3 className="text-item-title font-medium text-foreground">{post.title}</h3>
								<span className="flex shrink-0 items-center gap-2 font-mono text-small text-muted-foreground tabular-nums">
									<time dateTime={post.date}>{formatDate(new Date(post.date))}</time>
									<HugeiconsIcon
										icon={ArrowUpRight03Icon}
										size={14}
										strokeWidth={2}
										aria-hidden="true"
										className="transition-[color,transform] group-hover:text-gold group-hover:-translate-y-0.5"
									/>
								</span>
							</Link>
						</li>
					))}
				</ul>
			</SectionContent>
		</SectionGrid>
	)
}
