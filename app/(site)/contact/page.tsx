import type { Metadata } from "next";
import { ContactSection } from "@/components/sections/contact-section";
import { SubPageNav } from "@/components/ui/sub-page-nav";
import { getSiteSettings } from "@/lib/content/queries";

export const metadata: Metadata = {
  title: "Contact",
  description: "Book a free intro call or send a message about a role or project.",
};

export default async function ContactPage() {
  const { name, links } = await getSiteSettings();
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-16">
      <SubPageNav path={[{ label: "Contact" }]} />
      <ContactSection name={name} links={links} headingLevel="h1" className="mt-10" />
    </div>
  );
}
