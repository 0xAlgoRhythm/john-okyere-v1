"use client"

import { CommandIcon as CommandHugeIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { openMenu } from "@/components/sections/menu"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"

const NAV = [
	{ href: "/work", label: "Work" },
	{ href: "/writing", label: "Writing" },
	{ href: "/research", label: "Research" },
	{ href: "/contact", label: "Contact" },
] as const

/** Local time in Accra, where John works (GMT, no daylight saving). */
function accraTime(): string {
	return new Date().toLocaleTimeString("en-GB", {
		timeZone: "Africa/Accra",
		hour: "2-digit",
		minute: "2-digit",
	})
}

export function SystemBar(): React.JSX.Element {
	const pathname = usePathname()
	const [time, setTime] = useState("")

	useEffect(() => {
		setTime(accraTime())
		const interval = setInterval(() => setTime(accraTime()), 30_000)
		return () => clearInterval(interval)
	}, [])

	return (
		<div className="sticky top-0 z-[100] flex w-full items-center justify-between gap-3 border-b border-border bg-background/85 px-4 py-2 backdrop-blur-md">
			<Link
				href="/"
				className="flex shrink-0 items-center gap-2 rounded-sm font-mono text-sm font-bold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
			>
				<span className="size-2 rounded-full bg-gold" aria-hidden="true" />
				okyere<span className="text-muted-foreground">.sys</span>
			</Link>

			<nav aria-label="Main" className="hidden sm:block">
				<ul className="flex items-center gap-1">
					{NAV.map((item) => {
						const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
						return (
							<li key={item.href}>
								<Link
									href={item.href}
									aria-current={active ? "page" : undefined}
									className={cn(
										"rounded-md px-2.5 py-1.5 text-sm font-title transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
										active
											? "bg-raised text-foreground"
											: "text-muted-foreground hover:bg-accent hover:text-foreground",
									)}
								>
									{item.label}
								</Link>
							</li>
						)
					})}
				</ul>
			</nav>

			<div className="flex shrink-0 items-center gap-2">
				{time && (
					<span className="hidden md:inline text-small text-muted-foreground tabular-nums" title="Local time in Accra">
						Accra {time}
					</span>
				)}
				<button
					type="button"
					onClick={openMenu}
					aria-label="Open the command menu"
					className="flex h-8 items-center gap-1 rounded-md border border-border bg-card px-2 text-small text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					<HugeiconsIcon icon={CommandHugeIcon} size={12} strokeWidth={2} aria-hidden="true" />
					<span>K</span>
				</button>
				<ThemeToggle />
			</div>
		</div>
	)
}
