"use client"
import { useState, useEffect } from "react"
import { motion } from "framer-motion"

import { GithubIcon, NewTwitterIcon, Linkedin01Icon, TelegramIcon, Mail01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { SiteSettings } from "@/lib/content/site-settings"
import { CommandLine } from "@/components/ui/command-line"

interface HeaderProps {
	name: string
	title: string
	isActive: boolean
	links: SiteSettings["links"]
}

function socialLinks(links: SiteSettings["links"]) {
	return [
		{ icon: GithubIcon, href: links.github, label: "GitHub" },
		{ icon: NewTwitterIcon, href: links.twitter, label: "X" },
		{ icon: Linkedin01Icon, href: links.linkedin, label: "LinkedIn" },
		{ icon: TelegramIcon, href: links.telegram, label: "Telegram" },
		{ icon: Mail01Icon, href: links.email, label: "Email" },
	]
}

function useTypewriter(text: string, speed = 28) {
	const [displayed, setDisplayed] = useState("")
	const [done, setDone] = useState(false)

	useEffect(() => {
		setDisplayed("")
		setDone(false)
		let i = 0
		const interval = setInterval(() => {
			i++
			setDisplayed(text.slice(0, i))
			if (i >= text.length) {
				clearInterval(interval)
				setDone(true)
			}
		}, speed)
		return () => clearInterval(interval)
	}, [text, speed])

	return { displayed, done }
}

export function Header({ name, title, isActive, links }: HeaderProps) {
	const { displayed, done } = useTypewriter(title, 28)

	return (
		<header className="flex flex-col items-start gap-1 pb-4 pt-2 sm:pt-6">
			<motion.div
				initial={{ opacity: 0, y: 8 }}
				animate={{ opacity: 1, y: 0 }}
				transition={{ duration: 0.4, ease: "easeOut" }}
				className="flex flex-col items-start gap-3 w-full"
			>
				{isActive && (
					<div className="inline-flex items-center gap-2 rounded-full border border-sea/30 bg-sea/10 px-3 py-1">
						<span className="relative flex size-2" aria-hidden="true">
							<span className="absolute inline-flex size-full rounded-full bg-sea opacity-60 motion-safe:animate-ping" />
							<span className="relative inline-flex size-2 rounded-full bg-sea" />
						</span>
						<span className="text-caption text-sea">Open to opportunities</span>
					</div>
				)}

				<h1 className="font-display text-display font-bold text-foreground text-balance">{name}</h1>

				<p className="font-mono text-[0.9375rem] text-muted-foreground min-h-[1.5em]">
					<span className="text-gold mr-2" aria-hidden="true">&gt;</span>
					<span className="sr-only">{title}</span>
					<span aria-hidden="true">{displayed}</span>
					{!done && (
						<span
							className="inline-block w-[2px] h-[1em] bg-gold ml-0.5 animate-caret-blink align-middle"
							aria-hidden="true"
						/>
					)}
				</p>

				<div className="mt-1 w-full max-w-md">
					<CommandLine />
				</div>
			</motion.div>

			<ul className="flex items-center gap-2 mt-4" aria-label="Profiles">
				{socialLinks(links).map((link) => (
					<li key={link.label}>
						<a
							href={link.href}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={link.label}
							title={link.label}
							className="size-9 rounded-md border border-border bg-card flex items-center justify-center text-muted-foreground transition-colors duration-150 hover:text-foreground hover:border-foreground/40 hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
						>
							<HugeiconsIcon icon={link.icon} size={16} strokeWidth={2} aria-hidden="true" />
						</a>
					</li>
				))}
			</ul>
		</header>
	)
}
