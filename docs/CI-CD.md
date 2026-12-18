# CI/CD

How a change gets from a laptop to johnokyere.xyz without breaking anything.
The design follows DevOps CALMS: Culture, Automation, Lean, Measurement, Sharing.

## The flow

```
branch -> pull request -> CI (lint, typecheck, tests, build) -> review -> merge to main
      -> Vercel deploys production -> smoke test of the live site -> done (or roll back)
```

Vercel does the deploying. GitHub Actions decides whether a change is allowed in
and checks the result afterwards.

## What runs when

| Workflow | When | What it does |
| --- | --- | --- |
| `ci.yml` | Every pull request and every push to `main` | Parallel jobs: **Lint** (Biome), **Typecheck** (tsc), **Tests and gallery checks** (`pnpm test`) and **Production build** (on a migrated and seeded embedded database) are required. The **dependency audit** is advisory: it reports in the run summary but does not block. The last job, **CI passed**, is green only if the four required jobs are green. |
| `post-deploy.yml` | When Vercel reports a successful **Production** deploy | Requests the live site (key pages, a photo, a logo, the admin login, robots and sitemap, a real 404) and fails if any answer is wrong. |
| Dependabot | Weekly (npm), monthly (Actions) | Opens small grouped update pull requests, which go through the same CI. |

## What the tests protect

`pnpm test` runs the same checks on your machine and in CI.

- `tests/gallery.test.ts`: every photo in `public/gallery` has a size in `lib/gallery/sizes.ts` and the size is correct, no photo is over 500 KB, every photo is used by an event or a globe place, events have unique slugs and alt text on every photo, every globe place points to a real event, and every logo exists.
- The other tests cover validation, translation, the MDX pipeline, the about page and security regressions.

## Rules to make it safe (one-time setup in GitHub)

Settings, Branches, add a rule for `main`:

1. Require a pull request before merging.
2. Require status checks to pass, and pick **CI passed**.
3. Require branches to be up to date before merging.
4. Do not allow force pushes or deletion.

Without this the workflows only report; with it, a red CI blocks the merge.

Optional: in Vercel, Project Settings, Git, keep "Production Branch" as `main` so
only merged work reaches production. Pull requests get preview deployments.

## Environment

- CI uses Node 22 and pnpm 10, installs with `--frozen-lockfile` so the lockfile is the single source of truth.
- Production builds throw without `DATABASE_URL`. CI sets `ALLOW_LOCAL_DB=1` so the build uses the embedded PGlite database. No secrets are used in CI.
- Secrets (Neon, Blob, Resend, Gemini and so on) live in Vercel only.

## When something goes wrong

**CI is red on a pull request.** Open the failing job, read the first error, fix it on the branch, push. Runs for older pushes cancel themselves.

**The smoke test fails after a deploy.** The site is live and something is off.

1. Vercel, Deployments, open the last good deployment, **Promote to Production**. This takes seconds and does not need a code change.
2. Open a pull request that reverts the change (`git revert <merge commit>`) or fixes it.
3. Check the smoke test goes green on the new deploy.

**A photo test fails.** The message names the file. Typical fixes: add the file to `lib/gallery/sizes.ts` (export the size), resize it below 500 KB, or list it in `lib/gallery/events.ts`. Delete photos nothing uses.

## Lint

Biome checks the site's source folders (pp, components, lib, 	ests, scripts, config and the root config files). Errors block; warnings do not. A few rules (
oExplicitAny, 
oSvgWithoutTitle, useSemanticElements, useExhaustiveDependencies and similar) are set to warn because fixing them changes behaviour or markup and deserves its own review. To fix formatting locally run `pnpm exec biome check --write`. Generated and data files (drizzle/, public/, content/, .claude/) are not checked.

## Dependency updates

Dependabot opens grouped minor and patch updates weekly. Major versions, Biome and Tailwind 4.3 are ignored on purpose (reasons are in `.github/dependabot.yml`). Dependabot's lockfile edits can fail `pnpm install --frozen-lockfile` here because `package.json` has pnpm `overrides`. If a Dependabot PR fails at install, do the update locally with `pnpm update`, run the checks, and close the bot PR.

Held back and why:

| Package | Held at | Reason |
| --- | --- | --- |
| `tailwindcss`, `@tailwindcss/postcss` | 4.2.x | 4.3 pulls an ESM-only `magic-string`, which breaks the build on Node 22.11. Lift the hold when local and Vercel Node are 22.12 or newer. |
| `@biomejs/biome` | 2.4.10 | 2.6 deprecates config keys and adds rules (141 new errors). Upgrade together with a reformat. |
| `react`, `react-dom`, `next` | exact pins | Tested together. Upgrade them as a set in their own pull request. |
| `three`, `@types/three` | 0.183 | 0.x minors can break the API. |
| TypeScript 7, framer-motion 15, hugeicons 4, @types/node 26 | current major | Majors: do each in its own pull request and read the changelog. |

## Principles in practice

- **Culture:** small pull requests, a template that asks "how did you check it" and "how do I undo it", and fix-forward or revert instead of blame.
- **Automation:** every check a person would do by hand runs on its own; deploys are not manual.
- **Lean:** jobs run in parallel, pnpm and Next caches are reused, stale runs cancel, and the gallery test removes unused assets instead of shipping them.
- **Measurement:** the build job writes bundle and photo sizes to the run summary, the smoke test reports how long it took and which commit it checked, and the audit job lists advisories.
- **Sharing:** this file, the pull request template, and failing tests that say exactly what to fix.
