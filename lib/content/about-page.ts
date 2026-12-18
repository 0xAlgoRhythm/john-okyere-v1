import { z } from "zod";
import { isSafeUrl } from "@/lib/content/collections";

/** Row key in the `settings` table for the /about page */
export const ABOUT_PAGE_KEY = "about-page";

/** Row key for one language's /about page: "about-page" (English), "about-page:pt", "about-page:es" */
export function aboutPageKey(locale: "en" | "pt" | "es"): string {
  return locale === "en" ? ABOUT_PAGE_KEY : `${ABOUT_PAGE_KEY}:${locale}`;
}

const image = z
  .string()
  .trim()
  .max(2_000)
  .refine(
    (v) => v === "" || isSafeUrl(v),
    "Must be an http(s) URL or a path starting with /",
  );

export const MAX_STORY_CHAPTERS = 24;
export const MAX_EDUCATION = 20;
export const MAX_CHAPTER_TEXT = 2_000;

export const storyChapterSchema = z.object({
  period: z.string().trim().max(40),
  title: z.string().trim().min(1, "Give the chapter a title").max(120),
  text: z
    .string()
    .trim()
    .min(1, "Write a few sentences")
    .max(MAX_CHAPTER_TEXT, `Keep it under ${MAX_CHAPTER_TEXT} characters`),
  image,
  caption: z.string().trim().max(200, "Keep the caption under 200 characters"),
});

export const educationSchema = z.object({
  school: z.string().trim().min(1, "Add the school or programme").max(120),
  credential: z.string().trim().max(160),
  period: z.string().trim().max(40),
  detail: z.string().trim().max(400),
});

export const aboutPageSchema = z.object({
  headline: z.string().trim().min(1).max(160),
  /** Wrap words in **double asterisks** to highlight them */
  intro: z.string().trim().min(1).max(2_000),
  portrait: image,
  story: z
    .array(storyChapterSchema)
    .max(MAX_STORY_CHAPTERS, `Up to ${MAX_STORY_CHAPTERS} chapters`),
  education: z
    .array(educationSchema)
    .max(MAX_EDUCATION, `Up to ${MAX_EDUCATION} entries`),
  /** Shows the event photo wall from Highlights at the end of the page */
  showGallery: z.boolean(),
});

export type AboutPage = z.infer<typeof aboutPageSchema>;
export type StoryChapter = z.infer<typeof storyChapterSchema>;
export type EducationItem = z.infer<typeof educationSchema>;

export const defaultAboutPage: AboutPage = {
  headline: "Engineer, teacher and builder from Accra.",
  intro:
    "I'm a software engineer from Ghana who builds **AI-powered** and **on-chain** products. I study Computer Science, I've taught hundreds of developers to write smart contracts, and I've shipped products at hackathons and in startups across Africa and beyond. These days I split my time between Ghana and Brazil. This page is the longer version of that story.",
  portrait: "/images/highlights/eth-enugu-1.jpg",
  story: [
    {
      period: "2024",
      title: "Learning in public",
      text: "While studying Computer Science, I took three internships back to back: cloud engineering at AmaliTech, cybersecurity at Pinnacle Labs and machine learning at Trestle Academy. Each one showed me a different layer of how real systems are built and kept safe.",
      image: "/images/highlights/cloud-roadshow.jpg",
      caption: "Google Cloud Roadshow, Google Accra",
    },
    {
      period: "2025",
      title: "Teaching what I learned",
      text: "As an ICP Hubs Ghana ambassador I mentored more than 200 students and developers. I led a three-day smart contract bootcamp at UCC and taught Rust and Motoko at UEW, and the cohorts shipped over 40 prototypes.",
      image: "/images/highlights/bootcamp-ucc.JPG",
      caption: "Leading the ICP smart contracts bootcamp at UCC",
    },
    {
      period: "Early 2025",
      title: "Building across Africa",
      text: "I joined the ETHiopia builder residency and the ETH Enugu fellowship, hacked with builders from across the continent, and gave a keynote in Enugu on positioning African builders to create impactful solutions.",
      image: "/images/highlights/ETHiopia-residency.jpg",
      caption: "Builder in residence at ETHiopia",
    },
    {
      period: "2025",
      title: "Founding engineer",
      text: "At CredAxis I built a decentralised transcript verification platform on Base. Institutions issue tamper-proof credentials, students own their records, and employers verify them in seconds.",
      image: "/images/highlights/pitch-suiverify.jpg",
      caption: "Pitching at the Sui developer bootcamp at AyaHQ",
    },
    {
      period: "Late 2025",
      title: "On the global stage",
      text: "I went to Devconnect in Buenos Aires as an AOC scholar and Dev3Pack ZK fellow, demoed at ETHGlobal Argentina and spoke on a panel with government leaders at the Africa Blockchain Summit in Johannesburg.",
      image: "/images/highlights/devcon-scholars.jpg",
      caption: "African scholars cohort at Devconnect Argentina",
    },
    {
      period: "Now",
      title: "Building what's next",
      text: "Today I'm technical lead at Kayaba Labs, building AI and on-chain products that people actually use, and I still make time to teach and speak in the community.",
      image: "/images/highlights/roundtable-sui.jpg",
      caption: "Roundtable at the Sui Ghana × UEW roadshow",
    },
  ],
  education: [
    {
      school: "University of the People",
      credential: "BSc Computer Science",
      period: "",
      detail: "Online degree, studied alongside internships and building.",
    },
    { school: "Mastercard", credential: "Scholar", period: "", detail: "" },
    {
      school: "AWS re/Start",
      credential: "Scholar",
      period: "",
      detail: "Cloud fundamentals, Linux, networking and security.",
    },
    {
      school: "Dev3Pack Global",
      credential: "ZK Scholar and Resident Fellow",
      period: "2025",
      detail: "Zero-knowledge cryptography and proof systems.",
    },
    {
      school: "Devconnect Argentina (Ethereum Foundation)",
      credential: "AOC Scholar",
      period: "2025",
      detail: "",
    },
  ],
  showGallery: true,
};

/** Merges stored values over the defaults, falling back to defaults if the stored shape is invalid. */
export function resolveAboutPage(
  stored: unknown,
  defaults: AboutPage = defaultAboutPage,
): AboutPage {
  if (!stored || typeof stored !== "object") return defaults;
  const parsed = aboutPageSchema.safeParse({
    ...defaults,
    ...(stored as Partial<AboutPage>),
  });
  return parsed.success ? parsed.data : defaults;
}
