import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------

export const admins = pgTable("admins", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull().default(""),
  /** owner: everything. manager: content, messages and bookings only. */
  role: text("role").notNull().default("owner"),
  passwordHash: text("password_hash").notNull(),
  ...timestamps,
});

export const sessions = pgTable(
  "sessions",
  {
    // sha256 of the random token stored in the cookie; the raw token never hits the DB
    id: text("id").primaryKey(),
    adminId: uuid("admin_id")
      .notNull()
      .references(() => admins.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("sessions_admin_idx").on(t.adminId)],
);

export const loginAttempts = pgTable(
  "login_attempts",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    ip: text("ip").notNull(),
    success: boolean("success").notNull(),
    attemptedAt: timestamp("attempted_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("login_attempts_email_idx").on(t.email, t.attemptedAt),
    index("login_attempts_ip_idx").on(t.ip, t.attemptedAt),
  ],
);

// ---------------------------------------------------------------------------
// Content
// ---------------------------------------------------------------------------

export const writings = pgTable("writings", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  date: text("date").notNull(),
  tags: text("tags").array().notNull().default([]),
  image: text("image"),
  draft: boolean("draft").notNull().default(false),
  body: text("body").notNull().default(""),
  ...timestamps,
});

export const works = pgTable("works", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  href: text("href").notNull(),
  status: text("status").notNull(),
  sort: integer("sort").notNull().default(0),
  featured: boolean("featured").notNull().default(false),
  draft: boolean("draft").notNull().default(false),
  stack: text("stack").array().notNull().default([]),
  source: text("source"),
  image: text("image"),
  icon: text("icon"),
  date: text("date"),
  timeline: text("timeline"),
  role: text("role"),
  overview: text("overview"),
  problem: text("problem"),
  whatIBuilt: text("what_i_built"),
  challenges: text("challenges"),
  outcome: text("outcome"),
  team: text("team").array().notNull().default([]),
  award: text("award"),
  body: text("body").notNull().default(""),
  ...timestamps,
});

export const research = pgTable("research", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  date: text("date").notNull(),
  tags: text("tags").array().notNull().default([]),
  image: text("image"),
  url: text("url"),
  pdf: text("pdf"),
  scholarUrl: text("scholar_url"),
  draft: boolean("draft").notNull().default(false),
  body: text("body").notNull().default(""),
  ...timestamps,
});

export const experiences = pgTable("experiences", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  year: text("year").notNull(),
  isPresent: boolean("is_present").notNull().default(false),
  role: text("role").notNull(),
  company: text("company").notNull(),
  companyHref: text("company_href"),
  location: text("location").notNull(),
  bullets: text("bullets").array().notNull().default([]),
  draft: boolean("draft").notNull().default(false),
  ...timestamps,
});

export const awards = pgTable("awards", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  year: text("year").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  href: text("href"),
  sort: integer("sort").notNull().default(0),
  draft: boolean("draft").notNull().default(false),
  ...timestamps,
});

export const highlights = pgTable("highlights", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  image: text("image").notNull(),
  sort: integer("sort").notNull().default(0),
  draft: boolean("draft").notNull().default(false),
  ...timestamps,
});

// Key/value store for site-wide settings (name, links, SEO, ...)
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

export const media = pgTable("media", {
  id: uuid("id").primaryKey().defaultRandom(),
  url: text("url").notNull().unique(),
  pathname: text("pathname").notNull(),
  contentType: text("content_type"),
  size: integer("size"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// ---------------------------------------------------------------------------
// Activity: visitors, messages, bookings and admin actions (see /admin)
// ---------------------------------------------------------------------------

/** Public page views counted per day, path and language. No cookies, no IP stored. */
export const pageViews = pgTable(
  "page_views",
  {
    day: text("day").notNull(), // YYYY-MM-DD (UTC)
    path: text("path").notNull(),
    lang: text("lang").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.path, t.lang] })],
);

/** Messages from the contact form. Sent by email as well (see lib/contact/). */
export const contactMessages = pgTable(
  "contact_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    message: text("message").notNull(),
    lang: text("lang").notNull(),
    /** Which sender delivered the email: resend or web3forms */
    via: text("via").notNull(),
    delivered: boolean("delivered").notNull().default(false),
    read: boolean("read").notNull().default(false),
    ...timestamps,
  },
  (t) => [index("contact_messages_created_idx").on(t.createdAt)],
);

/** Calls booked through Cal.com, filled by the webhook at /api/webhooks/cal. */
export const bookings = pgTable(
  "bookings",
  {
    uid: text("uid").primaryKey(), // Cal.com booking uid
    title: text("title").notNull(),
    startAt: timestamp("start_at", { withTimezone: true }).notNull(),
    endAt: timestamp("end_at", { withTimezone: true }),
    attendeeName: text("attendee_name").notNull(),
    attendeeEmail: text("attendee_email").notNull(),
    attendeeTimezone: text("attendee_timezone"),
    status: text("status").notNull(), // accepted | cancelled | rescheduled
    ...timestamps,
  },
  (t) => [index("bookings_start_idx").on(t.startAt)],
);

/** Short log of what happened, newest first (shown on the Overview). */
export const activity = pgTable(
  "activity",
  {
    id: serial("id").primaryKey(),
    kind: text("kind").notNull(), // contact | booking | content | settings | translation | maintenance
    summary: text("summary").notNull(),
    at: timestamp("at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("activity_at_idx").on(t.at)],
);
