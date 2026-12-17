import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { cardClass } from "@/components/admin/styles";
import { getCurrentAdmin } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getCurrentAdmin()) redirect("/admin");
  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className={`${cardClass} w-full max-w-sm space-y-6`}>
        <div className="space-y-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-500">
            Okyere.Sys
          </p>
          <h1 className="text-heading font-bold">Admin sign in</h1>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
