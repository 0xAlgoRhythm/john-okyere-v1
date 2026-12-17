import type { Metadata } from "next";
import {
  ContactConsole,
  type ContactSocial,
} from "@/app/(site)/contact/contact-console";
import { getSiteSettings } from "@/lib/content/queries";

export const metadata: Metadata = { title: "Contact" };

/** Shows the last path segment of a profile URL, e.g. github.com/you → "you". */
function handleFrom(href: string): string {
  try {
    const parts = new URL(href).pathname.split("/").filter(Boolean);
    return parts.at(-1) ?? href;
  } catch {
    return href;
  }
}

export default async function ContactPage() {
  const { links } = await getSiteSettings();
  const socials: ContactSocial[] = (
    [
      ["GITHUB", links.github],
      ["X_TWITTER", links.twitter],
      ["LINKEDIN", links.linkedin],
    ] as const
  )
    .filter(([, href]) => Boolean(href))
    .map(([label, href]) => ({
      label,
      href,
      value: label === "X_TWITTER" ? `@${handleFrom(href)}` : handleFrom(href),
    }));
  return <ContactConsole socials={socials} />;
}
