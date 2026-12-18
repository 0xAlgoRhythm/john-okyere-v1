import type React from "react";
import {
  SectionContent,
  SectionGrid,
  SectionLink,
  SectionTitle,
} from "@/components/ui/section-grid";
import type { Service } from "@/lib/content/services";
import { getI18n } from "@/lib/i18n/server";

interface ServicesProps {
  services: Service[];
}

export async function Services({
  services,
}: ServicesProps): Promise<React.JSX.Element | null> {
  if (services.length === 0) return null;
  const { t } = await getI18n();
  return (
    <SectionGrid>
      <SectionTitle
        intro={t.home.servicesIntro}
        action={<SectionLink href="/about">{t.home.moreAboutMe}</SectionLink>}
      >
        {t.home.servicesTitle}
      </SectionTitle>
      <SectionContent>
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {services.map((service) => (
            <li key={service.title} className="border-t border-border py-7">
              <h3 className="font-display text-2xl font-light tracking-[-0.02em] text-foreground">
                {service.title}
              </h3>
              {service.description && (
                <p className="mt-3 text-muted-foreground text-pretty">
                  {service.description}
                </p>
              )}
            </li>
          ))}
        </ul>
      </SectionContent>
    </SectionGrid>
  );
}
