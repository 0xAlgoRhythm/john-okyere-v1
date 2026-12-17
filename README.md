<div align="center">
  <h2>johnokyere.xyz</h2>
  <p>My little corner on the internet where I showcase my work, and the products I’m building.</p>

![Portfolio Screenshot](https://github.com/mhiskall282/johnokyere.xyz/blob/main/app/opengraph-image-1.jpg)

<p>Made with ❤️ and minimalism .</p>

</div>

## Admin dashboard

Everything on the site (projects, writing, research, experience, awards, highlights,
site settings, links, résumé and uploads) is edited at **`/admin`** and stored in Postgres.
Saving publishes immediately; nothing needs a redeploy.

### Local development

```bash
pnpm install
pnpm db:migrate                    # create tables (embedded Postgres in .data/pglite)
pnpm db:seed                       # one-off import of content/** MDX + highlights
pnpm admin:create you@example.com  # prompts for a password (min 12 chars)
pnpm dev                           # then open http://localhost:3000/admin
```

Without `DATABASE_URL` the app uses an embedded database in `.data/` (gitignored);
without `BLOB_READ_WRITE_TOKEN` uploads go to `public/uploads/` (gitignored).

### Production (Vercel + Neon + Vercel Blob)

1. Create a Neon database (Vercel → Storage → Neon, or neon.tech). Copy the **pooled**
   connection string into the Vercel env var `DATABASE_URL`.
2. Create a Vercel Blob store and connect it to the project (adds `BLOB_READ_WRITE_TOKEN`).
3. From your machine, pointing at production:
   ```bash
   DATABASE_URL="<neon pooled url>" pnpm db:migrate
   DATABASE_URL="<neon pooled url>" pnpm db:seed
   DATABASE_URL="<neon pooled url>" pnpm admin:create you@example.com
   ```
4. Deploy. Sign in at `https://<your-domain>/admin`.

Re-run `pnpm db:migrate` whenever `drizzle/` gains a new migration
(`pnpm db:generate` creates one after editing `lib/db/schema.ts`).

### Security notes

- One admin account; password hashed with scrypt; sessions are random tokens stored
  hashed in the database, sent as an `HttpOnly`, `Secure`, `SameSite=Lax` cookie.
- Login is rate-limited (5 failures per email / 20 per IP per 15 minutes).
- Every server action re-checks the session; layouts alone do not protect actions.
- MDX bodies are parsed, never executed: imports, exports and `{expressions}` are
  dropped, only registered components and safe HTML survive, and `javascript:` URLs
  are removed (`lib/content/mdx-pipeline.ts`, covered by `pnpm test`).
- Forgot your password? Run `pnpm admin:create` again with the same email to reset it
  (signs out all sessions).
