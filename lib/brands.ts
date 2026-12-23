/**
 * Organisations I have worked, interned or been a fellow with, shown as the
 * logo strip on the home page. To add a logo, drop the file in public/logos and
 * set `logo`; entries without one show the name only.
 */

import { findLogoOverride, type LogoOverride } from "@/lib/logos";

export interface Brand {
  name: string;
  /** Full image address set from the admin; wins over `logo` */
  src?: string;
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
  /** The image has its own background and fills the whole tile */
  fill?: boolean;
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
  { match: "toase", file: "toase-shs.png", width: 160, height: 180 },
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
  // Schools and programmes (Education section)
  { match: "winneba", file: "uew.png", width: 204, height: 200 },
  {
    match: "university of the people",
    file: "uopeople-mark.webp",
    width: 300,
    height: 300,
  },
  { match: "teaching council", file: "ntc.webp", width: 512, height: 512 },
  { match: "cisco", file: "cisco.svg", width: 128, height: 64 },
  {
    match: "amazon web services",
    file: "aws.png",
    fill: true,
    width: 160,
    height: 160,
  },
  { match: "aws", file: "aws.png", fill: true, width: 160, height: 160 },
  { match: "mastercard", file: "mastercard.svg", width: 128, height: 80 },
  { match: "ethereum foundation", file: "ethereum.svg", width: 64, height: 64 },
];

export interface ExperienceMark {
  src: string;
  /** The mark is white only, so it needs a dark tile */
  dark: boolean;
  wide: boolean;
  fill: boolean;
  width: number;
  height: number;
  /** Set from the admin and may be on any host, so Next does not resize it */
  unoptimized?: boolean;
}

/** The logo for a company in the Experience section, or null when there is none (the card shows a monogram). */
export function experienceMark(
  company: string,
  overrides: readonly LogoOverride[] = [],
): ExperienceMark | null {
  const custom = findLogoOverride(overrides, company);
  if (custom) {
    return {
      src: custom.logo,
      dark: custom.dark,
      wide: false,
      fill: false,
      width: 200,
      height: 200,
      unoptimized: !/\.public\.blob\.vercel-storage\.com\//.test(custom.logo),
    };
  }
  const name = company.toLowerCase();
  const hit = EXPERIENCE_MARKS.find((m) => name.includes(m.match));
  return hit
    ? {
        src: `/logos/${hit.file}`,
        dark: Boolean(hit.dark),
        wide: Boolean(hit.wide),
        fill: Boolean(hit.fill),
        width: hit.width,
        height: hit.height,
      }
    : null;
}

/** The home page logo strip with admin logos applied. */
export function brandsWithOverrides(
  overrides: readonly LogoOverride[],
): Brand[] {
  return BRANDS.map((b) => {
    const custom = findLogoOverride(overrides, b.name);
    return custom
      ? {
          ...b,
          src: custom.logo,
          wordmark: false,
          whiteMark: custom.dark,
          width: 200,
          height: 200,
        }
      : b;
  });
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
