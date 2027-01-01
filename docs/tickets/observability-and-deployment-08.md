# Migrations pipeline

Spec: ../specs/observability-and-deployment.md
Depends on: observability-and-deployment-06, foundation-03, observability-and-deployment-07

## Outcome
Migrations are checked for destructive statements in CI and applied to staging once CI is green, with no Edge Functions deployed in M0b.

## First test (write it red first)
In Vitest, the migration guard script fails a migration containing DROP COLUMN or DROP TABLE without -- approved-destructive and passes when the marker comment is present; on a throwaway branch, a broken migration fails CI before staging deploys.

## Acceptance criteria
- [ ] Migrations are forward-only (expand then contract), documented in docs/runbook.md
- [ ] CI migration check script scans supabase/migrations and fails CI if any migration contains DROP COLUMN or DROP TABLE without an explicit -- approved-destructive comment (script unit-tested in Vitest)
- [ ] On merge to main, migrations apply to the staging Supabase project after CI is green and before the app deploys
- [ ] A failing migration stops the pipeline before the app is deployed
- [ ] M0b pipeline deploys the frontend and database migrations only (Edge Functions are added later in M5 by observability-and-deployment-10)

## Likely files
- .github/workflows/deploy-staging.yml
- .github/workflows/ci.yml
- scripts/check-migrations.ts
- scripts/check-migrations.test.ts
- docs/runbook.md

## Estimate
About 100 lines of config and migration check script. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
