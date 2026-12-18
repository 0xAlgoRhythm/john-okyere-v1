/**
 * Organisations I have worked, interned or been a fellow with, shown as the
 * logo strip on the home page. To add a logo, drop the file in public/logos and
 * set `logo`; entries without one show the name only.
 */

export interface Brand {
  name: string;
  /** File name inside public/logos */
  logo?: string;
  /** The logo already contains the name, so do not repeat it */
  wordmark?: boolean;
  /** The logo is white only: it is inverted on light backgrounds */
  whiteMark?: boolean;
  width?: number;
  height?: number;
}

/** Square marks for the Experience cards, matched on a word in the company name (lower case). */
const EXPERIENCE_MARKS: readonly {
  match: string;
  file: string;
  dark?: boolean;
  /** Too wide for the square tile: shown as a wordmark line on the card instead */
  wide?: boolean;
  width: number;
  height: number;
}[] = [
  {
    match: "amalitech",
    file: "amalitech-wordmark.png",
    wide: true,
    width: 220,
    height: 32,
  },
  {
    match: "kayaba",
    file: "kayaba-labs.png",
    dark: true,
    width: 200,
    height: 200,
  },
  { match: "pinnacle", file: "pinnacle-labs.png", width: 192, height: 192 },
  { match: "trestle", file: "trestle-academy.png", width: 144, height: 144 },
  { match: "dev3pack", file: "dev3pack.png", width: 135, height: 160 },
  { match: "icp", file: "icp-mark.png", width: 96, height: 96 },
  { match: "devcon 8", file: "devcon8-mark.png", width: 94, height: 169 },
  {
    match: "russian-african",
    file: "russian-african-forum.svg",
    width: 71,
    height: 60,
  },
  {
    match: "devconnect",
    file: "devconnect.png",
    dark: true,
    width: 222,
    height: 117,
  },
];

export interface ExperienceMark {
  src: string;
  /** The mark is white only, so it needs a dark tile */
  dark: boolean;
  wide: boolean;
  width: number;
  height: number;
}

/** The logo for a company in the Experience section, or null when there is none (the card shows a monogram). */
export function experienceMark(company: string): ExperienceMark | null {
  const name = company.toLowerCase();
  const hit = EXPERIENCE_MARKS.find((m) => name.includes(m.match));
  return hit
    ? {
        src: `/logos/${hit.file}`,
        dark: Boolean(hit.dark),
        wide: Boolean(hit.wide),
        width: hit.width,
        height: hit.height,
      }
    : null;
}

export const BRANDS: readonly Brand[] = [
  {
    name: "AmaliTech",
    logo: "amalitech-wordmark.png",
    wordmark: true,
    width: 220,
    height: 32,
  },
  { name: "Kayaba Labs", logo: "kayaba-labs.png", width: 200, height: 200 },
  { name: "Pinnacle Labs", logo: "pinnacle-labs.png", width: 192, height: 192 },
  {
    name: "Trestle Academy",
    logo: "trestle-academy.png",
    width: 144,
    height: 144,
  },
  { name: "Dev3Pack", logo: "dev3pack.png", width: 135, height: 160 },
  {
    name: "Internet Computer",
    logo: "icp.svg",
    wordmark: true,
    width: 2344,
    height: 272,
  },
  {
    name: "Devconnect",
    logo: "devconnect.png",
    wordmark: true,
    whiteMark: true,
    width: 222,
    height: 117,
  },
  { name: "Devcon 8", logo: "devcon8-mark.png", width: 94, height: 169 },
  {
    name: "Russian-African Forum",
    logo: "russian-african-forum.svg",
    width: 71,
    height: 60,
  },
  { name: "CredAxis" },
  { name: "ETH Enugu" },
  { name: "Ethereum Ethiopia" },
];
