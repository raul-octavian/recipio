# Production environment with manual approval

Spec: ../specs/observability-and-deployment.md
Depends on: observability-and-deployment-07, observability-and-deployment-08

## Outcome
A tagged commit can be promoted to production on the Supabase Free plan after manual GitHub Environment approval, and app/migration rollback has been rehearsed once on staging.

## First test (write it red first)
Config only: promote a tag through the manual approval gate, then rehearse rolling back a staging deploy following docs/runbook.md and record the rehearsal.

## Acceptance criteria
- [ ] Second hosted Supabase project for production (recipio-production) stays on the Supabase Free plan (no Pro plan required)
- [ ] GitHub production Environment configured with required manual reviewer approval and environment-scoped protection rules and secrets
- [ ] Production deploy workflow promotes a tagged commit (v*) to Cloudflare Workers static assets production against production secrets only after approval
- [ ] Rollback procedure (redeploy previous tag for code, fix forward for migrations) recorded in docs/runbook.md and followed once as a staging rollback rehearsal
- [ ] docs/runbook.md notes clearly that the staging app/migration rollback rehearsal is distinct from the data restore drill in observability-and-deployment-13

## Likely files
- .github/workflows/deploy-production.yml
- docs/runbook.md

## Estimate
About 100 lines of config and runbook updates. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
