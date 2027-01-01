# Health and keep-alive job

Spec: ../specs/observability-and-deployment.md
Depends on: observability-and-deployment-09

## Outcome
A scheduled health and keep-alive job checks the app URL and runs a small database query, failing loudly if either is down, and documents free-tier pause recovery and upgrade triggers.

## First test (write it red first)
Config only: break the app URL on a throwaway branch and confirm the workflow fails and triggers a GitHub notification.

## Acceptance criteria
- [ ] Scheduled workflow (.github/workflows/health.yml) requests the app URL expecting HTTP 200 and runs a small query against the Supabase database
- [ ] Failure fails the workflow loudly and notifies the owner through GitHub notifications
- [ ] docs/runbook.md documents the Supabase Free tier ~7-day inactivity pause (noting whether a keep-alive ping counts as activity is unverified) and the manual wake-up / unpause procedure
- [ ] docs/runbook.md records that production stays on Free and lists the Pro upgrade triggers only: database > 400 MB, Storage > 800 MB, or an actual pause/usage disruption to her cooking

## Likely files
- .github/workflows/health.yml
- docs/runbook.md

## Estimate
About 60 lines of config and runbook updates. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
