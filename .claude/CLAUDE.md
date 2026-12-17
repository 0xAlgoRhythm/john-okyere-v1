# CLAUDE.md — johnokyere.xyz

Portfolio site for John Okyere (software engineer, AI + Web3). Content lives in Postgres (Neon) and is edited at `/admin`; uploads go to Vercel Blob. Deploy target: Vercel.

---

## 1. Stack (non-negotiable)

| Concern | Tool |
|---|---|
| Framework | Next.js 16.5 — App Router, RSC-first |
| Language | TypeScript 5.9 — `strict: true`, never weaken |
| Styling | Tailwind CSS v4 + `tw-animate-css` |
| Components | shadcn/ui New York style, zinc base, CSS variables |
| Icons | HugeIcons only (`@hugeicons/react` + `@hugeicons/core-free-icons`) |
| Animation | Framer Motion / `motion` |
| 3D | React Three Fiber + Three.js |
| Content | Postgres via Drizzle ORM (Neon in prod, embedded PGlite locally). Schema: `lib/db/schema.ts`; field definitions + Zod validation: `lib/content/collections.ts` |
| MDX rendering | Parse-only pipeline `lib/content/mdx-pipeline.ts` (remark-mdx → hast → React). MDX is never executed |
| Auth | Single admin, email + password (scrypt), DB sessions: `lib/auth/` |
| Uploads | Vercel Blob client uploads via `app/api/admin/upload` (local dev: `public/uploads`) |
| Global state | Zustand v5 — UI state only |
| Command palette | `cmdk` |
| Carousel | Embla Carousel |
| Theme | `next-themes` (default: light, dark via toggle; `enableSystem` off) |
| Lint + format | Biome v2 (not ESLint, not Prettier) |
| Schema validation | Zod v4 |
| Package manager | pnpm |
| Image CDN | UploadThing (`utfs.io`) for older images, Vercel Blob for new uploads |

---

## 2. File Map

```
app/
  layout.tsx              Bare root shell: fonts, ThemeProvider, metadata from DB settings
  globals.css             All design tokens, cmdk styles, typography utilities
  (site)/layout.tsx       Public chrome: JSON-LD, SiteNav, Menu (search, Ctrl+K), Footer
  (site)/about/           Story timeline, education, photo wall (content from settings key "about-page")
  (site)/page.tsx         Home: fetches all content, passes props to sections
  (site)/work|writing|research/   Listings + [slug] detail pages (MDX via components/mdx.tsx)
  (site)/contact/         page.tsx (server) renders ContactSection (also at the end of the home page)
  admin/(auth)/login/     Sign-in page
  admin/(panel)/          Dashboard: overview, [collection] list/new/[id], about, media, settings
  admin/actions.ts        All server actions (each calls requireAdmin() except login)
  api/admin/upload/       Upload route (Vercel Blob client uploads / local public/uploads)
  sitemap.ts, robots.ts   DB-backed

components/
  sections/   Page sections, data via props   ui/      Design-system primitives
  admin/      Dashboard client components     shells/  ImageCarousel, ImageShell, VideoViewer
  mdx.tsx     Safe MDX renderer

config/site.ts            DEFAULTS for site settings (live values are in the DB)
lib/db/                   schema.ts, client.ts (Neon or PGlite), index.ts (getDb)
lib/content/              collections.ts (fields + Zod), queries.ts (cached reads),
                          site-settings.ts, mdx-pipeline.ts, tables.ts
lib/auth/                 password.ts, password-policy.ts (browser-safe), session.ts
lib/admin/                entries.ts, media-rules.ts, form-state.ts
drizzle/                  SQL migrations         scripts/  migrate, seed, create-admin
content/                  Original MDX + highlights.json: seed source only
tests/                    node:test suites (pnpm test)
```

---

## 3. Content Model

All content is in Postgres. Each content type (writings, works, research, experiences,
awards, highlights) has a table in `lib/db/schema.ts` and a field list in
`lib/content/collections.ts`. That field list drives the admin forms, server-side
validation and the import script, so **adding a field means**: add the column in
`schema.ts`, run `pnpm db:generate` (new SQL in `drizzle/`), add the field to
`collections.ts`, then use it in the page. New columns must be nullable or have a default.

Site-wide settings (name, SEO, social links, résumé, hero headline/portrait, availability,
"What I do") are one JSON row in `settings`, schema in `lib/content/site-settings.ts`,
defaults from `config/site.ts`. The /about page is a second row (`about-page`), schema and
defaults in `lib/content/about-page.ts`. Both are cached raw and resolved against defaults
after the cache, so adding a field needs no migration: update schema, defaults, the save
action in `app/admin/actions.ts` and the admin form.

The `content/` MDX files are now only the seed source for `pnpm db:seed`.

## 4. Commands

```bash
pnpm dev          # next dev --turbopack (uses .data/pglite when DATABASE_URL is unset)
pnpm build        # next build --turbopack (needs DATABASE_URL, or ALLOW_LOCAL_DB=1 for PGlite)
pnpm test         # unit tests (MDX sanitizer, validation, password hashing)
pnpm db:migrate   # apply drizzle/ migrations
pnpm db:seed      # import content/** into the DB (skips existing slugs)
pnpm db:generate  # new migration after editing lib/db/schema.ts
pnpm admin:create you@example.com  # create admin / reset password
pnpm typecheck    # tsc --noEmit
pnpm lint         # biome check
pnpm format       # biome format --write
```

Run `pnpm db:migrate` after pulling changes that add files to `drizzle/`.

---

## 5. Autonomous Execution Protocol

Before touching any file, resolve these checks first:

### Starting a task
1. Read `config/site.ts` if the task involves identity, links, or URLs
2. Read `lib/content/collections.ts` and `lib/db/schema.ts` if the task involves content fields or schemas
3. Read the relevant section component before adding new UI to a page
4. Check `globals.css` before adding any new CSS utility or token

### Mandatory pre-commit gate (run in order, stop on failure)
```bash
pnpm typecheck   # must be zero errors
pnpm lint        # must be zero errors (warnings OK)
pnpm build       # must succeed — catches MDX schema errors and RSC/client boundary violations
```

### Definition of done
A task is complete only when: typecheck passes, lint passes, build passes, and both dark + light themes render correctly at mobile (≤640px) and desktop (≥1024px) breakpoints.

---

## 6. Architectural Guardrails

### RSC vs Client Component — decision rule
Default to Server Component. Add `"use client"` **only** if the component uses:
- `useState`, `useEffect`, `useRef`, `useCallback`, `useMemo`
- Zustand store hooks
- Framer Motion animated values (`useMotionValue`, `useSpring`, `useAnimate`)
- Browser-only APIs (`window`, `document`, `navigator`)
- `useTheme`, `useRouter`, `usePathname`

Currently client: `SiteNav`, `Menu`, `Highlights`, `PhotoWall`, `LocalTime`, `ContactSection`, `CalBookingModal`, `ImageViewer`, `VideoViewer`.

Adding `"use client"` to a component makes its entire subtree client-side. Confirm it's unavoidable before doing so.

### Data flow — enforced rules
- Content data flows from `lib/content/queries.ts` (cached, tag `content`) → server page → props → section components. Never from Zustand or Context
- Zustand stores hold **only** transient UI state (e.g., which image is open) — never content
- No client-side data fetching for content. The only API route is `app/api/admin/upload`; writes go through server actions in `app/admin/actions.ts`, each of which must call `requireAdmin()` first
- No `useEffect` for data loading — read data in server components via `lib/content/queries.ts`
- After any write, invalidate with `updateTag(CONTENT_TAG)` + `revalidatePath("/", "layout")`

### Import paths
- Always use `@/` aliases — never `../../` relative paths from root
- `@/*` resolves to repo root (defined in `tsconfig.json` paths)

---

## 7. Styling Guardrails

### Colors — OKLCH tokens only
Never hardcode `#hex`, `rgb()`, or named colors in components. Use only semantic tokens:

| Token | Use |
|---|---|
| `text-foreground` | Primary text |
| `text-muted-foreground` | Secondary / metadata text |
| `bg-background` | Page background |
| `bg-card` | Card surfaces |
| `border-border` | All borders |
| `bg-accent` | Hover states |
| `text-primary` | Emphasis |

Do **not** write `dark:` variant overrides for any color already in the design system — the `.dark` class on `<html>` handles switching automatically via CSS variable reassignment.

### Typography — use these classes only
| Class | Size | Font |
|---|---|---|
| `font-display` | — | Instrument Serif (display headings only) |
| `font-title` | — | Outfit (section labels, item titles, CTAs) |
| `font-sans` | — | Inter (body default) |
| `text-heading` | 1.5rem | Headings |
| `text-section-title` | 0.8125rem uppercase | Section labels |
| `text-item-title` | 1.0625rem | List item titles |
| `text-body` | 1rem / 1.65lh | Body copy |
| `text-caption` | 0.875rem | Metadata, dates |
| `text-small` | 0.75rem | Fine print |

Do not add arbitrary `text-[size]` values — use the defined scale or add a named class to `globals.css`.

### Layout
- Content width: `max-w-6xl` (72rem) on the home and about pages, `max-w-5xl` on sub-pages, centred with `px-5 sm:px-8`
- Motion: `.rise` (page-load stagger via `--i`), `.reveal` and `.unveil` (CSS scroll-driven, inside `@supports`), all off under reduced motion. Content must stay visible when an animation does not run

### Canonical link/hover pattern
```tsx
// Scoped to group — always use group/name modifiers
<div className="group/item">
  <span className="border-b border-dashed border-foreground/60 group-hover/item:border-foreground transition-colors duration-200">
    Label
  </span>
</div>
```
Never use CSS `text-decoration: underline`. Never use `hover:underline`.

### Icons
```tsx
// Always this shape — never import Lucide icons
import { SomeIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
<HugeiconsIcon icon={SomeIcon} size={16} strokeWidth={2} />
```
Custom/brand icons (GitHub, Twitter, LinkedIn, theme toggle) live only in `components/icons.tsx`.

---

## 8. Component Conventions

### Section components (`components/sections/`)
- Receive their data as typed props from the server page (types exported from `lib/content/queries.ts`)
- `Header` receives `{ name, title, links, isActive }` and `About` receives its text and Cal link from site settings, both from `app/(site)/page.tsx`
- Use `SectionGrid` + `SectionTitle` + `SectionContent` from `@/components/ui/section-grid` for all section layouts

### UI primitives (`components/ui/`)
- Extend via `className` + `cn()` — never mutate base styles
- `Button`: pass `asChild` when wrapping `<a>` or `<Link>`; use CVA variants (`ghost`, `outline`, `default`, `link`, etc.)
- All shadcn primitives have `data-slot` attributes — do not remove them

### New Zustand store pattern
```tsx
// lib/store/use-[noun].tsx
import { create } from "zustand"
interface [Noun]State {
  value: T | null
  setValue: (v: T | null) => void
}
export const use[Noun]Store = create<[Noun]State>()((set) => ({
  value: null,
  setValue: (v) => set({ value: v }),
}))
```
Stores are flat. No slices, no middleware, no persistence.

### New media shell pattern
Media wrappers (image, video) must integrate with the global viewer pattern:
1. On click → call `useImageStore.setSelectedImage(url)` + `setDialogOpen(true)`
2. `ImageViewer` at root layout renders the lightbox

---

## 9. TypeScript Rules

- No `any` — use `unknown` and narrow with `instanceof` or type guards
- No `React.FC` — plain functions with named `interface` props
- `interface` for object shapes; `type` for unions, intersections, mapped types
- String literal unions over `enum`
- All exported functions need explicit return types
- Zod schemas built in `lib/content/collections.ts` are the source of truth for input validation — infer TypeScript types from them with `z.infer<>` when needed
- `tsconfig.json` `strict: true` is non-negotiable — never add `@ts-ignore` without a comment explaining why
- Use `@/` aliases in all imports — never bare relative paths from `app/` or `components/`

---

## 10. Performance Constraints

| Constraint | Rule |
|---|---|
| Images | Always `next/image`; explicit `width`/`height`; `loading="lazy"` unless above fold |
| Remote images | `utfs.io` and `*.public.blob.vercel-storage.com` only — update `next.config.ts` `remotePatterns` and `isAllowedImageUrl` in `lib/content/mdx-pipeline.ts` together |
| Fonts | Three fonts are loaded globally (Inter, Outfit, Instrument Serif) — add no new Google Fonts; use `--font-inter`, `--font-outfit`, `--font-instrument-serif` CSS vars |
| Icon imports | Named imports only from `@hugeicons/core-free-icons` — never `import * as` |
| Animation | Animate `transform`/`opacity` only — never `width`, `height`, `top`, `left` (triggers layout) |
| Framer Motion | Use `useMotionValue` + `useSpring` for cursor tracking (see `selected-work.tsx`); never `animate()` layout-affecting properties |
| Bundle | No new dependencies without verifying they are tree-shakeable |
| RSC | Keep data-reading sections (Experience, Writing, Awards) as Server Components — no unnecessary `"use client"` |

---

## 11. Security Constraints

- No `dangerouslySetInnerHTML` — MDX content is compiled at build time through a controlled pipeline
- No `eval` or `new Function` — Three.js shaders are the only dynamic code and are already sandboxed
- No hardcoded secrets or API keys. Env vars: `DATABASE_URL`, `BLOB_READ_WRITE_TOKEN`, `NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY` (see `.env.example`); locally use `.env.local`
- External links: always `target="_blank" rel="noopener noreferrer"`
- Input surfaces: `/admin` (auth, DB rate-limited login) and the contact form (Web3Forms). Validate all admin input with the Zod schemas in `lib/content/`
- The `noUnknownAtRules: "off"` Biome rule is intentional for Tailwind v4 `@theme` / `@custom-variant` syntax — do not restore it

---

## 12. Accessibility Requirements

| Requirement | Implementation |
|---|---|
| Interactive elements | Must have `aria-label` or visible text label |
| Buttons | Always `type="button"` |
| Decorative elements | `aria-hidden` (noise overlay, status dot, dither) |
| Non-interactive animated divs | `pointer-events-none` |
| Mobile nav tooltips | Preserve `<Tooltip><TooltipContent>` — screen reader labels |
| Theme | Do not remove `suppressHydrationWarning` from `<html>` — required by `next-themes` |
| Heading hierarchy | Each page has exactly one `<h1>` — confirm before adding headings in sections |

---

## 13. Anti-Patterns — Never Do These

```
❌  import from "lucide-react"  → use @hugeicons/core-free-icons
❌  hardcode siteConfig values  → always import from @/config/site
❌  dark: color overrides for system tokens  → tokens handle dark mode automatically
❌  text-[arbitrary]        → use defined typography scale classes
❌  #hex or rgb() in component className  → OKLCH tokens only
❌  default export from components/  → named exports only (except page.tsx / layout.tsx)
❌  React.FC               → plain function with interface props
❌  any                    → unknown + narrowing
❌  useState for content data  → lib/content/queries.ts is the data layer
❌  fetch() for content in components  → server components + queries.ts
❌  server action without requireAdmin()  → actions are public endpoints
❌  executing MDX (evaluate/run/new Function)  → use the parse-only pipeline
❌  console.log in production  → remove before commit
❌  commented-out code blocks  → delete, don't comment out
❌  split globals.css       → one global CSS file only
❌  weaken tsconfig strict  → non-negotiable
❌  index as React key in dynamic lists  → use stable unique IDs (_meta.path for MDX items)
❌  new Google Fonts        → use existing --font-* CSS variables
❌  useEffect for derived state  → derive during render
❌  import * as HugeIcons   → named imports only
❌  relative paths from root (../../)  → @/ aliases always
```

---

## 14. Task Routing — Agent & Skill Assignment

### By task type
| Task | Primary agent | Supporting skill |
|---|---|---|
| New feature / new page | `planner` | `nextjs-turbopack`, `frontend-patterns` |
| Any `.ts` / `.tsx` edit | `typescript-reviewer` | `coding-standards` |
| Any code change (post-edit) | `code-reviewer` | — |
| Build / typecheck failure | `build-error-resolver` | `nextjs-turbopack` |
| Dead code / commented blocks | `refactor-cleaner` | — |
| New UI primitive or token | `code-reviewer` | `design-system` |
| New animation or 3D effect | `code-reviewer` | `frontend-patterns` |
| New MDX component | `typescript-reviewer` | `content-engine` |
| Security-adjacent change | `security-reviewer` | `security-review` |
| Visual regression check | — | `browser-qa` |
| New Zustand store | `typescript-reviewer` | — |

### By file changed
| File/dir | Always invoke |
|---|---|
| `config/site.ts` | `code-reviewer` — downstream impact is wide |
| `lib/db/schema.ts` / `lib/content/collections.ts` | `typescript-reviewer` — needs a migration and form/validation update |
| `app/admin/**`, `lib/auth/**`, `app/api/**` | `security-reviewer` — auth and write paths |
| `app/globals.css` | `code-reviewer` — token renames cascade everywhere |
| `components/ui/*` | `typescript-reviewer` + `code-reviewer` |
| `components/sections/*` | `code-reviewer` |
| `app/layout.tsx` | `code-reviewer` — affects every page |
| `lib/store/*` | `typescript-reviewer` |

---

## 15. Repo-Specific Workflows

### Adding or editing content
Use `/admin` (Work, Writing, Research, Experience, Awards, Highlights). The `content/` MDX files
are only read by `pnpm db:seed`; editing them does not change the live site.

### Adding a new home page section
1. Create `components/sections/[section-name].tsx`
2. Decide: Server Component (data-reading, no hooks) or Client Component (animations, state)
3. If using `SectionGrid` layout: `import { SectionGrid, SectionTitle, SectionContent } from "@/components/ui/section-grid"`
4. Add to `app/(site)/page.tsx` — import and insert in JSX order
5. Pass data as props from the page (content from `lib/content/queries.ts`)

### Adding a new MDX inline component
1. Create the component in `components/shells/` or `components/ui/`
2. Register it in the `components` map in `components/mdx.tsx`
3. Export its props type from the component file
4. Update this CLAUDE.md — add to the MDX components list in §8

### Extending the command menu
- All entries live in `components/sections/menu.tsx`
- Navigation uses the internal `navigate(href)` helper — use it for all entries
- Social links come from `siteConfig.links` — never hardcode

### Cleaning `about.tsx` dead code
- Use `refactor-cleaner` agent
- The file has a full duplicate commented-out block at lines 1–111
- Safe to delete — the active implementation starts at line 112

---

## 16. Code Review Expectations

Every code change must pass these checks before being considered complete:

### Automated (non-negotiable)
- [ ] `pnpm typecheck` — zero errors
- [ ] `pnpm lint` — zero errors
- [ ] `pnpm build` — succeeds

### Manual verification checklist
- [ ] Dark mode: tokens render correctly, no hardcoded light colors
- [ ] Light mode: no dark-only assumptions
- [ ] Mobile (≤640px): layout holds, floating nav visible, no overflow
- [ ] Desktop (≥1024px): max-width constraint respected
- [ ] Keyboard nav: `⌘K` menu still functional
- [ ] No `console.log` remaining
- [ ] No commented-out code blocks
- [ ] Accessibility: new interactive elements have labels
- [ ] Performance: new images use `next/image`; no layout-triggering animations

### Review severity
| Severity | Examples | Gate |
|---|---|---|
| BLOCK | type errors, build failure, `any`, hardcoded secrets, broken RSC/client boundary | Must fix |
| HIGH | missing `aria-label`, `console.log`, commented code, dark: overrides for system tokens | Fix before merge |
| MEDIUM | missing explicit return types, index as key, layout-affecting animations | Fix or document |
| LOW | style inconsistencies, suboptimal naming | Advisory |
