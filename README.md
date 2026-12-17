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

### Languages (English, Português, Español)

- English lives at `/`; Portuguese at `/pt`, Spanish at `/es`. The visitor's
  language choice (cookie) wins, otherwise their browser language decides.
- Interface words: `lib/i18n/dictionaries/{en,pt,es}.ts`. Add a key to `en.ts` first;
  the other two must match its shape or the build fails.
- Admin content is written in English. On save, an AI provider translates it into
  Portuguese and Spanish in the background. Choose the provider in
  **Settings → Translation** (Gemini, ChatGPT or Claude) and paste its API key there.
  Keys are write-only in the admin; only the last four characters are shown.
  Environment variables `GEMINI_API_KEY`, `OPENAI_API_KEY` and `ANTHROPIC_API_KEY`
  take priority over keys saved in admin.
- A page or entry shows a translation only when every field of it is translated.
  Corrections made by hand are kept until the English text changes.
- **Translate now** on `/admin/translations` catches up anything waiting.

### Maintenance mode

**Settings → Maintenance mode** puts every public page behind a "back soon" page
(HTTP 503 with `Retry-After`, so search engines keep the pages indexed). The admin
still shows the real site when you are signed in. It takes effect within about 10
seconds on every server. It is off by default.

### Contact messages and bookings

- The contact form saves each message (**Messages** in admin) and emails it to
  `hello@johnokyere.xyz` through **Resend** (`RESEND_API_KEY`). Replies go to the
  sender. **Web3Forms** is kept as a backup; choose the sender in **Settings → Contact
  messages**. The Resend domain must be verified (DNS records at your registrar).
- Cal.com bookings arrive through a webhook at `/api/webhooks/cal` and appear under
  **Bookings**. In Cal.com add a webhook for booking created, canceled and rescheduled,
  pointing at `https://johnokyere.xyz/api/webhooks/cal`, and use the same secret as
  `CAL_WEBHOOK_SECRET`. Requests without a valid signature are rejected.

### Metrics and activity

The **Overview** shows page views (7 and 30 days, per day, top pages, language),
unread messages, upcoming calls and a log of recent saves, messages and bookings.
Views are counted on the server without cookies, and bots are not counted.

### Moments and travel globe (About page)

- **Moments:** events with what happened and their photos, newest first, near the end of
  the About page. Photos are resized copies in `public/gallery/` (about 18 MB); the event
  list is `lib/gallery/events.ts` and photo sizes are in `lib/gallery/sizes.ts`.
  To add an event: copy photos (about 1400 px wide) into `public/gallery/`, add their
  sizes to `lib/gallery/sizes.ts`, add an entry to `GALLERY_EVENTS`, then push.
  The old `/gallery` page redirects to `/about#moments`.
- **Travel globe:** places and what was done there are in `lib/travel/places.ts`.
  The land outline is `public/geo/land-dots.json`, generated once from world-atlas.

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
