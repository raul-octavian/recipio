# Sentry in CI: source maps and release tagging

Spec: ../specs/observability-and-deployment.md
Depends on: observability-and-deployment-01, observability-and-deployment-07

## Outcome
Errors in staging show readable stack traces grouped by release.

## First test (write it red first)
Config only: prove it with a deliberate test error in staging and confirm Sentry shows the release and readable source-mapped stack trace.

## Acceptance criteria
- [ ] Build step uploads source maps with the git commit as the Sentry release
- [ ] Sentry project, organisation slug, DSN and auth token come from the manual setup recorded in docs/runbook.md and GitHub secrets (SENTRY_AUTH_TOKEN, SENTRY_ORG, SENTRY_PROJECT, SENTRY_DSN); auth token never enters the browser bundle
- [ ] A deliberate test error in staging shows the right release and readable file/line stack trace

## Likely files
- .github/workflows/deploy-staging.yml
- vite.config.ts
- docs/runbook.md

## Estimate
About 60 lines of config. Target under 300 lines of handwritten runtime code per PR, hard cap 500 (tests, declarative type/Zod schemas, lockfiles and generated types excluded). Smoke/happy-path tests written red-first with Vitest; exhaustive edge cases land in the adjacent follow-up test ticket where listed in INDEX.md.
