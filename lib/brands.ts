/**
 * Organisations I have worked, interned or been a fellow with, shown as the
 * logo strip on the home page. To add a logo, drop the file in public/logos and
 * set `logo`; entries without one show the name only.
 */

export interface Brand {
	name: string
	/** File name inside public/logos */
	logo?: string
	/** The logo already contains the name, so do not repeat it */
	wordmark?: boolean
	/** The logo is white only: it is inverted on light backgrounds */
	whiteMark?: boolean
	width?: number
	height?: number
}

export const BRANDS: readonly Brand[] = [
	{ name: "AmaliTech", logo: "amalitech.png", width: 48, height: 48 },
	{ name: "Kayaba Labs", logo: "kayaba-labs.png", width: 200, height: 200 },
	{ name: "Pinnacle Labs", logo: "pinnacle-labs.png", width: 192, height: 192 },
	{ name: "Trestle Academy", logo: "trestle-academy.png", width: 144, height: 144 },
	{ name: "Dev3Pack", logo: "dev3pack.png", width: 135, height: 160 },
	{ name: "Internet Computer", logo: "icp.svg", wordmark: true, width: 2344, height: 272 },
	{ name: "Devconnect", logo: "devconnect.png", wordmark: true, whiteMark: true, width: 222, height: 117 },
	{ name: "CredAxis" },
	{ name: "ETH Enugu" },
	{ name: "Ethereum Ethiopia" },
]
