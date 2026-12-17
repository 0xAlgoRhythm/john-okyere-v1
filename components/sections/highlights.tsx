"use client"

import Autoplay from "embla-carousel-autoplay"
import Image from "next/image"
import React, { useState } from "react"
import {
	Carousel,
	CarouselContent,
	CarouselItem,
} from "@/components/ui/carousel"
import { useImageStore } from "@/lib/store/use-image"
import { cn } from "@/lib/utils"
import { SectionGrid, SectionTitle, SectionContent } from "@/components/ui/section-grid"
import type { Highlight } from "@/lib/content/queries"


const HighlightImage = React.memo(function HighlightImage({ 
	src, 
	alt, 
	index 
}: { 
	src: string; 
	alt: string; 
	index: number 
}) {
	const [isLoading, setIsLoading] = useState(true)
	// Use selective selectors to prevent re-rendering when other store values change
	const setSelectedImage = useImageStore((state) => state.setSelectedImage)
	const setDialogOpen = useImageStore((state) => state.setDialogOpen)
	const [isPending, startTransition] = React.useTransition()

	function handleClick() {
		// Use startTransition to defer the heavy Dialog opening logic
		startTransition(() => {
			setSelectedImage(src, alt)
			setDialogOpen(true)
		})
	}

	return (
		<button
			type="button"
			className={cn(
				"w-full bezel group/img bg-background/50 overflow-hidden cursor-pointer hover:border-cyan-500/50 transition-colors duration-300 outline-none",
				isPending && "opacity-70"
			)}
			onClick={handleClick}
			aria-label={`View ${alt}`}
		>
			<div className="absolute top-2 right-2 z-10 font-mono text-[8px] text-foreground/80 bg-background px-1 py-0.5 bezel shadow-sm">
				IMG_{index.toString().padStart(3, "0")}
			</div>
			<div className="relative w-full h-auto aspect-[4/3] overflow-hidden">
				<Image
					src={src}
					alt={alt}
					width={600} // Reduced from 800 for better performance in grid/carousel
					height={450}
					className="w-full h-full object-cover grayscale group-hover/img:grayscale-0 group-hover/img:scale-105 transition-[transform,filter] duration-700 will-change-transform"
					style={{
						WebkitFilter: isLoading ? "blur(8px)" : "none",
					}}
					onLoad={() => setIsLoading(false)}
				/>
			</div>
		</button>
	)
})

interface HighlightsProps {
	highlights: Highlight[]
}

export const Highlights = React.memo(function Highlights({ highlights }: HighlightsProps) {
	// Limit to top 32 items to maintain performance and avoid INP bottlenecks
	const displayHighlights = highlights.slice(0, 32)

	return (
		<SectionGrid>
			<SectionTitle>Visual_Telemetry_Feed</SectionTitle>
			<SectionContent>
				<div className="bezel bg-accent/5 p-3 sm:p-4">
					<Carousel
						opts={{ align: "start", loop: true }}
						plugins={[Autoplay({ delay: 4000 })]}
					>
						<CarouselContent className="-ml-4">
							{displayHighlights.map((item, index: number) => (
								<CarouselItem
									key={item.id}
									className="pl-4 basis-[85%] sm:basis-[60%]"
								>
									<div className="space-y-3">
										<HighlightImage src={item.image} alt={item.title} index={index} />
										<div className="flex items-start gap-2">
											<span className="font-mono text-[9px] text-cyan-500 mt-1">
												[LOG]
											</span>
											<p className="text-[11px] font-mono leading-relaxed text-muted-foreground line-clamp-2">
												{item.title.toUpperCase()}
											</p>
										</div>
									</div>
								</CarouselItem>
							))}
						</CarouselContent>
					</Carousel>
				</div>
			</SectionContent>
		</SectionGrid>
	)
})
