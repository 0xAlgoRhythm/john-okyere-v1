import { createHmac, timingSafeEqual } from "node:crypto";
import { eq } from "drizzle-orm";
import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { logActivity } from "@/lib/activity";
import { getDb } from "@/lib/db";
import { bookings } from "@/lib/db/schema";

/**
 * Cal.com webhook: stores every booking so it shows under Bookings in admin.
 * Set it up in Cal.com → Settings → Developer → Webhooks:
 *   URL      https://johnokyere.xyz/api/webhooks/cal
 *   Secret   the same value as CAL_WEBHOOK_SECRET in Vercel
 *   Events   booking created, cancelled, rescheduled
 * Every request is checked against the signature (HMAC-SHA256 of the raw body)
 * before anything is read or saved.
 */

const payloadSchema = z.object({
  triggerEvent: z.string(),
  payload: z.object({
    uid: z.string().min(1).max(200),
    title: z.string().max(300).optional().default("Call"),
    startTime: z.string(),
    endTime: z.string().optional(),
    rescheduleUid: z.string().max(200).nullable().optional(),
    attendees: z
      .array(
        z.object({
          name: z.string().max(200).optional().default(""),
          email: z.string().max(320).optional().default(""),
          timeZone: z.string().max(100).optional(),
        }),
      )
      .optional()
      .default([]),
  }),
});

const BOOKING_EVENTS = new Set([
  "BOOKING_CREATED",
  "BOOKING_CANCELLED",
  "BOOKING_RESCHEDULED",
]);

function validSignature(
  body: string,
  header: string | null,
  secret: string,
): boolean {
  if (!header) return false;
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  const given = Buffer.from(header.trim(), "utf8");
  const want = Buffer.from(expected, "utf8");
  return given.length === want.length && timingSafeEqual(given, want);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const secret = process.env.CAL_WEBHOOK_SECRET?.trim();
  if (!secret)
    return NextResponse.json(
      { error: "Webhook not configured" },
      { status: 503 },
    );

  const body = await request.text();
  if (
    !validSignature(body, request.headers.get("x-cal-signature-256"), secret)
  ) {
    return NextResponse.json({ error: "Bad signature" }, { status: 401 });
  }

  let json: unknown;
  try {
    json = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Not JSON" }, { status: 400 });
  }
  // Pings and events we do not store: signed, so safe to acknowledge
  const trigger = (json as { triggerEvent?: unknown } | null)?.triggerEvent;
  if (typeof trigger !== "string" || !BOOKING_EVENTS.has(trigger)) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const result = payloadSchema.safeParse(json);
  if (!result.success)
    return NextResponse.json({ error: "Unexpected payload" }, { status: 400 });
  const parsed = result.data;

  const { triggerEvent, payload } = parsed;
  const attendee = payload.attendees[0] ?? { name: "", email: "" };
  const start = new Date(payload.startTime);
  if (Number.isNaN(start.getTime()))
    return NextResponse.json({ error: "Bad start time" }, { status: 400 });
  const end = payload.endTime ? new Date(payload.endTime) : null;
  const db = await getDb();

  if (triggerEvent === "BOOKING_CANCELLED") {
    await db
      .update(bookings)
      .set({ status: "cancelled" })
      .where(eq(bookings.uid, payload.uid));
    await logActivity(
      "booking",
      `${attendee.name || "Someone"} cancelled a call`,
    );
    return NextResponse.json({ ok: true });
  }

  if (triggerEvent === "BOOKING_RESCHEDULED" && payload.rescheduleUid) {
    await db
      .update(bookings)
      .set({ status: "rescheduled" })
      .where(eq(bookings.uid, payload.rescheduleUid));
  }

  if (
    triggerEvent === "BOOKING_CREATED" ||
    triggerEvent === "BOOKING_RESCHEDULED"
  ) {
    await db
      .insert(bookings)
      .values({
        uid: payload.uid,
        title: payload.title,
        startAt: start,
        endAt: end && !Number.isNaN(end.getTime()) ? end : null,
        attendeeName: attendee.name || "Unknown",
        attendeeEmail: attendee.email || "",
        attendeeTimezone: attendee.timeZone ?? null,
        status: "accepted",
      })
      .onConflictDoUpdate({
        target: bookings.uid,
        set: {
          status: "accepted",
          startAt: start,
          endAt: end && !Number.isNaN(end.getTime()) ? end : null,
        },
      });
    await logActivity(
      "booking",
      triggerEvent === "BOOKING_CREATED"
        ? `${attendee.name || "Someone"} booked a call`
        : `${attendee.name || "Someone"} moved a call`,
    );
  }

  return NextResponse.json({ ok: true });
}
