import type { Metadata } from "next";
import { type LogoSlot, LogosForm } from "@/components/admin/logos-form";
import { cardClass } from "@/components/admin/styles";
import { isBlobEnabled } from "@/lib/admin/entries";
import { requireAdmin } from "@/lib/auth/session";
import { BRANDS, experienceMark } from "@/lib/brands";
import {
  getAboutPage,
  getExperiences,
  getLogoOverrides,
} from "@/lib/content/queries";
import { logoSlotNames } from "@/lib/logos";

export const metadata: Metadata = { title: "Logos" };

export default async function AdminLogosPage() {
  // Layouts are skipped on client navigation; every page checks the session itself
  await requireAdmin();
  const [overrides, experiences, about] = await Promise.all([
    getLogoOverrides(),
    getExperiences("en"),
    getAboutPage("en"),
  ]);

  const companies = experiences.map((e) => e.company);
  const schools = about.education.map((e) => e.school);
  const brands = BRANDS.map((b) => b.name);
  const where = (name: string): string => {
    const key = name.toLowerCase();
    const places = [
      companies.some((c) => c.toLowerCase() === key) && "Experience",
      schools.some((s) => s.toLowerCase() === key) && "Education",
      brands.some((b) => b.toLowerCase() === key) && "Home logo strip",
    ].filter(Boolean);
    return places.join(", ");
  };

  const slots: LogoSlot[] = logoSlotNames(companies, schools, brands).map(
    (name) => {
      const custom = overrides.find(
        (o) => o.name.toLowerCase() === name.toLowerCase(),
      );
      const builtIn =
        experienceMark(name)?.src.replace("/logos/", "") ??
        BRANDS.find((b) => b.name === name)?.logo ??
        "";
      return {
        name,
        where: where(name),
        logo: custom?.logo ?? "",
        dark: custom?.dark ?? false,
        builtIn,
      };
    },
  );
  // Overrides saved for a name that is no longer listed would be dropped on save: show them too
  const extra = overrides
    .filter(
      (o) => !slots.some((s) => s.name.toLowerCase() === o.name.toLowerCase()),
    )
    .map<LogoSlot>((o) => ({
      name: o.name,
      where: "Not used by any entry right now",
      logo: o.logo,
      dark: o.dark,
      builtIn: "",
    }));

  return (
    <div className="max-w-3xl space-y-8">
      <header className="space-y-1">
        <h1 className="font-display text-4xl font-light tracking-tight">
          Logos
        </h1>
        <p className="text-sm text-muted-foreground">
          One slot for every company, school and brand on the site. Upload a
          square image (PNG, SVG or WebP) or paste an address. An empty slot
          keeps the built-in logo, or a letter tile when there is none. New
          companies and schools appear here after you add them in Work or the
          About page.
        </p>
      </header>
      <section className={`${cardClass} space-y-5`}>
        <LogosForm slots={[...slots, ...extra]} blobEnabled={isBlobEnabled()} />
      </section>
    </div>
  );
}
