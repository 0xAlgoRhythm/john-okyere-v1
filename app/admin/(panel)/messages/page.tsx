import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import { markMessageRead } from "@/app/admin/actions";
import { cardClass, helpClass } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { contactMessages } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

const WHEN = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Accra",
});

export default async function MessagesPage() {
  await requireAdmin();
  const db = await getDb();
  const rows = await db
    .select()
    .from(contactMessages)
    .orderBy(desc(contactMessages.createdAt))
    .limit(200);
  return (
    <div className="max-w-3xl space-y-8">
      <header className="space-y-1">
        <h1 className="font-display text-4xl font-light tracking-tight">
          Messages
        </h1>
        <p className="text-sm text-muted-foreground">
          Everything sent through the contact form. Each one is also emailed to
          hello@johnokyere.xyz. Reply from your inbox; the reply goes to the
          sender.
        </p>
      </header>
      {rows.length === 0 && <p className={helpClass}>No messages yet.</p>}
      <ul className="space-y-4">
        {rows.map((m) => (
          <li
            key={m.id}
            className={`${cardClass} space-y-3 ${m.read ? "" : "border-foreground/40"}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm text-foreground">
                <span className="font-medium">{m.name}</span>{" "}
                <a
                  href={`mailto:${m.email}`}
                  className="text-muted-foreground underline-offset-4 hover:underline"
                >
                  {m.email}
                </a>
              </p>
              <p className={helpClass}>
                {WHEN.format(m.createdAt)} · {m.lang.toUpperCase()} · {m.via}
                {m.delivered ? "" : " · not emailed"}
              </p>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {m.message}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${m.email}?subject=${encodeURIComponent("Re: your message on johnokyere.xyz")}`}
                className="text-sm text-foreground underline underline-offset-4"
              >
                Reply by email
              </a>
              <form action={markMessageRead}>
                <input type="hidden" name="id" value={m.id} />
                <input type="hidden" name="read" value={m.read ? "0" : "1"} />
                <SubmitButton variant="outline">
                  {m.read ? "Mark unread" : "Mark read"}
                </SubmitButton>
              </form>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
