import { TelegramIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import type React from "react";
import { Icons } from "@/components/icons";
import type { SiteSettings } from "@/lib/content/site-settings";
import { getI18n } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

interface SocialLinksProps {
  links: SiteSettings["links"];
  className?: string;
}

const iconClass = "size-[1.125rem]";

/** Round icon buttons for each profile link that is set in /admin/settings. */
export async function SocialLinks({
  links,
  className,
}: SocialLinksProps): Promise<React.JSX.Element> {
  const { t } = await getI18n();
  const items = [
    {
      label: "GitHub",
      href: links.github,
      icon: <Icons.gitHub className={iconClass} aria-hidden="true" />,
    },
    {
      label: "LinkedIn",
      href: links.linkedin,
      icon: <Icons.linkedIn className={iconClass} aria-hidden="true" />,
    },
    {
      label: "X (Twitter)",
      href: links.twitter,
      icon: <Icons.twitter className={iconClass} aria-hidden="true" />,
    },
    {
      label: "Telegram",
      href: links.telegram,
      icon: (
        <HugeiconsIcon
          icon={TelegramIcon}
          size={18}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      ),
    },
    {
      label: "Discord",
      href: links.discord,
      icon: <Icons.discord className={iconClass} aria-hidden="true" />,
    },
    {
      label: t.contact.email,
      href: links.email,
      icon: <Icons.mail className={iconClass} aria-hidden="true" />,
    },
  ].filter((item) => Boolean(item.href));

  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {items.map((item) => {
        const external = !item.href.startsWith("mailto:");
        return (
          <li key={item.label}>
            <a
              href={item.href}
              aria-label={item.label}
              title={item.label}
              {...(external
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.icon}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
