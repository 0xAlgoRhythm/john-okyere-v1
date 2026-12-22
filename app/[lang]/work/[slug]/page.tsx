import { Github01Icon, GlobalIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type React from "react";
import { MDX } from "@/components/mdx";
import { Chip, EnglishOnlyNote, Pager } from "@/components/sections/page-parts";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { SubPageNav } from "@/components/ui/sub-page-nav";
import {
  entryLocales,
  getSiteSettings,
  getWork,
  getWorks,
} from "@/lib/content/queries";
import { getStatus } from "@/lib/content/status";
import { getDictionary, getI18n, getLocale } from "@/lib/i18n/server";
import { articleSchema, breadcrumbSchema } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

interface WorkPageProps {
  params: Promise<{ slug: string }>;
}

/** Pre-builds every published entry; entries added later in /admin render on first visit. */
export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return (await getWorks()).map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({
  params,
}: WorkPageProps): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const project = await getWork(slug, locale);
  if (!project) return { title: getDictionary(locale).notFound.title };
  return pageMetadata({
    site: await getSiteSettings(locale),
    locale,
    path: `/work/${slug}`,
    title: project.title,
    description: project.description,
    locales: await entryLocales("works", (await getWork(slug)) ?? project),
    image: project.image,
  });
}

export default async function WorkDetailPage({
  params,
}: WorkPageProps): Promise<React.JSX.Element> {
  const { slug } = await params;
  const { t, locale } = await getI18n();
  const [site, all] = await Promise.all([
    getSiteSettings(locale),
    getWorks(locale),
  ]);
  const index = all.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = all[index];
  const prev = index > 0 ? all[index - 1] : null;
  const next = index < all.length - 1 ? all[index + 1] : null;
  const status = getStatus(project.status, t);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 md:py-16">
      <JsonLd
        data={articleSchema(site, {
          type: "CreativeWork",
          title: project.title,
          description: project.description,
          path: `/work/${slug}`,
          lang: project.lang,
          image: project.image,
          tags: project.stack,
        })}
      />
      <JsonLd
        data={breadcrumbSchema(site, locale, [
          { name: t.nav.home, path: "/" },
          { name: t.work.title, path: "/work" },
          { name: project.title, path: `/work/${slug}` },
        ])}
      />
      <SubPageNav
        path={[
          { label: t.work.title, href: "/work" },
          { label: project.title },
        ]}
      />

      <header className="mt-10 grid gap-8 md:grid-cols-12">
        <div className="md:col-span-8">
          <EnglishOnlyNote
            className="mb-6"
            shownIn={project.bodyLang ?? project.lang}
          />
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <span
              className={`size-2 rounded-full ${status.dot}`}
              aria-hidden="true"
            />
            {status.label}
          </p>
          <h1
            lang={project.lang}
            className="mt-3 font-display text-display text-foreground text-balance"
          >
            {project.title}
          </h1>
          <p
            lang={project.lang}
            className="mt-6 max-w-2xl text-lead text-muted-foreground text-pretty"
          >
            {project.description}
          </p>
        </div>
        <aside className="space-y-6 md:col-span-4 md:pt-2">
          {project.timeline && (
            <div>
              <h2 className="text-sm text-muted-foreground">
                {t.work.timeline}
              </h2>
              <p className="mt-1 text-foreground">{project.timeline}</p>
            </div>
          )}
          {project.role && (
            <div>
              <h2 className="text-sm text-muted-foreground">{t.work.role}</h2>
              <p className="mt-1 text-foreground">{project.role}</p>
            </div>
          )}
          {project.stack && project.stack.length > 0 && (
            <div>
              <h2 className="text-sm text-muted-foreground">
                {t.work.builtWith}
              </h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {[...new Set(project.stack)].map((tech) => (
                  <li key={tech}>
                    <Chip>{tech}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(project.href || project.source) && (
            <div className="flex flex-col gap-2">
              {project.href && (
                <a
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({ className: "w-full" })}
                >
                  <HugeiconsIcon
                    icon={GlobalIcon}
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  {t.work.visitLiveSite}
                </a>
              )}
              {project.source && (
                <a
                  href={project.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonVariants({
                    variant: "outline",
                    className: "w-full",
                  })}
                >
                  <HugeiconsIcon
                    icon={Github01Icon}
                    size={16}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  {t.work.viewSource}
                </a>
              )}
            </div>
          )}
        </aside>
      </header>

      {project.image && (
        <div className="mt-12 overflow-hidden rounded-[1.75rem] border border-border bg-raised">
          <Image
            src={project.image}
            alt={project.title}
            width={1200}
            height={675}
            sizes="(max-width: 1024px) 100vw, 64rem"
            className="h-auto w-full object-cover"
            priority
          />
        </div>
      )}

      {project.body && (
        <div
          className="prose prose-zinc dark:prose-invert mt-12 max-w-3xl"
          lang={project.bodyLang ?? project.lang}
        >
          <MDX source={project.body} />
        </div>
      )}

      <Pager
        prev={prev ? { href: `/work/${prev.slug}`, title: prev.title } : null}
        next={next ? { href: `/work/${next.slug}`, title: next.title } : null}
      />
    </div>
  );
}
