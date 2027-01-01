# Runbook: manual setup and recovery

Everything in this file is a **manual step** — done once by a person in a dashboard or a terminal, not by the app. Tickets in `observability-and-deployment-*` own the automated workflows; this file records the human steps those workflows assume. Keep it updated in the same PR as any setup change.

> Rule: no secret value ever lands in this repo. This file names secrets and where they live, never their values.

## 0. Environments

| Environment | App URL | Supabase | Deploy trigger |
|---|---|---|---|
| Local | `http://localhost:5173` (Vite) | Docker Supabase via the CLI | by hand |
| Staging | Cloudflare Workers static assets staging URL | Hosted free project #1 | every merge to `main` |
| Production | Cloudflare Workers static assets production URL | Hosted free project #2 | `v*` tag + manual GitHub Environment approval |

Free Supabase allows two active projects, which is exactly staging + production. **Docker Supabase is the only development database** — there is no hosted dev project.

## 1. Local development stack (Docker Supabase)
The only dev database. Check the current Supabase CLI docs; commands and config keys change between versions.

1. Install Docker, Node and Git.
2. `npm i -D -E supabase@3.8.0` (Supabase CLI version pinned exact in `package.json`; CLI 3.x writes `supabase/config.jsonc` — `supabase init --yes` non-interactively; `config.toml` is still supported but `init` defaults to `config.jsonc`).
3. `npx supabase init --yes` once, then `npx supabase start` (CLI 3.8.0 defaults to local; no `--local` flag). The status output (`npx supabase status -o env` or `-o json`) lists the local API URL, publishable/anon and secret/service-role keys, and the mail catcher (Mailpit) URL used for email-link sign-in tests.
4. `npm run db:reset` (`supabase db reset --yes`) rebuilds the local database from `supabase/migrations` and `supabase/seed.sql`.
5. `npx supabase migration new <name>` for each schema change. Migrations are plain SQL in git and are **forward-only**.
6. `npm run test:db` runs the Vitest database tests against the running local stack (two signed-in clients, proves RLS; global setup reads connection keys from `supabase status -o env` at runtime, no `.env` file needed). These tests also run in CI and are required on every PR from `foundation-03`.
7. `npm run db:types` (`supabase gen types --lang typescript` run by `scripts/gen-db-types.mjs`, local by default) writes `src/db/types.ts` after each migration. Generated types are committed.
8. Local secrets go in `.env.local` (never committed, listed in `.gitignore`).
9. Reset a broken local stack: `npx supabase stop --no-backup` (stops containers and deletes local data volumes), then `npx supabase start && npm run db:reset`.
10. **Required PR checks on `main`** (manual one-time GitHub setting, recorded per `CLAUDE.md`): set this **only after the `foundation-03` PR has merged to `main`** — setting `db-tests` as required earlier would block PRs opened before this workflow exists (`foundation-01`/`foundation-02`).
    - Path: repo **Settings → Rules → Rulesets → New ruleset → New branch ruleset**, name `main-ci`, enforcement **Active**, target branch **`main`** (`refs/heads/main` / default branch).
    - Enable **Require status checks to pass** → add checks **`checks`** and **`db-tests`** (both come from workflow `CI`). Leave **Require branches to be up to date before merging** **off** so stacked PRs merge without forced rebases; GitHub still requires both checks green on every PR from `foundation-03` onward.
    - Verify: open a PR and confirm merge is blocked while either check is pending or failing. (`observability-and-deployment-08` later extends CI with migration safety checks; update this ruleset if a new blocking job is added.)

## 2. Staging and production Supabase projects (creation and CLI linking)
Do this once per environment (`observability-and-deployment-06` for staging, `-09` for production).

1. In the Supabase dashboard, create a project in the **EU region (Frankfurt)**. Name them `recipio-staging` and `recipio-production`.
2. Record for each project: the **project reference**, the **database password**, the **project URL**, the **anon key** and the **service role key**. The service role key never ships in the browser bundle.
3. Enable email (magic link) auth and, under Authentication → URL Configuration, set the **Site URL** and **Redirect URLs** to that environment's app address (plus `http://localhost:5173` for local work on the staging project only).
4. Link the CLI: `npx supabase link --project-ref <project-ref>` (you will be asked for the database password). The password belongs in your password manager and in GitHub environment secrets, never in the repo.
5. Apply the first migrations by hand once: `npx supabase db push --linked` (or `--db-url` with the connection string). Afterwards the pipeline applies migrations on every merge.
6. Generate types from the linked project if needed: `npx supabase gen types typescript --project-id <project-ref> --schema public > src/db/types.ts`.
7. Verify: sign in by email link on the staging address and confirm the mail arrives, and `select` a row you created through the app.

## 3. Secrets inventory
| Secret | Where it lives | Used by |
|---|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | `.env.local`; GitHub Actions environment secrets (staging/production) | app build |
| `SUPABASE_ACCESS_TOKEN` | GitHub Actions secrets | `supabase` CLI in CI (migrations, Edge Function deploy) |
| `SUPABASE_DB_PASSWORD` | GitHub Actions environment secrets | `supabase db push` |
| `SUPABASE_PROJECT_REF` | GitHub Actions environment secrets | `supabase link` / deploy steps |
| `CLOUDFLARE_API_TOKEN` | GitHub Actions environment secrets | `wrangler` deploy of Workers static assets |
| `CLOUDFLARE_ACCOUNT_ID` | GitHub Actions environment secrets | `wrangler` deploy |
| `SENTRY_DSN` | `.env.local`; GitHub Actions environment secrets; Supabase function secrets | app + Edge Function error reporting |
| `SENTRY_AUTH_TOKEN` | GitHub Actions secrets only (never the app bundle) | source-map upload, release creation |
| `SENTRY_ORG`, `SENTRY_PROJECT` | GitHub Actions secrets | source-map upload |
| `R2_ACCOUNT_ID`, `R2_BUCKET`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | GitHub Actions secrets (production environment only) | nightly encrypted DB dump upload |
| `BACKUP_ENCRYPTION_KEY` | GitHub Actions secrets (production environment) **and** the owner's password manager | encrypting/decrypting the nightly dump |
| AI provider key | Supabase **Edge Function secrets** per project (`npx supabase secrets set --project-ref <ref> AI_API_KEY=...`) | import and AI-update Edge Functions (M5) |

Rules: nothing secret in the repo; `.env.local` is local only; CI reads GitHub Actions secrets/Environments; Edge Function keys are Supabase function secrets, which are a different store from GitHub secrets.

## 4. Sentry: manual setup (EU / Frankfurt)
Do this by hand once, **before** `observability-and-deployment-02` is run, because that ticket assumes a project and DSN already exist.

1. Sign up at sentry.io on the **free Developer plan** (one user, about 5,000 errors a month).
2. At organisation creation, choose the **EU data region (Frankfurt)**. The region is fixed when the organisation is created and cannot be changed later — confirm it on the sign-up screen before finishing.
3. Create the organisation, then **create the project** by hand in the dashboard: platform **React**, name `recipio`. Repeat for a second project `recipio-functions` when Edge Functions start reporting (M5).
4. Copy the **DSN** from Project → Settings → Client Keys (DSN). Confirm its ingest host is **`*.ingest.de.sentry.io`** (EU — not US `o*.ingest.sentry.io`); events for an EU org must never be sent to US ingest. Store it as `SENTRY_DSN` in GitHub Actions environment secrets for staging and production, and in `.env.local` for local staging checks (`src/env.ts` reads `SENTRY_DSN` via Vite `envPrefix`; never add `SENTRY_` to `envPrefix` because that would bundle `SENTRY_AUTH_TOKEN`).
5. Create an **auth token** with the `project:releases` and `org:read` scopes (Settings → Auth Tokens). Store it as `SENTRY_AUTH_TOKEN` in GitHub Actions secrets. It is used only by CI to upload source maps and create releases, and must never be exposed to the browser bundle.
6. Note the organisation slug and project slug; store them as `SENTRY_ORG` and `SENTRY_PROJECT`.
7. Create the **"new issue" email alert** by hand: Project → Alerts → Create Alert → Issues → "Send an email for each new issue" to the owner's address. The free Developer plan includes email alerts. Trigger a deliberate test error on staging once and confirm the email arrives.
8. Confirm **server-side Data Scrubbing** stays enabled as a backstop (Project → Settings → Security & Privacy / Data Scrubbing — label varies): leave Sentry's default PII and credential scrubbing rules on. Client-side `dataCollection` limits and `src/observability/scrub.ts` run first, but server-side rules are the second layer (per Sentry `data-scrubbing` guidance).
9. Check the project's data retention window on the free plan at sign-up (reported as short, around 15 days in 2026 comparisons) and write the actual value here.
10. The app itself must run with **no DSN configured** and send nothing; that is covered by tests in `observability-and-deployment-01`.
11. Optional agent verification via **Sentry MCP** (for end-to-end issue confirmation from a coding agent instead of reading the dashboard by hand): add remote MCP URL `https://mcp.sentry.dev/mcp/<orgSlug>/recipio` (or `https://mcp.sentry.dev/mcp` unscoped) to the user's OpenCode MCP config, run `opencode mcp auth sentry` to authorise with OAuth in the browser, then **restart OpenCode** so the MCP tools register. MCP uses OAuth only — never put `SENTRY_AUTH_TOKEN` in MCP config.

## 5. Cloudflare Workers static assets (app hosting)
1. Create a Cloudflare account (free plan) and note the **Account ID**.
2. **Workers & Pages → Create → Worker → static assets.** Create two Workers projects, one for staging and one for production (for example `recipio-staging` and `recipio-production`). Upload nothing yet — our own GitHub Actions job deploys the built `dist/` folder, not Cloudflare's Git integration.
3. **SPA fallback:** configure the project so that requests with no matching asset fall back to `/index.html` (Workers static assets "single-page application" mode, `not_found_handling = "single-page-application"`, or the equivalent dashboard toggle). Without it, deep links such as `/recipes/:id` 404 on refresh. Verify by loading a deep link directly in a new tab.
4. Create an **API token** with `Account → Workers Scripts → Edit` permission (scoped to this account). Store it as `CLOUDFLARE_API_TOKEN` and the account id as `CLOUDFLARE_ACCOUNT_ID` in GitHub Actions environment secrets (`staging` and `production` Environments).
5. Note each environment's `*.workers.dev` URL and put it in the GitHub environment variables the workflow uses, and into the Supabase redirect URL list (section 2, step 3).
6. Rejected alternatives, recorded so nobody re-opens them: Cloudflare Pages (free plan build limits) and Netlify/Vercel. Do not create projects there.
7. Verify: merge a visible change to `main`, watch the deploy job, open the staging URL, hard-refresh a deep link.

## 6. Private Cloudflare R2 backup bucket
Free Supabase has **no automatic backups**, so we keep our own.

1. In Cloudflare, open **R2** and create a bucket, for example `recipio-backups` (private, no public access, no `r2.dev` public URL).
2. Create an **R2 API token** with **Object Read & Write** limited to that bucket. Store `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_ACCOUNT_ID` and `R2_BUCKET` in the GitHub **production** environment secrets only.
3. Add the **30-day lifecycle rule** by hand: bucket → Settings → Object lifecycle rules → new rule that **deletes objects 30 days after upload**. Confirm the rule is listed and active. This is the retention policy; the job does not delete old files itself.
4. Create the backup encryption key once: generate a long random passphrase, store it as `BACKUP_ENCRYPTION_KEY` in the GitHub production environment **and** in the owner's password manager. **If this key is lost the backups are unreadable** — the password-manager copy is mandatory.
5. Layout: `db/<yyyy-mm-dd>.sql.gz.enc` for nightly dumps. Never make any object public.

## 7. Backup and restore procedure
**Nightly backup (automated by `observability-and-deployment-11`):**
1. GitHub Actions runs on a schedule against the **production** Supabase project.
2. It takes a logical dump (`supabase db dump --linked` or `pg_dump` with the session pooler connection string) of the production database.
3. It gzips the dump and encrypts it with `BACKUP_ENCRYPTION_KEY` (for example `age` or `gpg --symmetric --cipher-algo AES256` — pick one in the ticket and record it here), then uploads it to the private R2 bucket under `db/<date>.sql.gz.enc`.
4. A failure notifies the owner through GitHub notifications.

**Manual backup on demand:** run the same workflow from the Actions tab ("Run workflow") before a risky migration.

**Restore into a local database (the drill in `observability-and-deployment-13` — a DATA restore, distinct from the app/migration rollback in section 9):**
1. Download the latest `db/<date>.sql.gz.enc` from the private bucket (R2 dashboard or `wrangler r2 object get`).
2. Decrypt with `BACKUP_ENCRYPTION_KEY` from the password manager, then gunzip: `gpg --decrypt <file> | gunzip > restore.sql`.
3. Start a clean local stack: `npx supabase stop --no-backup && npx supabase start`.
4. Restore: `psql` against the local database URL from `supabase status`, applying `restore.sql` (order: schema then data; RLS policies and functions come with the dump or with migrations).
5. Run the app's export validation against the restored data and confirm her recipes are readable.
6. Record the date, the dump used and the time taken in this file.
7. Rotate `BACKUP_ENCRYPTION_KEY` only with a re-encryption of retained dumps; otherwise old dumps become unreadable.

**Storage files** are not in the database dump. They are covered by the in-app export and, later, by a periodic copy job (see section 11).

## 8. Free-tier Supabase: pause, wake-up and when to upgrade
Decision: **stay on Free** for personal use. Accepted limits: the project can **pause after about 7 days of inactivity** (whether a keep-alive ping counts as activity is unverified), there are **no automatic backups**, and the limits are **500 MB database / 1 GB Storage**.

**Waking a paused project:**
1. Symptom: the app cannot reach Supabase, sign-in fails, and the dashboard shows the project as **Paused**. The nightly health job will have failed loudly first.
2. Open the Supabase dashboard, select the project, press **Restore project** / **Resume** (label varies). Free projects stay paused indefinitely, so nothing is lost by the pause itself — but the app is down until it is woken.
3. Wait for the project status to return to healthy (usually a few minutes), then verify: open the app, load a recipe, sign in again if the session was dropped.
4. If the project fails to resume, check the Supabase status page and the project's logs, then restore the most recent encrypted dump into a fresh project following section 7 and point the environment secrets at the new project.
5. Note in this file when it happened and how long the outage was, so the Pro-upgrade trigger can be judged against real disruption.

**Preventing it:** the scheduled health/keep-alive job (`observability-and-deployment-12`) requests the app URL and runs a small query, and fails loudly. It may or may not count as "activity" for the pause rule — that is unverified.

**Upgrade to Pro ($25/month) ONLY when a trigger fires:**
- database size passes **400 MB** (limit is 500 MB), or
- Storage usage passes **800 MB** (limit is 1 GB), or
- an actual **pause or usage disruption** interrupts her cooking.
Check current usage monthly: Supabase dashboard → Project → Settings → Usage, and record the numbers here. Until one of those fires, do not upgrade, and do not create a Pro project "just in case".

## 9. Rollback procedure (app and migrations)
Principle: **code rolls back by redeploying the previous tag; data rolls forward.** Migrations are forward-only (expand then contract).

**App rollback (production):**
1. Find the last good release: Git → tags (`v*`), and the Sentry release list (each deploy is tagged with the git commit).
2. Re-run the `deploy-production` workflow on the previous tag, or promote the previous tag through the GitHub `production` Environment approval.
3. Confirm the production URL serves the old build (check the release tag reported to Sentry, or a build marker).
4. Sign in and open one recipe to confirm.
5. Never edit files on the server and never force-push to `main`.

**Migration rollback:**
1. Do **not** write a down-migration in an emergency. Fix forward with a new migration.
2. If a migration is half-applied, check the migration history table, write a corrective forward migration, and apply it through the normal pipeline.
3. A destructive `DROP COLUMN` / `DROP TABLE` is blocked in CI unless the migration carries `-- approved-destructive`; use expand → migrate data → contract over two releases.

**Staging rollback rehearsal (do once, recorded by `observability-and-deployment-09`):**
1. Deploy a deliberate visible change to staging and confirm it is live.
2. Redeploy the previous commit/tag to staging through the same workflow.
3. Confirm the previous version is live again and that the database is untouched.
4. Write the date, the commit rolled back from and to, and anything that was unclear into this file.
5. Note: this rehearsal is an **app/migration rollback**. The **data restore drill** is a separate procedure (section 7, `observability-and-deployment-13`).

## 10. Post-deploy smoke test
After every staging deploy the pipeline runs a smoke test: fetch the app URL, expect HTTP 200 and the app shell, and (from M2) reach the sign-in screen. A failing smoke test fails the deploy job and stops anything after it. Run it by hand against an environment with the same script when debugging a deploy.

## 11. Orphan image sweep (later)
Deleting a recipe or discarding a draft removes its own image files through the Storage API, and account deletion removes the user's Storage objects before the `delete_account()` RPC runs. Two gaps remain, both accepted for the POC and to be covered by a periodic sweep job later:
- a cleanup that fails after the database step leaves unreferenced files in the private bucket;
- if the browser is closed between the Storage API step and the `delete_account()` call, a few files can be left behind.
The sweep job (not yet a ticket) will list objects in the bucket, compare them with image IDs referenced in `recipes.content` and `recipe_drafts.content`, and delete unreferenced objects older than a grace period. Do not build it inside an unrelated ticket.

## 12. When something is down: quick triage
1. Is the app up? Open the URL. If not, check the last deploy run in GitHub Actions and the Cloudflare Workers project.
2. Is Supabase up? Check the dashboard status — a paused free project is the most common cause (section 8).
3. Is it just one user? Ask what the screen said; Sentry has the scrubbed error with the release tag and the git commit.
4. Was there a recent migration? Check the deploy run, then section 9.
5. Data missing? Section 7 (restore) — never edit production rows by hand without a dump first.
