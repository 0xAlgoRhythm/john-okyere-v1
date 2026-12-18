import { desc } from "drizzle-orm";
import type { Metadata } from "next";
import { cardClass, helpClass } from "@/components/admin/styles";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { bookings } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Bookings" };
export const dynamic = "force-dynamic";

const WHEN = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Accra",
});

const STATUS: Record<string, string> = {
  accepted: "Booked",
  cancelled: "Cancelled",
  rescheduled: "Moved",
};

export default async function BookingsPage() {
  await requireAdmin();
  const db = await getDb();
  const now = Date.now();
  const rows = await db
    .select()
    .from(bookings)
    .orderBy(desc(bookings.startAt))
    .limit(300);
  const upcoming = rows
    .filter((b) => b.startAt.getTime() >= now && b.status === "accepted")
    .reverse();
  const past = rows.filter(
    (b) => !(b.startAt.getTime() >= now && b.status === "accepted"),
  );
  return (
    <div className="max-w-3xl space-y-10">
      <header className="space-y-1">
        <h1 className="font-display text-4xl font-light tracking-tight">
          Bookings
        </h1>
        <p className="text-sm text-muted-foreground">
          Calls booked through your Cal.com link. New bookings appear here as
          soon as Cal.com sends them.
        </p>
      </header>
      <Section title="Upcoming" rows={upcoming} empty="No upcoming calls." />
      <Section title="Past and cancelled" rows={past} empty="Nothing yet." />
    </div>
  );
}

type Row = typeof bookings.$inferSelect;

function Section({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: Row[];
  empty: string;
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-base font-medium text-foreground">{title}</h2>
      {rows.length === 0 && <p className={helpClass}>{empty}</p>}
      <ul className="space-y-3">
        {rows.map((b) => (
          <li
            key={b.uid}
            className={`${cardClass} flex flex-wrap items-baseline justify-between gap-3`}
          >
            <div className="space-y-1">
              <p className="text-foreground">
                <span className="font-medium">{b.attendeeName}</span>{" "}
                {b.attendeeEmail && (
                  <a
                    href={`mailto:${b.attendeeEmail}`}
                    className="text-muted-foreground underline-offset-4 hover:underline"
                  >
                    {b.attendeeEmail}
                  </a>
                )}
              </p>
              <p className={helpClass}>
                {b.title} · {WHEN.format(b.startAt)} (Ghana time)
                {b.attendeeTimezone
                  ? ` · they are in ${b.attendeeTimezone}`
                  : ""}
              </p>
            </div>
            <span className="text-xs uppercase tracking-wide text-muted-foreground">
              {STATUS[b.status] ?? b.status}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
