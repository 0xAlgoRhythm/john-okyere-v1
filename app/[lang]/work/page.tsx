import {
  ArrowRight01Icon,
  ArrowUpRight03Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import Image from "next/image";
import type React from "react";
import { Link } from "@/components/i18n/link";
import { Chip, PageHeader } from "@/components/sections/page-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { SubPageNav } from "@/components/ui/sub-page-nav";
import { getSiteSettings, getWorks } from "@/lib/content/queries";
import { getStatus } from "@/lib/content/status";
import { getDictionary, getI18n, getLocale } from "@/lib/i18n/server";
import { breadcrumbSchema } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getDictionary(locale);
  return pageMetadata({
    site: await getSiteSettings(locale),
    locale,
    path: "/work",
    title: t.work.title,
    description: t.work.metaDescription,
  });
}

export default async function WorkPage(): Promise<React.JSX.Element> {
  const { t, locale } = await getI18n();
  const [site, works] = await Promise.all([
    getSiteSettings(locale),
    getWorks(locale),
  ]);
  const projects = [...works]
    .filter((p) => p.featured)
    .sort((a, b) => a.sort - b.sort);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-16">
      <JsonLd
        data={breadcrumbSchema(site, locale, [
          { name: t.nav.home, path: "/" },
          { name: t.work.title, path: "/work" },
        ])}
      />
      <SubPageNav path={[{ label: t.work.title }]} />
      <PageHeader title={t.work.title} intro={t.work.intro} />

      {projects.length === 0 ? (
        <p className="py-16 text-muted-foreground">{t.work.empty}</p>
      ) : (
        <ul className="divide-y divide-border">
          {projects.map((project) => {
            const status = getStatus(project.status, t);
            return (
              <li
                key={project.slug}
                className="reveal grid gap-8 py-12 md:grid-cols-2 md:gap-10"
              >
                {project.image && (
                  <Link
                    href={`/work/${project.slug}`}
                    className="group block overflow-hidden rounded-[1.5rem] border border-border bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Image
                      src={project.image}
                      alt={project.title}
                      width={800}
                      height={500}
                      sizes="(max-width: 768px) 100vw, 30rem"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                  </Link>
                )}
                <div className="flex flex-col gap-4">
                  <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                    <span
                      className={`size-2 rounded-full ${status.dot}`}
                      aria-hidden="true"
                    />
                    {status.label}
                  </p>
                  <h2 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] font-light leading-tight tracking-[-0.03em] text-foreground">
                    <Link
                      href={`/work/${project.slug}`}
                      className="hover:text-foreground/80"
                    >
                      {project.title}
                    </Link>
                  </h2>
                  <p className="text-muted-foreground text-pretty">
                    {project.description}
                  </p>
                  {project.stack && project.stack.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                      {[...new Set(project.stack)].map((tech) => (
                        <li key={tech}>
                          <Chip>{tech}</Chip>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-2 flex flex-wrap gap-3">
                    <Link
                      href={`/work/${project.slug}`}
                      className={buttonVariants({ size: "sm" })}
                    >
                      {t.research.details}
                      <HugeiconsIcon
                        icon={ArrowRight01Icon}
                        size={16}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </Link>
                    {project.href && (
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        {t.work.liveSite}
                        <HugeiconsIcon
                          icon={ArrowUpRight03Icon}
                          size={16}
                          strokeWidth={1.8}
                          aria-hidden="true"
                        />
                      </a>
                    )}
                    {project.source && (
                      <a
                        href={project.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({
                          variant: "ghost",
                          size: "sm",
                        })}
                      >
                        {t.work.sourceCode}
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
