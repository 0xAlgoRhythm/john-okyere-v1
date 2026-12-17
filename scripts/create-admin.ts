/**
 * Creates the admin account, or resets its password if the email already exists.
 * Usage: pnpm admin:create you@example.com
 * The password is typed at a hidden prompt; it is never read from argv or env,
 * so it does not end up in shell history.
 */
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { eq } from "drizzle-orm";
import { hashPassword, validateNewPassword } from "@/lib/auth/password";
import { createDb } from "@/lib/db/client";
import { admins, sessions } from "@/lib/db/schema";

/** One shared reader so both prompts work interactively and with piped input. */
function createHiddenPrompt(): {
  ask: (question: string) => Promise<string>;
  close: () => void;
} {
  let muted = false;
  const output = new Writable({
    write(chunk, _enc, cb) {
      if (!muted) process.stdout.write(chunk);
      cb();
    },
  });
  const rl = createInterface({
    input: process.stdin,
    output,
    terminal: Boolean(process.stdin.isTTY),
  });
  const lines: string[] = [];
  const waiting: ((line: string) => void)[] = [];
  rl.on("line", (line) => {
    const next = waiting.shift();
    if (next) next(line);
    else lines.push(line);
  });
  return {
    ask(question) {
      muted = false;
      output.write(question);
      muted = true;
      return new Promise((resolve) => {
        const ready = lines.shift();
        if (ready !== undefined) resolve(ready);
        else waiting.push(resolve);
      }).then((answer) => {
        muted = false;
        process.stdout.write("\n");
        return answer as string;
      });
    },
    close: () => rl.close(),
  };
}

async function main(): Promise<void> {
  const email = process.argv[2]?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Usage: pnpm admin:create you@example.com");
  }
  const prompt = createHiddenPrompt();
  const password = await prompt.ask("New admin password: ");
  const repeat = await prompt.ask("Repeat password: ");
  prompt.close();
  const problem = validateNewPassword(password);
  if (problem) throw new Error(problem);
  if (repeat !== password) throw new Error("Passwords do not match.");

  const db = await createDb(process.env.DATABASE_URL);
  const passwordHash = await hashPassword(password);
  const [existing] = await db
    .select({ id: admins.id })
    .from(admins)
    .where(eq(admins.email, email));
  if (existing) {
    await db
      .update(admins)
      .set({ passwordHash })
      .where(eq(admins.id, existing.id));
    await db.delete(sessions).where(eq(sessions.adminId, existing.id));
    process.stdout.write(
      `Password reset for ${email}; existing sessions signed out.\n`,
    );
  } else {
    await db.insert(admins).values({ email, passwordHash });
    process.stdout.write(`Admin ${email} created.\n`);
  }
  process.exit(0);
}

main().catch((error: unknown) => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exit(1);
});
