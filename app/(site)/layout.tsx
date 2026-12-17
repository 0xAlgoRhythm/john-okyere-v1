import type React from "react"
import { Menu } from "@/components/sections/menu"
import { SystemBar } from "@/components/sections/system-bar"
import { ImageViewer } from "@/components/shells/image-viewer"
import { Footer } from "@/components/ui/footer"
import { MouseGlow } from "@/components/ui/mouse-glow"
import { SystemLoader } from "@/components/ui/system-loader"
import { ShellProvider } from "@/components/providers/shell-provider"
import ClientDither from "@/components/dither/client-dither"
import { getSiteSettings } from "@/lib/content/queries"

/** JSON for an inline <script>: escape "<" so DB content can't close the tag early. */
function jsonLd(value: unknown): string {
	return JSON.stringify(value).replace(/</g, "\\u003c")
}

export default async function SiteLayout({
	children,
}: Readonly<{
	children: React.ReactNode
}>): Promise<React.JSX.Element> {
	const siteConfig = await getSiteSettings()
	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: jsonLd({
						"@context": "https://schema.org",
						"@type": "Person",
						name: siteConfig.name,
						url: siteConfig.url,
						image: siteConfig.ogImage,
						sameAs: [
							siteConfig.links.github,
							siteConfig.links.twitter,
							siteConfig.links.linkedin,
						],
						jobTitle: "Software & AI Engineer",
						worksFor: {
							"@type": "Organization",
							name: "Self-Employed",
						},
						description: siteConfig.description,
					}),
				}}
			/>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: jsonLd({
						"@context": "https://schema.org",
						"@type": "WebSite",
						name: siteConfig.name,
						url: siteConfig.url,
						description: siteConfig.description,
					}),
				}}
			/>
			<SystemLoader />
			<MouseGlow />
			<ClientDither />
			<Menu links={siteConfig.links} />
			<ShellProvider />
			<div className="relative mx-auto min-h-screen max-w-[52rem] border-x border-border bg-background/[0.94] shadow-[0_0_80px_-20px_rgb(0_0_0/0.45)]">
				<SystemBar />
				<main className="w-full flex-1 pt-4 pb-4 sm:pt-6 sm:pb-6">{children}</main>
				<Footer links={siteConfig.links} />
			</div>
			<ImageViewer />
		</>
	)
}
