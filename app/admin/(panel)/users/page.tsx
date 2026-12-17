import { asc } from "drizzle-orm";
import type { Metadata } from "next";
import { changeUserRole, removeUser } from "@/app/admin/actions";
import { cardClass, helpClass, inputClass } from "@/components/admin/styles";
import { SubmitButton } from "@/components/admin/submit-button";
import { CreateUserForm, ResetPasswordForm } from "@/components/admin/user-forms";
import { requireAdmin } from "@/lib/auth/session";
import { getDb } from "@/lib/db";
import { admins } from "@/lib/db/schema";

export const metadata: Metadata = { title: "Users" };
export const dynamic = "force-dynamic";

const WHEN = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Africa/Accra" });

export default async function UsersPage() {
  const me = await requireAdmin();
  if (me.role !== "owner") {
    return (
      <div className="max-w-3xl space-y-4">
        <h1 className="font-display text-4xl font-light tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">Only an owner can add or change user accounts.</p>
      </div>
    );
  }
  const db = await getDb();
  const users = await db
    .select({ id: admins.id, email: admins.email, name: admins.name, role: admins.role, createdAt: admins.createdAt })
    .from(admins)
    .orderBy(asc(admins.createdAt));

  return (
    <div className="max-w-3xl space-y-10">
      <header className="space-y-1">
        <h1 className="font-display text-4xl font-light tracking-tight">Users</h1>
        <p className="text-sm text-muted-foreground">
          People who can sign in to this dashboard. Managers edit content and see messages and bookings. Owners
          also manage settings, API keys, maintenance mode and users.
        </p>
      </header>

      <section className={`${cardClass} space-y-5`} aria-labelledby="add-user">
        <h2 id="add-user" className="text-base font-medium text-foreground">Add someone</h2>
        <CreateUserForm />
      </section>

      <section className="space-y-4" aria-labelledby="all-users">
        <h2 id="all-users" className="text-base font-medium text-foreground">Everyone ({users.length})</h2>
        <ul className="space-y-4">
          {users.map((u) => (
            <li key={u.id} className={`${cardClass} space-y-4`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-foreground">
                  <span className="font-medium">{u.name || u.email}</span>
                  {u.name && <span className="text-muted-foreground"> · {u.email}</span>}
                  {u.id === me.id && <span className="text-muted-foreground"> (you)</span>}
                </p>
                <p className={helpClass}>
                  {u.role === "owner" ? "Owner" : "Manager"} · added {WHEN.format(u.createdAt)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <form action={changeUserRole} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={u.id} />
                  <label htmlFor={`role-${u.id}`} className="sr-only">Role for {u.email}</label>
                  <select id={`role-${u.id}`} name="role" defaultValue={u.role} className={`${inputClass} w-auto py-2`}>
                    <option value="manager">Manager</option>
                    <option value="owner">Owner</option>
                  </select>
                  <SubmitButton variant="outline">Change role</SubmitButton>
                </form>
                {u.id !== me.id && (
                  <form action={removeUser}>
                    <input type="hidden" name="id" value={u.id} />
                    <SubmitButton variant="destructive">Remove</SubmitButton>
                  </form>
                )}
              </div>
              {u.id !== me.id && <ResetPasswordForm id={u.id} />}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
