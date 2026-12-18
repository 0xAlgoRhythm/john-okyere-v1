import { PHOTO_SIZES } from "@/lib/gallery/sizes";

/**
 * Events and their photos, shown under "Moments" on the About page (newest
 * first). Photos are resized copies in public/gallery; their sizes come from
 * lib/gallery/sizes.ts. To add one: put the file in public/gallery, re-run the
 * size export (see README), then list it here.
 */

export interface GalleryPhoto {
  /** File name inside public/gallery */
  file: string;
  width: number;
  height: number;
  /** Short, factual description for screen readers */
  alt: string;
}

export interface GalleryEvent {
  slug: string;
  title: string;
  /** Free text, e.g. "October 2026" */
  when?: string;
  where?: string;
  /** What I did there, in plain sentences */
  summary: string;
  /** Optional link to the event's own site */
  href?: string;
  photos: GalleryPhoto[];
}

/** Builds photos from file names; one alt text describes the whole set unless a file has its own. */
function photos(
  alt: string,
  files: (string | [string, string])[],
): GalleryPhoto[] {
  return files.map((entry) => {
    const [file, own] = typeof entry === "string" ? [entry, alt] : entry;
    const size = PHOTO_SIZES[file];
    if (!size) throw new Error(`Missing size for public/gallery/${file}`);
    return { file, width: size[0], height: size[1], alt: own };
  });
}

export const GALLERY_EVENTS: readonly GalleryEvent[] = [
  {
    slug: "devcon-8-india",
    title: "Devcon 8",
    when: "November 2026",
    where: "Mumbai, India",
    summary:
      "I went to Devcon 8 as one of 10 African recipients of the African Onchain Collective scholarship from the Ethereum Foundation, and volunteered at the event.",
    photos: photos("At Devcon 8 in Mumbai", [
      ["devcon8-sign.jpg", "John at the Devcon VIII India sign"],
      ["devcon8-volunteers.jpg", "Devcon 8 volunteers in purple vests"],
      "devcon8-builders.jpg",
      "devcon8-group.jpg",
      ["devcon8-stage.jpg", "A talk on the Devcon 8 main stage"],
      ["devcon8-audience.jpg", "The audience at a Devcon 8 session"],
      ["devcon8-sign-friend.jpg", "John with a friend at the Devcon 8 sign"],
      ["devcon8-friends.jpg", "Friends at Devcon 8"],
      ["devcon8-evening.jpg", "An evening at Devcon 8"],
      [
        "devcon8-orange-sign.jpg",
        "John in an orange shirt in front of the Devcon India sign",
      ],
      [
        "devcon8-backdrop.jpg",
        "Three friends posing at a colourful Devcon 8 backdrop",
      ],
      [
        "devcon8-garden.jpg",
        "Friends in the garden outside the Devcon 8 venue",
      ],
      [
        "devcon8-volunteer-pair.jpg",
        "Two Devcon 8 volunteers, one in a pink vest",
      ],
      [
        "devcon8-mirror.jpg",
        "John in a Devcon 8 volunteer vest, taking a mirror selfie",
      ],
      ["devcon8-selfie-trio.jpg", "A selfie with two friends at Devcon 8"],
      [
        "devcon8-selfie-stage.jpg",
        "A selfie with a fellow attendee in front of a stage",
      ],
    ]),
  },
  {
    slug: "russian-african-forum-2026",
    title: "Russian-African Forum-Contest of Young Scientists",
    when: "October 2026",
    where: "Saint Petersburg, Russia",
    href: "https://youthafrica.spmi.ru",
    summary:
      "I was a research scholar at the forum, held under UNESCO auspices at Empress Catherine II Saint Petersburg Mining University. Our team from Ghana and Pakistan presented \u201cSecuring the Digital Mine\u201d, an intrusion detection framework for mining IoT, SCADA and digital twin systems, in Track 3, \u201cSmart Subsoil\u201d. We also visited the Sablino Training and Research Site, the university's largest field station: a 14-hectare site in the Leningrad Region with drilling rigs, well-operation simulators and Russia's first subsoil-use licence granted for training and research.",
    photos: photos("At the forum in Saint Petersburg", [
      [
        "russia-award-presentation.jpg",
        "Team receiving certificates in front of the forum backdrop",
      ],
      [
        "russia-award-certificates.jpg",
        "Team holding certificates at the forum",
      ],
      ["russia-team-group.jpg", "Group photo of the project team at the forum"],
      [
        "russia-team-flags.jpg",
        "Team in the forum hall, with flags behind them",
      ],
      "russia-group-2.jpg",
      ["russia-team-seated.jpg", "Team seated at the conference table"],
      ["russia-team-selfie.jpg", "Team selfie in the conference room"],
      "russia-table-selfie.jpg",
      [
        "russia-room.jpg",
        "The historic conference room at the Mining University",
      ],
      [
        "russia-terra-ingenium.jpg",
        "Team at the lectern with a Terra Ingenium winner diploma and a Sankofa drawing",
      ],
      ["russia-stage-flags.jpg", "Team on stage in front of the flags"],
      ["russia-handshake.jpg", "A handshake at the forum"],
      ["russia-phosagro-exhibit.jpg", "The PhosAgro exhibit at the forum"],
      [
        "russia-university-entrance.jpg",
        "The entrance of the Mining University",
      ],
      [
        "saint-petersburg-palace-square.jpg",
        "Palace Square in Saint Petersburg",
      ],
      [
        "sablino-1.jpg",
        "John in a hard hat at the Sablino Training and Research Site, with a drilling truck behind him",
      ],
      ["sablino-2.jpg", "The Sablino Training and Research Site"],
      ["sablino-3.jpg", "At the Sablino Training and Research Site"],
      ["sablino-4.jpg", "John at a drilling rig at Sablino"],
      ["sablino-5.jpg", "At the Sablino Training and Research Site"],
      [
        "russia-drilling-simulator.jpg",
        "A drilling simulator at the Mining University",
      ],
      ["sablino-6.jpg", "John in a hard hat beside a drilling rig at Sablino"],
      ["sablino-7.jpg", "A drilling rig and pipes at the Sablino site"],
      [
        "sablino-8.jpg",
        "Two visitors in hard hats checking a phone at Sablino",
      ],
      [
        "russia-simulator-1.jpg",
        "John at the controls of a drilling simulator",
      ],
      [
        "russia-simulator-2.jpg",
        "John at a drilling simulator control panel, with a rig on the screen",
      ],
      ["russia-simulator-3.jpg", "John at the drilling simulator control desk"],
      [
        "russia-simulator-4.jpg",
        "John at the simulator joystick, with other visitors behind him",
      ],
      ["russia-simulator-5.jpg", "John in a hard hat at the simulator console"],
      [
        "russia-simulator-6.jpg",
        "John working the simulator joystick in front of a rig display",
      ],
      [
        "russia-simulator-class.jpg",
        "Delegates watching a simulator demonstration with an instructor",
      ],
      [
        "russia-stage-group.jpg",
        "The delegates in orange vests lined up on stage",
      ],
      [
        "russia-diplomas-stage.jpg",
        "Delegates holding their diplomas on the forum stage",
      ],
      [
        "russia-diplomas-stage-2.jpg",
        "The forum participants with diplomas in front of the UNESCO backdrop",
      ],
      [
        "russia-library-lectern.jpg",
        "The team at the library lectern, holding diplomas and drawings",
      ],
      [
        "russia-library-table.jpg",
        "Delegates at the long table in the library",
      ],
      ["russia-table-laugh.jpg", "Delegates laughing at the conference table"],
      ["russia-delegates.jpg", "Two delegates in orange vests at a table"],
      ["russia-audience.jpg", "Delegates in orange vests in the audience"],
      [
        "russia-museum-hall.jpg",
        "The group in a hall of the university museum",
      ],
      [
        "russia-museum-vest.jpg",
        "John in front of a painted landscape in the university museum",
      ],
      ["russia-reception.jpg", "John and new friends at a reception table"],
      [
        "russia-hall-delegation.jpg",
        "The delegation in a corridor with an exhibition wall",
      ],
      ["russia-hosts-1.jpg", "John and student hosts in a lecture hall"],
      ["russia-hosts-2.jpg", "Delegates posing with student hosts"],
      ["russia-hosts-3.jpg", "John with two Russian students and a gift bag"],
      [
        "russia-info-board.jpg",
        "John in his delegate vest in front of an information board",
      ],
      [
        "russia-corridor.jpg",
        "John in a corridor of the university, holding a gift bag",
      ],
      [
        "russia-hotel-entrance.jpg",
        "The delegation on the steps of the hotel entrance",
      ],
      [
        "russia-hotel-street.jpg",
        "John and a friend outside a hotel in Saint Petersburg",
      ],
      [
        "russia-walking-group.jpg",
        "Delegates walking along a Saint Petersburg street",
      ],
      [
        "russia-neva-selfie.jpg",
        "A group selfie on the Neva embankment at sunset",
      ],
      [
        "russia-embankment-bags.jpg",
        "John and two friends on the embankment with their gift bags",
      ],
      ["russia-friend-neva.jpg", "John with a friend beside the Neva"],
      ["russia-suit-street.jpg", "John in a suit on a Saint Petersburg street"],
      ["russia-suit-selfie.jpg", "A selfie with a teammate in suits"],
      ["russia-ice-rink.jpg", "Three visitors at an indoor ice rink"],
    ]),
  },
  {
    slug: "dprk-insider-threat-training",
    title: "Countering DPRK IT worker fraud and insider threats",
    when: "July 2026",
    summary:
      "Insider-threat training run by CRDF Global with the U.S. Department of State and Sandia National Laboratories, where I earned a certificate of achievement.",
    photos: photos("At the insider-threat training", [
      [
        "dprk-banner.jpg",
        "John beside the training banner on countering DPRK IT worker fraud",
      ],
      ["dprk-nameplate.jpg", "John at his place at the training table"],
      "dprk-table.jpg",
      ["dprk-group.jpg", "Participants and facilitators at the training"],
      "dprk-group-2.jpg",
    ]),
  },
  {
    slug: "devconnect-argentina",
    title: "Devconnect Argentina",
    when: "Late 2025",
    where: "Buenos Aires, Argentina",
    summary:
      "Devconnect, the Ethereum World's Fair, as one of 20 African AOC scholars, with the Dev3Pack ZK fellowship and a demo at ETHGlobal Argentina.",
    photos: photos("At Devconnect in Buenos Aires", [
      [
        "devconnect-gate.jpg",
        "John at the Devconnect Ethereum World's Fair entrance",
      ],
      ["ethglobal-hacker-badge.jpg", "John's ETHGlobal hacker badge"],
      "argentina-1.jpg",
      "argentina-2.jpg",
      "argentina-3.jpg",
      ["argentina-4.jpg", "A packed session at Devconnect"],
      "argentina-5.jpg",
      "argentina-6.jpg",
    ]),
  },
  {
    slug: "base-africa",
    title: "Base Africa: Base Around the World",
    when: "2025",
    summary: "Community event for builders in the Base ecosystem.",
    photos: photos("At Base Africa", [
      "base-africa-1.jpg",
      "base-africa-2.jpg",
      "base-africa-3.jpg",
      "base-africa-4.jpg",
      "base-africa-5.jpg",
      "base-africa-6.jpg",
      "base-africa-7.jpg",
    ]),
  },
  {
    slug: "sui-ghana-uew-roadshow",
    title: "Sui Ghana \u00d7 UEW roadshow",
    where: "Winneba, Ghana",
    summary:
      "A Sui developer roadshow at the University of Education, Winneba, with talks and a panel for students.",
    photos: photos("At the Sui Ghana \u00d7 UEW roadshow", [
      ["sui-roadshow-1.jpg", "A speaker at the Sui podium"],
      "sui-roadshow-2.jpg",
      "sui-roadshow-3.jpg",
      ["sui-roadshow-4.jpg", "Panel discussion at the roadshow"],
    ]),
  },
  {
    slug: "icp-ghana-blockchain-builders",
    title: "ICP Ghana and the Blockchain Builders Association",
    summary:
      "Builder events with the ICP Ghana community, including Motoko sessions at the University of Education, Winneba.",
    photos: photos("At an ICP Ghana event", [
      "icp-ghana-1.jpg",
      "icp-ghana-2.jpg",
      "icp-ghana-3.jpg",
      "icp-ghana-4.jpg",
      "icp-ghana-5.jpg",
      "icp-ghana-6.jpg",
      [
        "icp-ghana-7.jpg",
        "A Motoko Playground session at the University of Education, Winneba",
      ],
      "icp-ghana-8.jpg",
    ]),
  },
  {
    slug: "create-on-icp-workshops",
    title: "Create on ICP workshops and bootcamps",
    when: "2025",
    where: "UCC and UEW, Ghana",
    summary:
      "As a Developer Education Ambassador for ICP Hubs I ran 5+ workshops for more than 600 participants and led Rust and Motoko smart contract bootcamps. Over 200 students and early-career developers shipped 40+ prototypes.",
    photos: photos("At a Create on ICP workshop", [
      "icp-workshop-1.jpg",
      "icp-workshop-2.jpg",
      [
        "icp-workshop-group.jpg",
        "Participants and facilitators at a Create on ICP workshop",
      ],
      "icp-1.jpg",
      "icp-2.jpg",
      "icp-3.jpg",
      "icp-4.jpg",
      "icp-5.jpg",
      "icp-6.jpg",
      "icp-7.jpg",
      "icp-8.jpg",
      "icp-9.jpg",
      "icp-10.jpg",
    ]),
  },
  {
    slug: "web3-talks-uew",
    title: "Web3 talks at the University of Education, Winneba",
    where: "Winneba, Ghana",
    summary:
      "Talks on blockchain and Web3 for students at the University of Education, Winneba.",
    photos: photos("At a Web3 talk at the University of Education, Winneba", [
      "uew-talk-1.jpg",
      "uew-talk-2.jpg",
      "uew-talk-3.jpg",
      "uew-talk-4.jpg",
      "uew-talk-5.jpg",
      "uew-talk-6.jpg",
      "uew-talk-7.jpg",
      "uew-talk-8.jpg",
      ["uew-talk-9.jpg", "A full hall of students at the university"],
      "uew-talk-10.jpg",
    ]),
  },
  {
    slug: "africa-stablecoin-johannesburg",
    title: "Africa stablecoin conference",
    when: "2025",
    where: "Johannesburg, South Africa",
    summary: "I attended the Africa stablecoin conference in Johannesburg.",
    photos: photos("At the stablecoin conference in Johannesburg", [
      "community-3.jpg",
      "community-9.jpg",
    ]),
  },
  {
    slug: "eth-enugu-2025",
    title: "ETH Enugu",
    when: "2025",
    where: "Enugu, Nigeria",
    summary:
      "An invited talk on zero-knowledge and Web3 engineering for African builders, and third place on the Avalanche track at the hackathon.",
    photos: photos("At ETH Enugu", [
      ["community-5.jpg", "Builders with the Ghana flag at ETH Enugu 2025"],
      "community-10.jpg",
    ]),
  },
  {
    slug: "ethereum-ethiopia",
    title: "Ethereum Ethiopia residency",
    when: "January to February 2025",
    where: "Addis Ababa, Ethiopia",
    summary:
      "Selected from 200+ applicants as a resident fellow. I led the build of an AI-powered carbon credit verification platform on Hedera that placed in the top 5 of 40+ projects.",
    photos: photos("During the Ethereum Ethiopia residency", [
      "ethiopia-1.jpg",
      "ethiopia-2.jpg",
      "ethiopia-3.jpg",
      "ethiopia-4.jpg",
      "ethiopia-5.jpg",
      "ethiopia-6.jpg",
      "ethiopia-7.jpg",
      "ethiopia-8.jpg",
      "ethiopia-9.jpg",
      "ethiopia-10.jpg",
      "ethiopia-11.jpg",
    ]),
  },
  {
    slug: "builder-meetups",
    title: "Builder meetups and hackathons",
    summary:
      "Meetups and hackathons with builders across the Ethereum, Starknet, Lisk and Mantle ecosystems.",
    photos: photos("At a builder meetup", [
      "builders-1.jpg",
      "builders-2.jpg",
      "builders-3.jpg",
      "builders-4.jpg",
      "builders-5.jpg",
      "builders-6.jpg",
    ]),
  },
  {
    slug: "community-stages",
    title: "On community stages",
    summary:
      "Talks, panels and sessions at community events, including ETHAccra and AyaHQ.",
    photos: photos("At a community event", [
      "community-1.jpg",
      "community-2.jpg",
      ["community-4.jpg", "A DevConnect Diaries session at AyaHQ"],
      ["community-6.jpg", "At the ETHAccra banner"],
      "community-7.jpg",
      "community-8.jpg",
    ]),
  },
];

/** All photos, for counts */
export const GALLERY_PHOTO_COUNT = GALLERY_EVENTS.reduce(
  (n, e) => n + e.photos.length,
  0,
);
