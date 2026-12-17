import type { Metadata } from "next"
import Image from "next/image"
import type React from "react"
import { PageHeader } from "@/components/sections/page-parts"
import { JsonLd } from "@/components/seo/json-ld"
import { SubPageNav } from "@/components/ui/sub-page-nav"
import { getSiteSettings } from "@/lib/content/queries"
import { GALLERY_EVENTS, type GalleryEvent } from "@/lib/gallery/events"
import { getDictionary, getI18n, getLocale } from "@/lib/i18n/server"
import { breadcrumbSchema } from "@/lib/seo/json-ld"
import { pageMetadata } from "@/lib/seo/metadata"

export async function generateMetadata(): Promise<Metadata> {
	const locale = await getLocale()
	const t = getDictionary(locale)
	return pageMetadata({
		site: await getSiteSettings(locale),
		locale,
		path: "/gallery",
		title: t.gallery.title,
		description: t.gallery.metaDescription,
	})
}

export default async function GalleryPage(): Promise<React.JSX.Element> {
	const { t, locale } = await getI18n()
	const site = await getSiteSettings(locale)
	const events = GALLERY_EVENTS

	return (
		<div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-16">
			<JsonLd
				data={breadcrumbSchema(site, locale, [
					{ name: t.nav.home, path: "/" },
					{ name: t.gallery.title, path: "/gallery" },
				])}
			/>
			<SubPageNav path={[{ label: t.gallery.title }]} />
			<PageHeader title={t.gallery.title} intro={t.gallery.intro} />
			<p className="mt-6 text-sm text-muted-foreground">{t.gallery.note}</p>

			{events.length === 0 ? (
				<p className="py-16 text-muted-foreground">{t.gallery.empty}</p>
			) : (
				<div className="mt-12 space-y-20">
					{events.map((event, index) => (
						<EventSection
							key={event.slug}
							event={event}
							featuredLabel={index === 0 ? t.gallery.featured : undefined}
							photosLabel={t.gallery.photos.replace("{count}", String(event.photos.length))}
						/>
					))}
				</div>
			)}
		</div>
	)
}

function EventSection({
	event,
	featuredLabel,
	photosLabel,
}: {
	event: GalleryEvent
	featuredLabel?: string
	photosLabel: string
}): React.JSX.Element {
	const meta = [event.when, event.where].filter(Boolean).join(" · ")
	return (
		<section aria-labelledby={`event-${event.slug}`} className="space-y-6">
			<header className="space-y-2">
				{featuredLabel && (
					<p className="text-xs uppercase tracking-[0.14em] text-muted-foreground">{featuredLabel}</p>
				)}
				<h2 id={`event-${event.slug}`} className="font-display text-3xl font-light tracking-[-0.02em] text-foreground text-pretty">
					{event.href ? (
						<a href={event.href} target="_blank" rel="noopener noreferrer" className="hover:text-foreground/80">
							{event.title}
						</a>
					) : (
						event.title
					)}
				</h2>
				{meta && <p className="text-sm text-muted-foreground">{meta}</p>}
				<p className="max-w-2xl text-muted-foreground text-pretty">{event.summary}</p>
				<p className="text-xs text-muted-foreground">{photosLabel}</p>
			</header>
			<ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{event.photos.map((p, i) => (
					<li key={p.file} className="overflow-hidden rounded-xl bg-muted">
						<Image
							src={`/gallery/${p.file}`}
							alt={p.alt}
							width={p.width}
							height={p.height}
							sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 92vw"
							className="h-auto w-full object-cover"
							loading={featuredLabel && i < 3 ? "eager" : "lazy"}
						/>
					</li>
				))}
			</ul>
		</section>
	)
}
