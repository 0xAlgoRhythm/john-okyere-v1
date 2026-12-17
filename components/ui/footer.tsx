import { Mail01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import type { SiteSettings } from "@/lib/content/site-settings"

interface FooterProps {
	links: SiteSettings["links"]
}

const linkClass =
	"rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function Footer({ links }: FooterProps): React.JSX.Element {
	return (
		<footer className="border-t border-border bg-card/60 px-4 py-10 sm:px-5">
			<div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
				<div className="space-y-2">
					<p className="font-display text-heading font-bold text-foreground text-balance">Have a role or project in mind?</p>
					<p className="text-caption font-sans text-muted-foreground">I usually reply within a day.</p>
				</div>
				<div className="flex flex-wrap gap-2">
					<Button asChild>
						<a href={links.email}>
							<HugeiconsIcon icon={Mail01Icon} size={16} strokeWidth={2} aria-hidden="true" />
							Email me
						</a>
					</Button>
					<Button asChild variant="outline">
						<Link href="/contact">Contact page</Link>
					</Button>
				</div>
			</div>

			<div className="mt-8 flex flex-col gap-3 border-t border-border pt-5 text-small sm:flex-row sm:items-center sm:justify-between">
				<ul className="flex flex-wrap gap-x-4 gap-y-1">
					<li>
						<a href={links.github} target="_blank" rel="noopener noreferrer" className={linkClass}>
							GitHub
						</a>
					</li>
					<li>
						<a href={links.linkedin} target="_blank" rel="noopener noreferrer" className={linkClass}>
							LinkedIn
						</a>
					</li>
					<li>
						<a href={links.twitter} target="_blank" rel="noopener noreferrer" className={linkClass}>
							X
						</a>
					</li>
					{links.resume && (
						<li>
							<a href={links.resume} target="_blank" rel="noopener noreferrer" className={linkClass}>
								Résumé
							</a>
						</li>
					)}
				</ul>
				<p className="text-muted-foreground">
					© 2026 John Okyere · Original UI by{" "}
					<a href="https://github.com/samueldanso" target="_blank" rel="noopener noreferrer" className={linkClass}>
						Samuel Danso
					</a>
				</p>
			</div>
		</footer>
	)
}
