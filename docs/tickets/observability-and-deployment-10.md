# Deploy Edge Functions in the pipeline

Spec: ../specs/observability-and-deployment.md
Depends on: observability-and-deployment-07, observability-and-deployment-08, observability-and-deployment-04, imports-and-origin-06

## Outcome
In M5, Edge Functions are deployed in the merge pipeline after migrations (and to production after manual approval), with secrets set outside the repo.

## First test (write it red first)
Config only: a function reading a missing secret fails the deploy step, and a throwaway merge deploys the Edge Functions to staging after migrations.

## Acceptance criteria
- [ ] Wires `supabase functions deploy` into the M5 staging merge pipeline after migrations apply (M0b deploys app and migrations only)
- [ ] Edge Functions are also deployed during the manually approved production workflow
- [ ] Provider keys and SENTRY_DSN stored in Supabase function secrets per environment, never in the repo
- [ ] Missing required secret fails the deploy step loudly
- [ ] Deploy steps and secret names recorded in docs/runbook.md

## Likely files
- .github/workflows/deploy-staging.yml
- .github/workflows/deploy-production.yml
- docs/runbook.md

## Estimate
About 60 lines of config. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
