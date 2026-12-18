import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, count, eq, gt, lt, type SQL } from "drizzle-orm";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { SESSION_COOKIE } from "@/lib/auth/cookie";
import { getDb } from "@/lib/db";
import { admins, loginAttempts, sessions } from "@/lib/db/schema";

const IS_PROD = process.env.NODE_ENV === "production";

export { SESSION_COOKIE } from "@/lib/auth/cookie";

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

const RATE_WINDOW_MS = 15 * 60 * 1000;
// Hard lock per (email, IP): stops guessing without letting a stranger lock you out
const MAX_FAILURES_PER_EMAIL_IP = 5;
const MAX_FAILURES_PER_IP = 20;
// Looser cap per email across all IPs, against distributed guessing
const MAX_FAILURES_PER_EMAIL = 50;

export type AdminRole = "owner" | "manager";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(adminId: string): Promise<void> {
  const db = await getDb();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db
    .insert(sessions)
    .values({ id: hashToken(token), adminId, expiresAt });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

/** The signed-in admin for this request, or null. Cached per request. */
export const getCurrentAdmin = cache(async (): Promise<AdminUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select({
      id: admins.id,
      email: admins.email,
      name: admins.name,
      role: admins.role,
    })
    .from(sessions)
    .innerJoin(admins, eq(sessions.adminId, admins.id))
    .where(
      and(
        eq(sessions.id, hashToken(token)),
        gt(sessions.expiresAt, new Date()),
      ),
    );
  if (!row) return null;
  return { ...row, role: row.role === "owner" ? "owner" : "manager" };
});

/**
 * Use at the top of every admin page AND every admin server action / route:
 * layouts do not protect server actions, which can be called directly.
 */
export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/**
 * Owners only: settings, keys, maintenance, contact sender and user accounts.
 * Throws for managers, so a direct call to an action cannot skip the check.
 */
export async function requireOwner(): Promise<AdminUser> {
  const admin = await requireAdmin();
  if (admin.role !== "owner") throw new Error("Only the owner can do that.");
  return admin;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(sessions).where(eq(sessions.id, hashToken(token)));
  }
  jar.delete(SESSION_COOKIE);
}

export async function destroyAllSessions(adminId: string): Promise<void> {
  const db = await getDb();
  await db.delete(sessions).where(eq(sessions.adminId, adminId));
}

// ---------------------------------------------------------------------------
// Login rate limiting (stored in Postgres so it works across serverless instances)
// ---------------------------------------------------------------------------

export async function getClientIp(): Promise<string> {
  const h = await headers();
  // On Vercel, x-forwarded-for is set by the platform; the first entry is the client
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    h.get("x-real-ip") ||
    "unknown"
  );
}

/**
 * Records the attempt as a failure *before* the password is checked, then
 * counts. Parallel requests therefore all see each other, so a burst cannot
 * slip past the limit. Call markLoginSuccess(id) if the password was right.
 */
export async function beginLoginAttempt(
  email: string,
  ip: string,
): Promise<{ id: number; limited: boolean }> {
  const db = await getDb();
  const [row] = await db
    .insert(loginAttempts)
    .values({ email, ip, success: false })
    .returning({ id: loginAttempts.id });
  const since = new Date(Date.now() - RATE_WINDOW_MS);
  const failures = (...conds: SQL[]) =>
    db
      .select({ n: count() })
      .from(loginAttempts)
      .where(
        and(
          eq(loginAttempts.success, false),
          gt(loginAttempts.attemptedAt, since),
          ...conds,
        ),
      );
  const [[pair], [byIp], [byEmail]] = await Promise.all([
    failures(eq(loginAttempts.email, email), eq(loginAttempts.ip, ip)),
    failures(eq(loginAttempts.ip, ip)),
    failures(eq(loginAttempts.email, email)),
  ]);
  // Counts include this attempt, hence ">"
  const limited =
    pair.n > MAX_FAILURES_PER_EMAIL_IP ||
    byIp.n > MAX_FAILURES_PER_IP ||
    byEmail.n > MAX_FAILURES_PER_EMAIL;
  return { id: row.id, limited };
}

export async function markLoginSuccess(id: number): Promise<void> {
  const db = await getDb();
  await db
    .update(loginAttempts)
    .set({ success: true })
    .where(eq(loginAttempts.id, id));
  // Housekeeping: drop old attempts and expired sessions
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await db.delete(loginAttempts).where(lt(loginAttempts.attemptedAt, dayAgo));
  await db.delete(sessions).where(lt(sessions.expiresAt, new Date()));
}
