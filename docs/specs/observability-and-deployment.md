# Observability and deployment

## Problem
Raul wants hands-on DevOps practice and the app needs to be safe to run for real: errors must be seen before the user complains, deployments must be repeatable, and her recipes must not be lost. We solve error tracking with the free Sentry plan, a pipeline that deploys the app and database migrations, a staging and a production environment, and encrypted backups on the free Supabase tier. In scope: Sentry in the browser and in Edge Functions, CI/CD jobs, two hosted Supabase projects, scheduled backup and health jobs, migration safety, rollback and restore procedures. Out of scope: paid plans, uptime SaaS, load testing, infrastructure as code beyond config files in the repo, per-branch preview deploys and separate PR dry-run jobs.

## Discovery
- Files: `.github/workflows/` (ci, deploy-staging, deploy-production, backup, health), `wrangler.jsonc`, `src/observability/` (`sentry.ts`, `scrub.ts`, `ErrorBoundary.tsx`, `limit.ts`), `supabase/functions/_shared/` (Edge Function error wrapper, M5), `scripts/` (smoke test, migration safety check, restore check), `docs/runbook.md`.
- Flows: PR runs lint, typecheck, Vitest and database tests; merge to main deploys staging and runs a post-deploy smoke test; a manual approval promotes to production; migrations apply before the app goes live; a nightly job dumps the production database, encrypts it and uploads it to a private R2 bucket; errors appear in Sentry with a release tag.
- Views: a friendly error screen (error boundary). No other UI.
- Data: nothing in the product database. Secrets live in `.env.local`, GitHub Actions secrets and Environments, and Supabase function secrets, never in the repo. See the secrets inventory in `docs/runbook.md`.

## Decisions
- Sentry free Developer plan: one user and about 5,000 errors a month (checked December 2026, re-check before relying on it). Errors only: no session replay, tracing off, strict `dataCollection` (`userInfo: false`, `cookies: false`, `httpHeaders: false`, `httpBodies: []`, `urlQueryParams: false`, `stackFrameVariables: false`; replaces removed `sendDefaultPii` in Sentry SDK v11).
- Privacy: no personal data to Sentry. Recipe text, recipe titles in URLs (query strings and paths, so a recipe title in a URL never reaches Sentry) and email addresses are scrubbed in one tested scrubber module, `src/observability/scrub.ts`. Canonical files are `src/observability/sentry.ts`, `src/observability/scrub.ts` and `src/observability/ErrorBoundary.tsx` — never `src/domain/observability/` (the scrubbing is used by browser wiring, so it sits with the observability layer).
- EU region (Frankfurt) is chosen when the Sentry organisation is created. The organisation, project and DSN, the "new issue" email alert rule, and the `SENTRY_DSN` / `SENTRY_AUTH_TOKEN` secrets are created **by hand** following the checklist in `docs/runbook.md`; the CI ticket assumes they already exist.
- Protect the quota: a per-session cap on identical errors and an ignore list for known noise. **Offline/network connectivity errors are never sent to Sentry** — they are normal for this PWA and would eat the quota.
- Two hosted Supabase projects, staging and production, both on the **free** plan, which allows two active projects and fits exactly. **Decision (2026-12-31): stay on Free for personal use.** Free projects can pause after about 7 days of inactivity (whether a keep-alive ping counts is unverified) and have no automatic backups, and are limited to 500 MB database / 1 GB Storage. This is accepted. There is no "move production to Pro before anyone relies on it" rule and no Pro-upgrade ticket at M4b.
- Mitigations owned by M4b: `observability-and-deployment-11` nightly database dump, encrypted and uploaded to a **private Cloudflare R2 bucket** with a **30-day bucket lifecycle retention rule** (bucket name and credentials recorded in the ticket and in `docs/runbook.md`); `observability-and-deployment-12` health/keep-alive job; `observability-and-deployment-13` restore drill. `docs/runbook.md` documents how to wake or unpause a paused project and how to restore from an R2 dump.
- **Upgrade to Pro ($25 a month) only when a trigger fires:** database over 400 MB, Storage over 800 MB, or an actual pause/usage disruption to her cooking.
- Hosting for the built app (confirmed, development plan D11): **Cloudflare Workers static assets** with single-page-app fallback, deployed by our own GitHub Actions job (not Cloudflare's Git integration). Cloudflare Pages, Netlify and Vercel are rejected alternatives; there is no Pages/Workers indecision left. Manual project setup, SPA fallback and the `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` secrets are listed in `docs/runbook.md`.
- Pipeline order on merge to main: lint, typecheck, Vitest unit and component tests, Vitest database tests against local Supabase, build, apply migrations to staging, deploy the app to Cloudflare Workers static assets, then run a **post-deploy smoke test on staging**. **In M0b the pipeline deploys frontend + database migrations only — no Edge Functions yet.** Edge Function deploys and the shared Edge Function error wrapper arrive in M5 (`observability-and-deployment-10` and `observability-and-deployment-04`). Production deploys only from a manual approval (GitHub Environment) on a tagged commit.
- Migrations are **forward-only** (expand then contract). The CI migration check blocks a destructive `DROP COLUMN` or `DROP TABLE` unless the migration carries the explicit marker comment `-- approved-destructive`.
- Rollback means redeploying the previous tag for code and fixing forward for data. The runbook holds the rollback procedure, and the production ticket includes a documented **staging rollback rehearsal**. The data restore drill (`observability-and-deployment-13`) is a different procedure from app/migration rollback.
- Backups: a nightly job dumps the production database, encrypts it and uploads it to the private R2 bucket, which expires objects after 30 days. Storage files are covered by the user export and a periodic copy job (later). A restore drill proves the backup works.
- Keep-alive: a scheduled job that runs a small query and checks the app URL, failing loudly if either is down. Whether that counts as "activity" for the pause rule is unverified, so the runbook documents how to unpause.
- Releases: each deploy is tagged with the git commit so Sentry groups errors by release, and source maps are uploaded in CI.
- Explicitly out of scope: per-branch preview deploys, separate PR dry-run jobs, custom-domain setup, paid plans.

## Acceptance criteria
- [ ] With no Sentry DSN configured, the app works and sends nothing.
- [ ] A deliberate test error in staging appears in Sentry with the release and a readable stack trace.
- [ ] Events never contain recipe text, recipe titles taken from URLs, or email addresses (tested on the scrubber, with strict `dataCollection` disabling user info, cookies, headers, bodies, query params and stack-frame variables).
- [ ] Offline/network connectivity errors are not sent to Sentry.
- [ ] A merge to main deploys staging with no manual step and a post-deploy smoke test passes; production needs approval.
- [ ] A migration that fails stops the pipeline before the app is deployed, and a migration containing `DROP COLUMN`/`DROP TABLE` without `-- approved-destructive` fails CI.
- [ ] The nightly backup file is encrypted, stored privately in the R2 bucket and restores into a local database, and the app's export validation passes on it.
- [ ] A health job failure emails the owner through GitHub notifications.
- [ ] The rollback runbook has been followed once on staging (staging rollback rehearsal recorded in `docs/runbook.md`).
- [ ] No secret appears in the repo or in the build logs.

## Test plan
Vitest unit tests for the Sentry wrapper, scrubber (including URLs), error boundary and the rate limiter/ignore rules. The smoke-test script and the migration safety check are pure enough for Vitest unit tests. Pipelines are verified by running them on a throwaway branch and by a deliberate failure (broken lint, broken migration, failing smoke test); there is no unit test for YAML. Database tests in CI are owned by `foundation-03`, not by this spec. Not tested: Sentry's, Cloudflare's and Supabase's own services.

## Risks and open questions
- Free Sentry quota can be burnt by one noisy bug; the session cap, the ignore list and dropping offline errors matter.
- A free Supabase project may pause after about a week of inactivity. Resolved decision: stay on Free, keep the R2 backups, the health job and the restore drill, and follow the unpause procedure in `docs/runbook.md`; upgrade to Pro only on the documented triggers (DB > 400 MB, Storage > 800 MB, or real disruption to her cooking).
- Backup files hold users' recipes: store them encrypted in a private R2 bucket, never in a public place, and keep the encryption key in the password manager as well as in CI secrets.
- Edge Function error reporting needs the Deno SDK; check it works with our function runtime (M5).
- Cost of GitHub Actions minutes on a private repo; keep jobs lean.
- Supabase CLI and GitHub Action versions change; pin them.

## Size and slicing
14 tickets. Each is one PR targeting under 300 lines of handwritten runtime code and never over 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded); smoke tests written red-first with Vitest, with exhaustive edge cases in adjacent follow-up test tickets where listed.

- observability-and-deployment-06: Hosted Supabase staging project
- observability-and-deployment-07: Deploy the app to staging on merge
- observability-and-deployment-01: Sentry wrapper: init, no-op without a DSN, privacy scrubber
- observability-and-deployment-03: React error boundary with a friendly fallback
- observability-and-deployment-05: Protect the free error quota
- observability-and-deployment-02: Sentry in CI: source maps and release tagging
- observability-and-deployment-08: Migrations pipeline
- observability-and-deployment-14: Dependency updates and audit in CI
- observability-and-deployment-09: Production environment with manual approval
- observability-and-deployment-11: Nightly production backup
- observability-and-deployment-12: Health and keep-alive job
- observability-and-deployment-13: Restore drill
- observability-and-deployment-04: Edge Function error wrapper
- observability-and-deployment-10: Deploy Edge Functions in the pipeline
