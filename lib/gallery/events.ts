/**
 * Event photos for /gallery. The image files live in public/gallery (resized
 * copies of the originals). To add an event: add its photos to public/gallery,
 * then add an entry here and push. Dates and places are shown only when set.
 */

export interface GalleryPhoto {
	/** File name inside public/gallery */
	file: string;
	width: number;
	height: number;
	/** Short, factual description for screen readers and captions */
	alt: string;
}

export interface GalleryEvent {
	slug: string;
	title: string;
	/** Free text, e.g. "2026" or "October 2026" */
	when?: string;
	where?: string;
	/** What I did there, in one or two plain sentences */
	summary: string;
	/** Optional link to the event's own page or the official write-up */
	href?: string;
	/** Featured events open the gallery; the first one is the lead story */
	featured?: boolean;
	photos: GalleryPhoto[];
}

const photo = (file: string, width: number, height: number, alt: string): GalleryPhoto => ({
	file,
	width,
	height,
	alt,
});

export const GALLERY_EVENTS: readonly GalleryEvent[] = [
	{
		slug: "russian-african-forum-2026",
		title: "Russian-African Forum of Young Scientists",
		when: "October 2026",
		where: "Saint Petersburg, Russia",
		summary:
			"Our team presented \u201cSecuring the Digital Mine\u201d, a deep-learning framework for intrusion detection in IoT-enabled mineral operations, in Track 3 \u201cSmart Subsoil\u201d. Theme: Future Engineers of the World, the foundation of sustainable development.",
		featured: true,
		photos: [
			photo("russia-award-presentation.jpg", 1205, 1600, "Team receiving certificates in front of the forum backdrop"),
			photo("russia-award-certificates.jpg", 1205, 1600, "Team holding certificates at the forum, with a world map behind them"),
			photo("russia-team-group.jpg", 1600, 1205, "Group photo of the project team at the forum"),
			photo("russia-team-flags.jpg", 1600, 1205, "Team in the forum hall, with flags behind them"),
			photo("russia-team-seated.jpg", 1600, 1200, "Team seated at the conference table during the forum"),
			photo("russia-team-selfie.jpg", 1600, 1200, "Team selfie in the conference room"),
		],
	},
	{
		slug: "devcon-8-india",
		title: "Devcon 8",
		when: "November 2026",
		where: "Mumbai, India",
		summary:
			"I went to Devcon 8 as one of 10 African recipients of the African Onchain Collective scholarship from the Ethereum Foundation, and volunteered at the event.",
		photos: [
			photo("devcon8-sign.jpg", 1280, 960, "John at the Devcon VIII India sign"),
			photo("devcon8-volunteers.jpg", 1280, 960, "Devcon 8 volunteers in purple vests"),
			photo("devcon8-builders.jpg", 1280, 960, "Builders together at the Devcon 8 venue"),
			photo("devcon8-group.jpg", 962, 1280, "Group selfie with builders at Devcon 8"),
			photo("devcon8-stage.jpg", 960, 1280, "A talk on the Devcon 8 main stage"),
		],
	},
	{
		slug: "dprk-insider-threat-training",
		title: "Countering DPRK IT worker fraud and insider threats",
		when: "July 2026",
		summary:
			"Insider-threat training run by CRDF Global with the U.S. Department of State and Sandia National Laboratories, where I earned a certificate of achievement.",
		photos: [
			photo("dprk-banner.jpg", 900, 1600, "John beside the training banner on countering DPRK IT worker fraud"),
			photo("dprk-nameplate.jpg", 960, 1280, "John at his place at the training table"),
			photo("dprk-table.jpg", 960, 1280, "John seated at the training session"),
			photo("dprk-group.jpg", 900, 1600, "Participants and facilitators at the training"),
		],
	},
	{
		slug: "devconnect-argentina",
		title: "Devconnect Argentina",
		when: "Late 2025",
		where: "Buenos Aires, Argentina",
		summary:
			"Devconnect, the Ethereum World's Fair, as one of 20 African AOC scholars, with the Dev3Pack ZK fellowship and a demo at ETHGlobal Argentina.",
		photos: [
			photo("devconnect-gate.jpg", 1280, 960, "John at the Devconnect Ethereum World's Fair entrance"),
			photo("ethglobal-hacker-badge.jpg", 960, 1280, "John's ETHGlobal hacker badge"),
		],
	},
	{
		slug: "web3-talks-uew",
		title: "Web3 talks at the University of Education, Winneba",
		where: "Winneba, Ghana",
		summary: "Talks on blockchain and Web3 for students at the University of Education, Winneba.",
		photos: [
			photo("uew-talk-1.jpg", 1600, 1067, "Speaker with a microphone in front of the University of Education, Winneba backdrop"),
			photo("uew-talk-2.jpg", 1600, 1067, "Audience in the main hall during a Web3 talk"),
			photo("uew-talk-3.jpg", 1600, 1067, "Speaker presenting to students"),
			photo("uew-talk-4.jpg", 1600, 1067, "Students and speaker in a discussion after the talk"),
		],
	},
	{
		slug: "create-on-icp-workshops",
		title: "Create on ICP workshops",
		summary: "Workshops teaching students to build on the Internet Computer (ICP).",
		photos: [
			photo("icp-workshop-1.jpg", 1600, 1067, "Students working on laptops during a Create on ICP session"),
			photo("icp-workshop-2.jpg", 1600, 1067, "Facilitator presenting code on the screen to a workshop room"),
			photo("icp-workshop-group.jpg", 1600, 1067, "Group of participants and facilitators at the Create on ICP workshop"),
		],
	},
	{
		slug: "base-africa",
		title: "Base Africa: Base Around the World",
		summary: "Community event for builders in the Base ecosystem.",
		photos: [
			photo("base-africa-1.jpg", 1600, 1067, "Builder at the Base Africa photo wall holding a Base badge"),
			photo("base-africa-2.jpg", 1600, 1067, "Two builders in Base Africa shirts in front of the event backdrop"),
		],
	},
	{
		slug: "icp-ghana-blockchain-builders",
		title: "ICP Ghana blockchain builders",
		summary: "Event with the ICP Ghana community and the Blockchain Builders Association.",
		photos: [
			photo("icp-ghana-1.jpg", 1600, 1067, "Builders posing in front of the ICP Ghana and Blockchain Builders backdrop"),
			photo("icp-ghana-2.jpg", 1600, 1067, "Three builders in front of the ICP Ghana backdrop"),
		],
	},
];
