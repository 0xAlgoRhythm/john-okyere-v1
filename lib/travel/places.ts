/**
 * Places on the travel globe (About page). Facts come from the résumé and the
 * site's own story; edit here and push to change them. `home` is where the
 * arcs start. Coordinates are city centres (Brazil: country centre).
 */

export interface TravelPlace {
	id: string
	name: string
	country: string
	lat: number
	lon: number
	when: string
	/** What I did there, short and factual */
	what: string[]
	home?: boolean
	/** Optional photo from public/gallery */
	photo?: string
}

export const TRAVEL_PLACES: readonly TravelPlace[] = [
	{
		id: "ghana",
		name: "Accra, Winneba and Kumasi",
		country: "Ghana",
		lat: 5.6037,
		lon: -0.187,
		when: "Home",
		home: true,
		what: [
			"B.Sc. in ICT Education at the University of Education, Winneba.",
			"Taught ICT and programming at Toase Senior High School, Kumasi.",
			"Ran ICP workshops for 600+ participants at UCC and UEW.",
			"Systems engineer at AmaliTech and technical lead at Kayaba Labs.",
		],
		photo: "uew-talk-1.jpg",
	},
	{
		id: "addis-ababa",
		name: "Addis Ababa",
		country: "Ethiopia",
		lat: 9.03,
		lon: 38.74,
		when: "Jan to Feb 2025",
		what: [
			"Resident fellow at Ethereum Ethiopia, selected from 200+ applicants.",
			"Led an AI carbon credit verification platform that placed top 5 of 40+ projects.",
		],
	},
	{
		id: "enugu",
		name: "Enugu",
		country: "Nigeria",
		lat: 6.4584,
		lon: 7.5464,
		when: "2025",
		what: [
			"Invited talk on zero-knowledge and Web3 engineering for African builders.",
			"Third place on the Avalanche track at the ETH Enugu hackathon.",
		],
	},
	{
		id: "johannesburg",
		name: "Johannesburg",
		country: "South Africa",
		lat: -26.2041,
		lon: 28.0473,
		when: "2025",
		what: ["Spoke on a panel at the Africa Blockchain Summit."],
	},
	{
		id: "buenos-aires",
		name: "Buenos Aires",
		country: "Argentina",
		lat: -34.6037,
		lon: -58.3816,
		when: "Late 2025",
		what: [
			"Devconnect, as one of 20 African scholars of the African Onchain Collective.",
			"ZK scholar and resident fellow with Dev3Pack Global.",
			"Demoed at ETHGlobal Argentina.",
		],
		photo: "devconnect-gate.jpg",
	},
	{
		id: "saint-petersburg",
		name: "Saint Petersburg",
		country: "Russia",
		lat: 59.9311,
		lon: 30.3609,
		when: "October 2026",
		what: [
			"Research scholar at the Russian-African Forum-Contest of Young Scientists, under UNESCO auspices.",
			"Presented our intrusion detection framework for mining IoT and SCADA at Saint Petersburg Mining University, founded in 1773 by decree of Empress Catherine II.",
			"Visited the Sablino Training and Research Site, the university's 14-hectare field station with drilling rigs and well-operation simulators.",
		],
		photo: "russia-award-presentation.jpg",
	},
	{
		id: "mumbai",
		name: "Mumbai",
		country: "India",
		lat: 19.076,
		lon: 72.8777,
		when: "November 2026",
		what: [
			"Devcon 8, as one of 10 African recipients of the African Onchain Collective scholarship.",
			"Volunteered at the event.",
		],
		photo: "devcon8-sign.jpg",
	},
	{
		id: "brazil",
		name: "Brazil",
		country: "Brazil",
		lat: -10.8,
		lon: -53,
		when: "Now",
		what: ["I split my time between Ghana and Brazil."],
	},
]
