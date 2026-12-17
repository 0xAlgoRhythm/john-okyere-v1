import { ArrowUpRight03Icon, Mail01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import type { SiteSettings } from "@/lib/content/site-settings"

interface FooterProps {
	links: SiteSettings["links"]
}

const linkClass =
	"inline-flex items-center gap-1 rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function Footer({ links }: FooterProps): React.JSX.Element {
	const profiles = [
		{ label: "GitHub", href: links.github },
		{ label: "LinkedIn", href: links.linkedin },
		{ label: "X", href: links.twitter },
		{ label: "Telegram", href: links.telegram },
		{ label: "Résumé", href: links.resume },
	].filter((p) => Boolean(p.href))

	return (
		<footer className="mt-8 border-t border-border">
			<div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16">
				<div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
					<p className="font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-light leading-tight tracking-[-0.04em] text-foreground text-balance">
						Let&rsquo;s build something together.
					</p>
					<div className="flex flex-wrap gap-3">
						<Button asChild size="lg">
							<Link href="/contact">Get in touch</Link>
						</Button>
						<Button asChild variant="outline" size="lg">
							<a href={links.email}>
								<HugeiconsIcon icon={Mail01Icon} size={18} strokeWidth={1.8} aria-hidden="true" />
								Email me
							</a>
						</Button>
					</div>
				</div>

				<div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
					<ul className="flex flex-wrap gap-x-6 gap-y-2">
						{profiles.map((p) => (
							<li key={p.label}>
								<a href={p.href} target="_blank" rel="noopener noreferrer" className={linkClass}>
									{p.label}
									<HugeiconsIcon icon={ArrowUpRight03Icon} size={14} strokeWidth={1.8} aria-hidden="true" />
								</a>
							</li>
						))}
					</ul>
					<p className="text-muted-foreground">
						© 2026 John Okyere · Original template by{" "}
						<a href="https://github.com/samueldanso" target="_blank" rel="noopener noreferrer" className={linkClass}>
							Samuel Danso
						</a>
					</p>
				</div>
			</div>
		</footer>
	)
}
