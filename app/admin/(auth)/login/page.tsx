import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminThemeToggle } from "@/components/admin/admin-theme-toggle";
import { LoginForm } from "@/components/admin/login-form";
import { cardClass } from "@/components/admin/styles";
import { getCurrentAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");
  return (
    <main className="relative min-h-screen flex items-center justify-center px-4">
      <AdminThemeToggle className="absolute right-4 top-4" />
      <div className={`${cardClass} w-full max-w-sm space-y-6`}>
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">John Okyere</p>
          <h1 className="font-display text-3xl font-light tracking-tight">
            Sign in to admin
          </h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
