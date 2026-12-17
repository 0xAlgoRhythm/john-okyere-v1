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
