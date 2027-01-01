# Hosted Supabase staging project

Spec: ../specs/observability-and-deployment.md
Depends on: foundation-03

## Outcome
A hosted staging Supabase project on the free plan exists, linked to the repo, with migrations applied.

## First test (write it red first)
Config and documentation: verify that the first migration applies cleanly to the hosted staging project.

## Acceptance criteria
- [ ] Hosted free Supabase staging project (recipio-staging) created in the EU (Frankfurt) region
- [ ] Supabase CLI linked to the staging project and first migrations pushed once by hand
- [ ] Auth Site URL and Redirect URLs configured for the Cloudflare Workers static assets staging address (plus http://localhost:5173 for local checks)
- [ ] Manual setup steps and secret names recorded in docs/runbook.md

## Likely files
- docs/runbook.md
- supabase/config.jsonc

## Estimate
About 60 lines of docs. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
