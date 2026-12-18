import Link from "next/link";
import { cardClass, helpClass } from "@/components/admin/styles";
import type { Overview } from "@/lib/activity";

const WHEN = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Accra",
});

const KIND_LABEL: Record<string, string> = {
  contact: "Message",
  booking: "Booking",
  content: "Content",
  settings: "Settings",
  translation: "Translation",
  maintenance: "Maintenance",
};

/** Numbers and activity for the Overview. Plain bars, no chart library. */
export function OverviewMetrics({ data }: { data: Overview }) {
  const max = Math.max(1, ...data.daily.map((d) => d.views));
  return (
    <div className="space-y-6">
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Views, last 7 days" value={data.views7} />
        <Stat label="Views, last 30 days" value={data.views30} />
        <Stat
          label="Unread messages"
          value={data.unread}
          href="/admin/messages"
        />
        <Stat
          label="Calls booked, 30 days"
          value={data.bookings30}
          href="/admin/bookings"
        />
      </ul>

      <section
        className={`${cardClass} space-y-4`}
        aria-labelledby="daily-title"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="daily-title"
            className="text-base font-medium text-foreground"
          >
            Page views per day
          </h2>
          <p className={helpClass}>{data.messages30} messages in 30 days</p>
        </div>
        <div
          className="flex h-28 items-end gap-1"
          role="img"
          aria-label="Page views for each of the last 30 days"
        >
          {data.daily.map((d) => (
            <div
              key={d.day}
              title={`${d.day}: ${d.views} views`}
              className="flex-1 rounded-sm bg-foreground/70"
              style={{
                height: `${Math.max(2, (d.views / max) * 100)}%`,
                opacity: d.views ? 1 : 0.15,
              }}
            />
          ))}
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-foreground">Top pages</h3>
            <ul className="space-y-1 text-sm">
              {data.topPages.length === 0 && (
                <li className={helpClass}>No visits yet.</li>
              )}
              {data.topPages.map((p) => (
                <li key={p.path} className="flex justify-between gap-4">
                  <span className="truncate text-muted-foreground">
                    {p.path}
                  </span>
                  <span className="tabular-nums text-foreground">
                    {p.views}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-foreground">Language</h3>
            <ul className="space-y-1 text-sm">
              {data.byLang.length === 0 && (
                <li className={helpClass}>No visits yet.</li>
              )}
              {data.byLang.map((l) => (
                <li key={l.lang} className="flex justify-between gap-4">
                  <span className="uppercase text-muted-foreground">
                    {l.lang}
                  </span>
                  <span className="tabular-nums text-foreground">
                    {l.views}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section
          className={`${cardClass} space-y-3`}
          aria-labelledby="upcoming-title"
        >
          <div className="flex items-baseline justify-between">
            <h2
              id="upcoming-title"
              className="text-base font-medium text-foreground"
            >
              Upcoming calls
            </h2>
            <Link
              href="/admin/bookings"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              All bookings
            </Link>
          </div>
          <ul className="space-y-2 text-sm">
            {data.upcoming.length === 0 && (
              <li className={helpClass}>No calls booked yet.</li>
            )}
            {data.upcoming.map((b) => (
              <li key={b.uid} className="flex justify-between gap-4">
                <span className="text-foreground">{b.attendeeName}</span>
                <span className="text-muted-foreground">
                  {WHEN.format(b.startAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section
          className={`${cardClass} space-y-3`}
          aria-labelledby="activity-title"
        >
          <h2
            id="activity-title"
            className="text-base font-medium text-foreground"
          >
            Recent activity
          </h2>
          <ul className="max-h-72 space-y-2 overflow-y-auto text-sm">
            {data.recent.length === 0 && (
              <li className={helpClass}>Nothing yet.</li>
            )}
            {data.recent.map((a) => (
              <li
                key={a.id}
                className="rounded-lg px-2 py-2 transition-colors hover:bg-raised"
              >
                <p className="text-foreground">{a.summary}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                  <span className="rounded-full bg-raised px-2 py-0.5 uppercase tracking-wide">
                    {KIND_LABEL[a.kind] ?? a.kind}
                  </span>
                  <time dateTime={new Date(a.at).toISOString()}>
                    {WHEN.format(a.at)}
                  </time>
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  href,
}: {
  label: string;
  value: number;
  href?: string;
}) {
  const body = (
    <>
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="block pt-1 text-2xl font-bold tabular-nums text-foreground">
        {value}
      </span>
    </>
  );
  return (
    <li className={`${cardClass} block`}>
      {href ? (
        <Link href={href} className="block hover:opacity-80">
          {body}
        </Link>
      ) : (
        body
      )}
    </li>
  );
}
