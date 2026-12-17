"use client"

import { Menu01Icon, Search01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { CalBookingModal } from "@/components/sections/cal-booking-modal"
import { openMenu } from "@/components/sections/menu"
import { ThemeToggle } from "@/components/theme-toggle"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const NAV = [
	{ href: "/about", label: "About" },
	{ href: "/work", label: "Work" },
	{ href: "/writing", label: "Writing" },
	{ href: "/research", label: "Research" },
	{ href: "/contact", label: "Contact" },
] as const

interface SiteNavProps {
	calUrl: string
	name: string
}

export function SiteNav({ calUrl, name }: SiteNavProps): React.JSX.Element {
	const pathname = usePathname()
	const [scrolled, setScrolled] = useState(false)

	useEffect(() => {
		const onScroll = (): void => setScrolled(window.scrollY > 8)
		onScroll()
		window.addEventListener("scroll", onScroll, { passive: true })
		return () => window.removeEventListener("scroll", onScroll)
	}, [])

	return (
		<header
			className={cn(
				"sticky top-0 z-[100] w-full transition-[background-color,border-color] duration-300",
				scrolled ? "border-b border-border bg-background/80 backdrop-blur-xl" : "border-b border-transparent",
			)}
		>
			<div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
				<Link
					href="/"
					className="rounded-full text-[0.9375rem] font-medium tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
				>
					{name}
				</Link>

				<nav aria-label="Main" className="hidden md:block">
					<ul className="flex items-center gap-1">
						{NAV.map((item) => {
							const active = pathname.startsWith(item.href)
							return (
								<li key={item.href}>
									<Link
										href={item.href}
										aria-current={active ? "page" : undefined}
										className={cn(
											"rounded-full px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
											active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
										)}
									>
										{item.label}
									</Link>
								</li>
							)
						})}
					</ul>
				</nav>

				<div className="flex items-center gap-1.5">
					<button
						type="button"
						onClick={openMenu}
						aria-label="Search the site"
						className="hidden h-9 items-center gap-2 rounded-full border border-border px-3 text-sm text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:inline-flex"
					>
						<HugeiconsIcon icon={Search01Icon} size={16} strokeWidth={1.8} aria-hidden="true" />
						Search
						<kbd className="rounded-md border border-border px-1.5 font-sans text-[0.6875rem]">Ctrl K</kbd>
					</button>
					<ThemeToggle />
					<Button
						type="button"
						variant="ghost"
						size="icon"
						className="md:hidden"
						onClick={openMenu}
						aria-label="Open menu"
					>
						<HugeiconsIcon icon={Menu01Icon} size={20} strokeWidth={1.8} aria-hidden="true" />
					</Button>
					<CalBookingModal
						calUrl={calUrl}
						name={name}
						trigger={
							<Button type="button" size="sm" className="h-9 px-4">
								Book a call
							</Button>
						}
					/>
				</div>
			</div>
		</header>
	)
}
